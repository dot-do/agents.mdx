/**
 * OKR (Objectives and Key Results) components
 *
 * These components fetch OKR data from configured sources.
 * By default, they look for a local okrs.json or connect to ClickHouse.
 */

import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { registerComponent } from '../registry.js'
import { getDataSourceConfig } from '../../config.js'
import type { ComponentProps } from '../../types.js'

interface OKR {
  objective: string
  department?: string
  quarter?: string
  team?: string
  keyResults: Array<{
    description: string
    target: number
    current: number
    unit?: string
  }>
}

/**
 * Load OKRs from configured source
 */
async function loadOKRs(): Promise<OKR[]> {
  const config = getDataSourceConfig('okrs')

  // Try local file first
  const localPaths = ['./okrs.json', './.claude/okrs.json', './data/okrs.json']

  for (const path of localPaths) {
    if (existsSync(path)) {
      const content = await readFile(path, 'utf-8')
      return JSON.parse(content)
    }
  }

  // If ClickHouse configured, fetch from there
  if (config?.source === 'clickhouse' && config.endpoint) {
    // TODO: Implement ClickHouse fetching
    return []
  }

  return []
}

/**
 * <OKRs /> - Render objectives and key results
 */
registerComponent(
  'OKRs',
  async (props: ComponentProps) => {
    const okrs = await loadOKRs()

    if (okrs.length === 0) {
      return '> No OKRs configured. Add okrs.json or configure ClickHouse.\n'
    }

    // Filter by props
    let filtered = okrs

    if (props.department) {
      filtered = filtered.filter((o) => o.department === props.department)
    }

    if (props.quarter) {
      filtered = filtered.filter((o) => o.quarter === props.quarter)
    }

    if (props.team) {
      filtered = filtered.filter((o) => o.team === props.team)
    }

    if (filtered.length === 0) {
      return '> No matching OKRs found.\n'
    }

    const lines: string[] = ['### Objectives & Key Results\n']

    for (const okr of filtered) {
      lines.push(`#### ${okr.objective}`)

      if (okr.department || okr.team) {
        const meta = [okr.department, okr.team].filter(Boolean).join(' / ')
        lines.push(`*${meta}*\n`)
      }

      for (const kr of okr.keyResults) {
        const progress = Math.round((kr.current / kr.target) * 100)
        const bar = renderProgressBar(progress)
        const unit = kr.unit ?? ''
        lines.push(`- ${kr.description}`)
        lines.push(`  ${bar} ${kr.current}/${kr.target}${unit} (${progress}%)`)
      }

      lines.push('')
    }

    return lines.join('\n')
  },
  'Render OKRs with optional department/quarter/team filters'
)

/**
 * Render a simple text progress bar
 */
function renderProgressBar(percent: number): string {
  const filled = Math.round(percent / 10)
  const empty = 10 - filled
  return `[${'█'.repeat(filled)}${'░'.repeat(empty)}]`
}
