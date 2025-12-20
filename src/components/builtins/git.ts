/**
 * Git components for repository context
 */

import { execSync } from 'node:child_process'
import { registerComponent } from '../registry.js'
import type { ComponentProps } from '../../types.js'

/**
 * Run a git command and return output
 */
function runGit(command: string): string {
  try {
    return execSync(`git ${command}`, { encoding: 'utf-8', stdio: 'pipe' }).trim()
  } catch {
    return ''
  }
}

/**
 * <GitLog /> - Recent git commits
 */
registerComponent(
  'GitLog',
  async (props: ComponentProps) => {
    const limit = typeof props.limit === 'number' ? props.limit : 10
    const since = typeof props.since === 'string' ? ` --since="${props.since}"` : ''
    const author = typeof props.author === 'string' ? ` --author="${props.author}"` : ''

    const format = '%h %s (%cr)'
    const output = runGit(`log --oneline --format="${format}" -n ${limit}${since}${author}`)

    if (!output) {
      return '> No recent commits\n'
    }

    const lines = output.split('\n').map((line) => `- ${line}`)
    return `### Recent Commits\n\n${lines.join('\n')}\n`
  },
  'Show recent git commit history'
)

/**
 * <GitStatus /> - Current working tree status
 */
registerComponent(
  'GitStatus',
  async () => {
    const branch = runGit('branch --show-current')
    const status = runGit('status --short')

    const lines: string[] = ['### Git Status\n']

    if (branch) {
      lines.push(`**Branch:** \`${branch}\`\n`)
    }

    if (status) {
      lines.push('**Changes:**')
      lines.push('```')
      lines.push(status)
      lines.push('```')
    } else {
      lines.push('Working tree clean.')
    }

    return lines.join('\n') + '\n'
  },
  'Show current git branch and working tree status'
)

/**
 * <GitBranch /> - Current branch name
 */
registerComponent(
  'GitBranch',
  async () => {
    const branch = runGit('branch --show-current')
    return branch || 'unknown'
  },
  'Output current git branch name'
)

/**
 * <GitDiff /> - Show diff summary
 */
registerComponent(
  'GitDiff',
  async (props: ComponentProps) => {
    const staged = props.staged === true
    const command = staged ? 'diff --cached --stat' : 'diff --stat'
    const output = runGit(command)

    if (!output) {
      return ''
    }

    const label = staged ? 'Staged Changes' : 'Unstaged Changes'
    return `### ${label}\n\n\`\`\`\n${output}\n\`\`\`\n`
  },
  'Show git diff statistics'
)
