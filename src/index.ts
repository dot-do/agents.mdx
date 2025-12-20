/**
 * agents.mdx - Dynamic agent context hydration
 *
 * Compile AGENTS.mdx templates with live data components into
 * AGENTS.md, CLAUDE.md, or Cursor rules
 */

export { compile, compileString } from './compiler.js'
export type { MultiFormatResult } from './compiler.js'
export { configure, getConfig } from './config.js'
export { registerComponent, getComponent, listComponents } from './components/registry.js'
export {
  formatOutput,
  parseFormats,
  detectFormat,
  getOutputPath,
  isValidFormat,
  DEFAULT_PATHS,
} from './formatter.js'
export type {
  CompileOptions,
  Config,
  Component,
  ComponentProps,
  OutputFormat,
  FormatConfig,
} from './types.js'
