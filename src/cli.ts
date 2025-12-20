#!/usr/bin/env node
/**
 * agents.mdx CLI
 */

import { parseArgs } from 'node:util'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { compile } from './compiler.js'
import { configure } from './config.js'

// Import built-in components
import './components/index.js'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    output: { type: 'string', short: 'o' },
    watch: { type: 'boolean', short: 'w' },
    config: { type: 'string', short: 'c' },
    quiet: { type: 'boolean', short: 'q' },
    help: { type: 'boolean', short: 'h' },
    version: { type: 'boolean', short: 'v' },
  },
})

const [command = 'hydrate', ...args] = positionals

async function main() {
  if (values.version) {
    console.log('agents.mdx v0.1.0')
    return
  }

  if (values.help) {
    printHelp()
    return
  }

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
      console.error(`Unknown command: ${command}`)
      printHelp()
      process.exit(1)
  }
}

async function runCompile(input?: string) {
  const inputPath = input ?? findAgentsFile()

  if (!inputPath) {
    if (!values.quiet) {
      console.error('No AGENTS.mdx found. Create one or specify path.')
    }
    process.exit(1)
  }

  if (!values.quiet) {
    console.log(`Compiling ${inputPath}...`)
  }

  try {
    const result = await compile(inputPath, {
      output: values.output,
    })

    if (!values.quiet) {
      console.log(`✓ Generated ${result.output}`)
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
  agents-mdx <command> [options]

Commands:
  compile [file]   Compile AGENTS.mdx to CLAUDE.md
  hydrate [file]   Alias for compile
  init             Create AGENTS.mdx template
  status           Show configuration status
  validate [file]  Validate AGENTS.mdx syntax

Options:
  -o, --output <file>  Output file (default: CLAUDE.md)
  -w, --watch          Watch for changes
  -c, --config <file>  Config file path
  -q, --quiet          Quiet mode (output content only)
  -h, --help           Show help
  -v, --version        Show version

Examples:
  agents-mdx compile
  agents-mdx compile AGENTS.mdx -o .claude/CLAUDE.md
  agents-mdx init
  agents-mdx validate
`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
