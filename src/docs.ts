/**
 * Documentation path utilities
 *
 * Allows agents to find and read agents.mdx documentation
 */

import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** Path to the docs directory */
export const docsPath = join(__dirname, '..', 'docs')

/** Get path to a specific doc file */
export function getDocPath(name: string): string {
  const filename = name.endsWith('.mdx') ? name : `${name}.mdx`
  return join(docsPath, filename)
}

/** List of available documentation pages */
export const docPages = [
  'index',
  'installation',
  'quick-start',
  'claude-code-plugin',
  'formats',
  'components',
  'issues',
  'epics',
  'git',
  'okrs',
  'custom-components',
  'providers',
  'provider-beads',
  'provider-github',
  'cli',
  'configuration',
  'api',
] as const

export type DocPage = typeof docPages[number]
