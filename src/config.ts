/**
 * Configuration management for agents.mdx
 */

import type { Config, DataSourceConfig } from './types.js'

let globalConfig: Config = {
  agents: ['./AGENTS.mdx'],
  output: './CLAUDE.md',
  data: {
    beads: { source: 'local' },
    git: { source: 'local' },
  },
}

/**
 * Configure agents.mdx data sources and options
 */
export function configure(config: Partial<Config>): void {
  globalConfig = {
    ...globalConfig,
    ...config,
    data: {
      ...globalConfig.data,
      ...config.data,
    },
  }
}

/**
 * Get current configuration
 */
export function getConfig(): Config {
  return { ...globalConfig }
}

/**
 * Get configuration for a specific data source
 */
export function getDataSourceConfig(name: string): DataSourceConfig | undefined {
  return globalConfig.data?.[name]
}
