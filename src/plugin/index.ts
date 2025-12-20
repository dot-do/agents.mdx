/**
 * Claude Code plugin exports
 */

export { compile, compileString } from '../compiler.js'
export { configure, getConfig } from '../config.js'
export { registerComponent, getComponent, listComponents } from '../components/registry.js'

/**
 * Hydrate AGENTS.mdx and return context for Claude Code session
 */
export async function hydrate(): Promise<string> {
  const { existsSync } = await import('node:fs')

  const candidates = [
    './AGENTS.mdx',
    './agents.mdx',
    './.claude/AGENTS.mdx',
  ]

  const inputPath = candidates.find(existsSync)

  if (!inputPath) {
    return ''
  }

  // Import components
  await import('../components/index.js')

  const { compile } = await import('../compiler.js')

  try {
    const result = await compile(inputPath, {
      output: './.claude/CLAUDE.md',
    })
    return result.content
  } catch (error) {
    console.error('agents.mdx hydration failed:', error)
    return ''
  }
}
