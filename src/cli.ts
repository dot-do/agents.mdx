#!/usr/bin/env node
/**
 * agents.mdx CLI
 *
 * Simple usage: npx agents.mdx
 * - Auto-creates AGENTS.mdx if missing
 * - Compiles to AGENTS.md, CLAUDE.md, and .cursorrules by default
 */

import { parseArgs } from 'node:util'
import { existsSync } from 'node:fs'
import { compile } from './compiler.js'
import { isValidFormat } from './formatter.js'

// Import built-in components
import './components/index.js'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    output: { type: 'string', short: 'o' },
    format: { type: 'string', short: 'f' },
    watch: { type: 'boolean', short: 'w' },
    quiet: { type: 'boolean', short: 'q' },
    help: { type: 'boolean', short: 'h' },
    version: { type: 'boolean', short: 'v' },
  },
})

const [command, ...args] = positionals

async function main() {
  if (values.version) {
    console.log('agents.mdx v0.1.0')
    return
  }

  if (values.help) {
    printHelp()
    return
  }

  // Default: just run compile (with auto-init)
  if (!command) {
    await runCompile()
    return
  }

  // Handle explicit commands
  switch (command) {
    case 'compile':
    case 'hydrate':
      await runCompile(args[0])
      break
    case 'init':
      await runInit()
      break
    case 'status':
      await runStatus()
      break
    case 'validate':
      await runValidate(args[0])
      break
    default:
      // Treat as file path
      if (command.endsWith('.mdx')) {
        await runCompile(command)
      } else {
        console.error(`Unknown command: ${command}`)
        printHelp()
        process.exit(1)
      }
  }
}

async function runCompile(input?: string) {
  let inputPath = input ?? findAgentsFile()

  // Auto-init if no AGENTS.mdx exists
  if (!inputPath) {
    if (!values.quiet) {
      console.log('No AGENTS.mdx found, creating one...')
    }
    await runInit()
    inputPath = './AGENTS.mdx'
  }

  // Validate format if provided via CLI (frontmatter format handled in compiler)
  const format: string | undefined = values.format
  if (format) {
    const formats = format.split(',').map(f => f.trim())
    for (const f of formats) {
      if (!isValidFormat(f)) {
        console.error(`Invalid format: ${f}`)
        console.error('Valid formats: agents, claude, cursorrules, cursor-mdc')
        process.exit(1)
      }
    }
  }

  if (!values.quiet) {
    console.log(`Compiling ${inputPath}...`)
  }

  try {
    const result = await compile(inputPath, {
      output: values.output,
      format,
    })

    if (!values.quiet) {
      // Report all outputs
      if (result.outputs.length > 1) {
        console.log(`✓ Generated ${result.outputs.length} files:`)
        for (const out of result.outputs) {
          console.log(`  ${out.path}`)
        }
      } else {
        console.log(`✓ Generated ${result.output}`)
      }

      if (result.components.length > 0) {
        console.log(`  Components: ${result.components.join(', ')}`)
      }
    }

    // Return context for Claude Code hook
    if (values.quiet) {
      console.log(result.content)
    }
  } catch (error) {
    console.error('Compilation failed:', error)
    process.exit(1)
  }
}

async function runInit() {
  const agentsPath = './AGENTS.mdx'

  if (existsSync(agentsPath)) {
    console.log('AGENTS.mdx already exists')
    return
  }

  const template = `---
name: Project Agent
---

# Context

You are working on this project.

## Current Work

<BeadsReady limit={10} />

## Recent Changes

<GitLog limit={5} />

## Status

<GitStatus />
`

  const { writeFile } = await import('node:fs/promises')
  await writeFile(agentsPath, template)
  console.log('✓ Created AGENTS.mdx')
}

async function runStatus() {
  const agentsFile = findAgentsFile()

  console.log('agents.mdx status\n')

  if (agentsFile) {
    console.log(`AGENTS.mdx: ${agentsFile}`)
  } else {
    console.log('AGENTS.mdx: not found')
  }

  const claudeMd = existsSync('./CLAUDE.md')
  console.log(`CLAUDE.md: ${claudeMd ? 'exists' : 'not found'}`)

  // Check for config
  const configPaths = ['./.claude/agents.json', './agents.config.json']
  const configPath = configPaths.find(existsSync)
  console.log(`Config: ${configPath ?? 'using defaults'}`)
}

async function runValidate(input?: string) {
  const inputPath = input ?? findAgentsFile()

  if (!inputPath) {
    console.error('No AGENTS.mdx found')
    process.exit(1)
  }

  console.log(`Validating ${inputPath}...`)

  try {
    const { readFile } = await import('node:fs/promises')
    const content = await readFile(inputPath, 'utf-8')

    // Check frontmatter
    if (!content.startsWith('---')) {
      console.warn('⚠ No frontmatter found (optional but recommended)')
    }

    // Check for components
    const componentMatches = content.match(/<[A-Z][a-zA-Z0-9]*\s*[^>]*\/>/g) || []
    console.log(`✓ Found ${componentMatches.length} component(s)`)

    for (const match of componentMatches) {
      const name = match.match(/<([A-Z][a-zA-Z0-9]*)/)?.[1]
      console.log(`  - ${name}`)
    }

    console.log('✓ Valid')
  } catch (error) {
    console.error('Validation failed:', error)
    process.exit(1)
  }
}

function findAgentsFile(): string | undefined {
  const candidates = [
    './AGENTS.mdx',
    './agents.mdx',
    './.claude/AGENTS.mdx',
    './docs/AGENTS.mdx',
  ]

  return candidates.find(existsSync)
}

function printHelp() {
  console.log(`
agents.mdx - Dynamic agent context hydration

Usage:
  npx agents.mdx              # Compile AGENTS.mdx → AGENTS.md, CLAUDE.md, .cursorrules
  npx agents.mdx [file.mdx]   # Compile specific file

Options:
  -f, --format <fmt>   Output format(s): agents, claude, cursorrules, cursor-mdc
  -o, --output <file>  Single output file (use with single format)
  -q, --quiet          Quiet mode (for hooks)
  -h, --help           Show help
  -v, --version        Show version

By default, outputs all formats. To output only specific formats,
add to your AGENTS.mdx frontmatter:

  ---
  format: claude
  ---

Or use comma-separated:

  ---
  format: agents, claude
  ---

Examples:
  npx agents.mdx                    # Compile to all formats
  npx agents.mdx -f claude          # Only CLAUDE.md
  npx agents.mdx my-agent.mdx       # Compile specific file
`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
