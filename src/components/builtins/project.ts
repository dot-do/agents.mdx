/**
 * Project metadata and statistics components
 */

import { execSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { registerComponent } from '../registry.js'

/**
 * Run a shell command safely
 */
function run(command: string): string {
  try {
    return execSync(command, { encoding: 'utf-8', stdio: 'pipe' }).trim()
  } catch {
    return ''
  }
}

/**
 * <ProjectStats /> - Aggregate project statistics
 */
registerComponent(
  'ProjectStats',
  async () => {
    const lines: string[] = ['### Project Statistics\n']

    // Package info
    if (existsSync('./package.json')) {
      try {
        const pkg = JSON.parse(await readFile('./package.json', 'utf-8'))
        lines.push(`**Name:** ${pkg.name ?? 'unknown'}`)
        lines.push(`**Version:** ${pkg.version ?? 'unknown'}`)
      } catch {
        // ignore
      }
    }

    // Line count (if cloc or tokei available)
    const loc = run('tokei --output json 2>/dev/null | jq ".Total.code" 2>/dev/null')
    if (loc) {
      lines.push(`**Lines of Code:** ${parseInt(loc).toLocaleString()}`)
    }

    // Git stats
    const commits = run('git rev-list --count HEAD 2>/dev/null')
    if (commits) {
      lines.push(`**Total Commits:** ${commits}`)
    }

    const contributors = run('git shortlog -sn --no-merges 2>/dev/null | wc -l')
    if (contributors) {
      lines.push(`**Contributors:** ${contributors.trim()}`)
    }

    // Beads stats
    const beadsOpen = run('bd list --status=open 2>/dev/null | wc -l')
    if (beadsOpen && beadsOpen.trim() !== '0') {
      lines.push(`**Open Issues:** ${beadsOpen.trim()}`)
    }

    lines.push('')
    return lines.join('\n')
  },
  'Show aggregate project statistics'
)

/**
 * <Timestamp /> - Current date/time
 */
registerComponent(
  'Timestamp',
  async () => {
    return new Date().toISOString()
  },
  'Output current timestamp'
)

/**
 * <Env /> - Environment variable (with safety)
 */
registerComponent(
  'Env',
  async (props) => {
    const name = props.name as string
    if (!name) return ''

    // Block sensitive env vars
    const blocked = ['KEY', 'SECRET', 'TOKEN', 'PASSWORD', 'CREDENTIAL']
    if (blocked.some((b) => name.toUpperCase().includes(b))) {
      return '[REDACTED]'
    }

    return process.env[name] ?? String(props.default ?? '')
  },
  'Output environment variable value (blocks sensitive vars)'
)
