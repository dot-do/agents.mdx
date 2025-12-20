/**
 * Beads issue tracker components
 */

import { execSync } from 'node:child_process'
import { registerComponent } from '../registry.js'
import type { ComponentProps } from '../../types.js'

/**
 * Check if beads is available in the current directory
 */
function hasBeads(): boolean {
  try {
    execSync('bd --version', { stdio: 'pipe' })
    return true
  } catch {
    return false
  }
}

/**
 * Run a beads command and return output
 */
function runBeads(command: string): string {
  try {
    return execSync(`bd ${command}`, { encoding: 'utf-8', stdio: 'pipe' }).trim()
  } catch (error) {
    return ''
  }
}

/**
 * <BeadsReady /> - Show issues ready to work (no blockers)
 */
registerComponent(
  'BeadsReady',
  async (props: ComponentProps) => {
    if (!hasBeads()) {
      return '> No beads issue tracker detected\n'
    }

    const limit = typeof props.limit === 'number' ? props.limit : 10
    const output = runBeads('ready')

    if (!output) {
      return '> No issues ready to work\n'
    }

    const lines = output.split('\n').slice(0, limit)
    return `### Ready to Work\n\n${lines.join('\n')}\n`
  },
  'Show issues ready to work with no blockers'
)

/**
 * <BeadsBlocked /> - Show blocked issues
 */
registerComponent(
  'BeadsBlocked',
  async (_props: ComponentProps) => {
    if (!hasBeads()) {
      return ''
    }

    const output = runBeads('blocked')

    if (!output) {
      return ''
    }

    return `### Blocked Issues\n\n${output}\n`
  },
  'Show issues that are blocked by dependencies'
)

/**
 * <BeadsList /> - List issues with filters
 */
registerComponent(
  'BeadsList',
  async (props: ComponentProps) => {
    if (!hasBeads()) {
      return ''
    }

    const status = props.status ?? 'open'
    const limit = typeof props.limit === 'number' ? props.limit : 20

    const output = runBeads(`list --status=${status}`)

    if (!output) {
      return `> No ${status} issues\n`
    }

    const lines = output.split('\n').slice(0, limit)
    return `### Issues (${status})\n\n${lines.join('\n')}\n`
  },
  'List issues with optional status filter'
)

/**
 * <BeadsStats /> - Show project statistics
 */
registerComponent(
  'BeadsStats',
  async () => {
    if (!hasBeads()) {
      return ''
    }

    const output = runBeads('stats')
    return output ? `### Project Stats\n\n${output}\n` : ''
  },
  'Show beads project statistics'
)
