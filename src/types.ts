/**
 * Type definitions for agents.mdx
 */

/** Supported output formats */
export type OutputFormat = 'agents' | 'claude' | 'cursorrules' | 'cursor-mdc'

/** Format configuration for multi-format output */
export interface FormatConfig {
  /** AGENTS.md output path */
  agents?: string
  /** CLAUDE.md output path */
  claude?: string
  /** .cursorrules output path */
  cursorrules?: string
  /** .cursor/rules/*.mdc output path */
  'cursor-mdc'?: string
}

export interface CompileOptions {
  /** Output file path */
  output?: string
  /** Output format(s) - can be single or comma-separated */
  format?: OutputFormat | OutputFormat[] | string
  /** Data to inject into compilation */
  data?: Record<string, unknown>
  /** Config file path */
  configPath?: string
  /** Watch for changes */
  watch?: boolean
}

export interface Config {
  /** AGENTS.mdx files to compile */
  agents?: string[]
  /** Output path for CLAUDE.md (legacy, use formats instead) */
  output?: string
  /** Output formats configuration */
  formats?: FormatConfig
  /** Data source configurations */
  data?: {
    okrs?: DataSourceConfig
    beads?: DataSourceConfig
    git?: DataSourceConfig
    [key: string]: DataSourceConfig | undefined
  }
}

export interface DataSourceConfig {
  /** Source type: local, clickhouse, notion, airtable, custom */
  source: string
  /** API endpoint for remote sources */
  endpoint?: string
  /** Additional source-specific options */
  [key: string]: unknown
}

export interface ComponentProps {
  [key: string]: unknown
}

export type ComponentRenderer = (props: ComponentProps) => Promise<string> | string

export interface Component {
  name: string
  render: ComponentRenderer
  description?: string
}

export interface HydrationResult {
  /** Compiled markdown output */
  content: string
  /** Source file path */
  source: string
  /** Output file path */
  output: string
  /** Compilation timestamp */
  timestamp: Date
  /** Components that were hydrated */
  components: string[]
}
