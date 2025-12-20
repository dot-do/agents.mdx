/**
 * agents.mdx - Dynamic agent context hydration
 *
 * Compile AGENTS.mdx templates with live data components into CLAUDE.md
 */

export { compile, compileString } from './compiler.js'
export { configure, getConfig } from './config.js'
export { registerComponent, getComponent, listComponents } from './components/registry.js'
export type { CompileOptions, Config, Component, ComponentProps } from './types.js'
