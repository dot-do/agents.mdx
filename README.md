# agents.mdx

Dynamic agent context hydration. Write `AGENTS.mdx` templates with live data components, compile to `CLAUDE.md` for AI agent consumption.

## Why

AI agents work better with context. But context gets stale:

- OKRs change weekly
- Project status shifts daily
- Beads issues get created and closed
- Metrics update continuously

**agents.mdx** solves this by treating agent context as a compilation step. Write your context once as MDX with data components, hydrate with live data at session start.

## Install

```bash
npm install agents.mdx
```

## Quick Start

### 1. Create an AGENTS.mdx file

```mdx
---
name: Engineering Agent
---

# Context

You are working on the {project.name} project.

## Current Objectives

<OKRs department="engineering" />

## Active Work

<BeadsReady />

## Recent Changes

<GitLog limit={5} />
```

### 2. Compile to CLAUDE.md

```bash
npx agents.mdx compile AGENTS.mdx -o CLAUDE.md
```

Or programmatically:

```typescript
import { compile } from 'agents.mdx'

const claudeMd = await compile('AGENTS.mdx', {
  data: {
    project: { name: 'acme-api' }
  }
})
```

### 3. Use with Claude Code (recommended)

Install the Claude Code plugin for automatic hydration at session start:

```bash
claude /plugin install agents.mdx@agents.mdx-marketplace
```

This adds a `SessionStart` hook that:
1. Finds `AGENTS.mdx` in your project
2. Hydrates with live data (OKRs, beads, git)
3. Writes `CLAUDE.md` for the session
4. Injects context directly into the conversation

## Components

Built-in components for common agent context needs:

### `<OKRs />`

Render objectives and key results from your OKR system.

```mdx
<OKRs department="engineering" quarter="Q1" />
```

Props:
- `department` - Filter by department (engineering, product, sales, etc.)
- `quarter` - Filter by quarter (Q1, Q2, etc.)
- `team` - Filter by team name

### `<BeadsReady />`

Show issues ready to work (no blockers) from beads issue tracker.

```mdx
<BeadsReady limit={10} />
```

Props:
- `limit` - Maximum issues to show
- `assignee` - Filter by assignee
- `priority` - Filter by priority (P0-P4)

### `<BeadsBlocked />`

Show blocked issues requiring attention.

```mdx
<BeadsBlocked />
```

### `<GitLog />`

Recent git commits for context.

```mdx
<GitLog limit={10} since="1 week ago" />
```

Props:
- `limit` - Number of commits
- `since` - Git date filter
- `author` - Filter by author

### `<GitStatus />`

Current working tree status.

```mdx
<GitStatus />
```

### `<ProjectStats />`

Aggregate project statistics.

```mdx
<ProjectStats />
```

Outputs: lines of code, test coverage, open issues, recent velocity.

## Data Sources

Configure where components fetch data:

```typescript
import { compile, configure } from 'agents.mdx'

configure({
  okrs: {
    // ClickHouse, Notion, Airtable, or custom
    source: 'clickhouse',
    endpoint: process.env.CLICKHOUSE_URL
  },
  beads: {
    // Auto-detected from .beads/ directory
    source: 'local'
  },
  git: {
    // Auto-detected from .git/ directory
    source: 'local'
  }
})
```

## Claude Code Plugin

The recommended way to use agents.mdx is as a Claude Code plugin.

### Installation

```bash
# Add the marketplace
claude /plugin marketplace add StartupsStudio/agents.mdx-marketplace

# Install the plugin
claude /plugin install agents.mdx
```

### What it does

The plugin adds a `SessionStart` hook that automatically:

1. Detects `AGENTS.mdx` files in your project
2. Compiles them with live data
3. Outputs `CLAUDE.md` for agent context
4. Returns hydrated context to the session

### Configuration

Create `.claude/agents.json` to configure:

```json
{
  "agents": ["./AGENTS.mdx"],
  "output": ".claude/CLAUDE.md",
  "data": {
    "okrs": {
      "source": "clickhouse",
      "endpoint": "${CLICKHOUSE_URL}"
    }
  }
}
```

### Manual hydration

Run hydration manually with the slash command:

```
/agents.mdx:hydrate
```

## CLI Reference

### `compile`

Compile AGENTS.mdx to CLAUDE.md.

```bash
agents.mdx compile <input> [options]

Options:
  -o, --output <file>   Output file (default: CLAUDE.md)
  -w, --watch           Watch for changes
  -c, --config <file>   Config file path
  --data <json>         Inline data as JSON
```

### `init`

Initialize agents.mdx in a project.

```bash
agents.mdx init [options]

Options:
  --template <name>     Template: minimal, full, enterprise
```

### `validate`

Validate AGENTS.mdx syntax without compiling.

```bash
agents.mdx validate <input>
```

## Custom Components

Register custom components for your data sources:

```typescript
import { registerComponent } from 'agents.mdx'

registerComponent('JiraTickets', async (props) => {
  const tickets = await fetchJira(props.project)
  return tickets.map(t => `- [${t.key}] ${t.summary}`).join('\n')
})
```

Use in AGENTS.mdx:

```mdx
<JiraTickets project="ACME" status="In Progress" />
```

## Programmatic API

```typescript
import { compile, compileString, configure, registerComponent } from 'agents.mdx'

// Compile from file
const output = await compile('AGENTS.mdx', options)

// Compile from string
const output = await compileString(mdxContent, options)

// Configure data sources
configure({ okrs: { source: 'notion' } })

// Register custom component
registerComponent('MyComponent', async (props) => '...')
```

## Examples

### Minimal Agent Context

```mdx
# Context

<BeadsReady limit={5} />
<GitStatus />
```

### Full Engineering Agent

```mdx
---
name: Engineering Agent
department: engineering
---

# {name}

You are an AI assistant for the engineering team.

## Current Objectives

<OKRs department={department} />

## Ready to Work

<BeadsReady priority="P0,P1" limit={10} />

## Blocked Issues

<BeadsBlocked />

## Recent Activity

<GitLog limit={5} />

## Working Tree

<GitStatus />
```

### Multi-Agent Setup

```
project/
├── AGENTS.mdx              # Default agent context
├── agents/
│   ├── engineering.mdx     # Engineering-specific
│   ├── product.mdx         # Product-specific
│   └── security.mdx        # Security-specific
└── .claude/
    └── agents.json         # Configuration
```

## License

MIT
