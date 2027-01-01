/**
 * Beads issue tracker components
 *
 * Uses beads-workflows SDK if available, falls back to CLI
 */

import { execSync } from 'node:child_process'
import { registerComponent } from '../registry.js'
import type { ComponentProps } from '../../types.js'

// Types for beads-workflows SDK (optional peer dependency)
interface IssuesReadyProps {
  limit?: number
  priority?: string
  assignee?: string
}

interface IssuesBlockedProps {
  limit?: number
}

interface IssuesListProps {
  status?: 'open' | 'in_progress' | 'closed' | 'all'
  type?: 'task' | 'bug' | 'feature' | 'epic'
  priority?: string
  assignee?: string
  limit?: number
}

interface StatsProps {
  detailed?: boolean
}

interface BeadsWorkflowsSDK {
  Issues: ((props?: IssuesListProps) => Promise<string>) & {
    Ready: (props?: IssuesReadyProps) => Promise<string>
    Blocked: (props?: IssuesBlockedProps) => Promise<string>
  }
  Stats: (props?: StatsProps) => Promise<string>
}

// Cache the SDK lookup
let beadsWorkflowsResult: BeadsWorkflowsSDK | null | undefined = undefined

async function loadBeadsWorkflows(): Promise<BeadsWorkflowsSDK | null> {
  if (beadsWorkflowsResult !== undefined) return beadsWorkflowsResult

  try {
    // Use dynamic string to prevent TypeScript from resolving optional peer dep
    const moduleName = 'beads-workflows'
    const sdk = await import(/* @vite-ignore */ moduleName)
    beadsWorkflowsResult = sdk as unknown as BeadsWorkflowsSDK
    return beadsWorkflowsResult
  } catch {
    beadsWorkflowsResult = null
    return null
  }
}

/**
 * Check if beads CLI is available
 */
function hasBeadsCli(): boolean {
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
function runBeadsCli(command: string): string {
  try {
    return execSync(`bd ${command}`, { encoding: 'utf-8', stdio: 'pipe' }).trim()
  } catch {
    return ''
  }
}

/**
 * <BeadsReady /> - Show issues ready to work (no blockers)
 */
registerComponent(
  'BeadsReady',
  async (props: ComponentProps) => {
    const limit = typeof props.limit === 'number' ? props.limit : 10
    const priority = typeof props.priority === 'string' ? props.priority : undefined
    const assignee = typeof props.assignee === 'string' ? props.assignee : undefined

    // Try SDK first
    const sdk = await loadBeadsWorkflows()
    if (sdk) {
      try {
        const result = await sdk.Issues.Ready({ limit, priority, assignee })
        return result || '> No issues ready to work\n'
      } catch {
        // SDK failed, fall through to CLI
      }
    }

    // Fallback to CLI
    if (!hasBeadsCli()) {
      return '> No beads issue tracker detected\n'
    }

    const output = runBeadsCli('ready')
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
  async (props: ComponentProps) => {
    const limit = typeof props.limit === 'number' ? props.limit : 10

    // Try SDK first
    const sdk = await loadBeadsWorkflows()
    if (sdk) {
      try {
        const result = await sdk.Issues.Blocked({ limit })
        return result
      } catch {
        // SDK failed, fall through to CLI
      }
    }

    // Fallback to CLI
    if (!hasBeadsCli()) {
      return ''
    }

    const output = runBeadsCli('blocked')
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
    const status = (props.status as 'open' | 'in_progress' | 'closed' | 'all') ?? 'open'
    const limit = typeof props.limit === 'number' ? props.limit : 20
    const type = props.type as 'task' | 'bug' | 'feature' | 'epic' | undefined
    const priority = typeof props.priority === 'string' ? props.priority : undefined
    const assignee = typeof props.assignee === 'string' ? props.assignee : undefined

    // Try SDK first
    const sdk = await loadBeadsWorkflows()
    if (sdk) {
      try {
        const result = await sdk.Issues({ status, type, priority, assignee, limit })
        return result || `> No ${status} issues\n`
      } catch {
        // SDK failed, fall through to CLI
      }
    }

    // Fallback to CLI
    if (!hasBeadsCli()) {
      return ''
    }

    const output = runBeadsCli(`list --status=${status}`)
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
  async (props: ComponentProps) => {
    const detailed = props.detailed === true

    // Try SDK first
    const sdk = await loadBeadsWorkflows()
    if (sdk) {
      try {
        const result = await sdk.Stats({ detailed })
        return result
      } catch {
        // SDK failed, fall through to CLI
      }
    }

    // Fallback to CLI
    if (!hasBeadsCli()) {
      return ''
    }

    const output = runBeadsCli('stats')
    return output ? `### Project Stats\n\n${output}\n` : ''
  },
  'Show beads project statistics'
)
