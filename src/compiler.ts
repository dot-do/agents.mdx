/**
 * MDX compiler with component hydration and multi-format output
 */

import { readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { mkdir } from 'node:fs/promises'
import type { CompileOptions, HydrationResult, OutputFormat } from './types.js'
import { getConfig } from './config.js'
import { hydrateComponents } from './hydrator.js'
import {
  formatOutput,
  parseFormats,
  DEFAULT_PATHS,
} from './formatter.js'

/** Result for multi-format compilation */
export interface MultiFormatResult extends HydrationResult {
  /** All output paths (for multi-format) */
  outputs: { format: OutputFormat; path: string; content: string }[]
}

/**
 * Compile an AGENTS.mdx file to output format(s)
 */
export async function compile(
  inputPath: string,
  options: CompileOptions = {}
): Promise<MultiFormatResult> {
  const config = getConfig()
  const content = await readFile(inputPath, 'utf-8')

  return compileString(content, {
    ...options,
    output: options.output ?? config.output,
    _sourcePath: inputPath,
  })
}

/**
 * Compile MDX content string to markdown
 */
export async function compileString(
  content: string,
  options: CompileOptions & { _sourcePath?: string } = {}
): Promise<MultiFormatResult> {
  const config = getConfig()
  const sourcePath = options._sourcePath ?? '<string>'

  // Extract frontmatter
  const { frontmatter, body } = parseFrontmatter(content)

  // Merge data from options and frontmatter
  const data = {
    ...frontmatter,
    ...options.data,
  }

  // Hydrate components with live data
  const { hydrated, components } = await hydrateComponents(body, data)

  // Combine frontmatter data interpolation with hydrated content
  const interpolated = interpolateData(hydrated, data)

  // Determine formats: options > frontmatter > default (all)
  const formatSource = options.format ?? frontmatter.format as string | undefined
  const formats = parseFormats(formatSource)
  const outputs: { format: OutputFormat; path: string; content: string }[] = []

  // Generate output for each format
  for (const format of formats) {
    const formatted = formatOutput(interpolated, format, {
      source: sourcePath,
      frontmatter,
    })

    // Determine output path
    let outputPath: string
    if (formats.length === 1 && options.output) {
      // Single format with explicit output path
      outputPath = options.output
    } else {
      // Use config formats or default paths
      outputPath = config.formats?.[format] ?? DEFAULT_PATHS[format]
    }

    // Write output file
    if (outputPath && outputPath !== '-') {
      const dir = dirname(outputPath)
      if (dir && !existsSync(dir)) {
        await mkdir(dir, { recursive: true })
      }
      await writeFile(outputPath, formatted, 'utf-8')
    }

    outputs.push({ format, path: outputPath, content: formatted })
  }

  // Return result (primary output is first format)
  const primary = outputs[0]
  return {
    content: primary.content,
    source: sourcePath,
    output: primary.path,
    timestamp: new Date(),
    components,
    outputs,
  }
}

/**
 * Parse frontmatter from MDX content
 */
function parseFrontmatter(content: string): {
  frontmatter: Record<string, unknown>
  body: string
} {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)

  if (!match) {
    return { frontmatter: {}, body: content }
  }

  const [, frontmatterStr, body] = match
  const frontmatter: Record<string, unknown> = {}

  // Simple YAML-like parsing
  for (const line of frontmatterStr.split('\n')) {
    const colonIndex = line.indexOf(':')
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim()
      const value = line.slice(colonIndex + 1).trim()
      frontmatter[key] = value.replace(/^["']|["']$/g, '')
    }
  }

  return { frontmatter, body }
}

/**
 * Interpolate {variable} placeholders with data
 */
function interpolateData(content: string, data: Record<string, unknown>): string {
  return content.replace(/\{([^}]+)\}/g, (match, path) => {
    const value = getNestedValue(data, path.trim())
    return value !== undefined ? String(value) : match
  })
}

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((curr, key) => {
    if (curr && typeof curr === 'object' && key in curr) {
      return (curr as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

