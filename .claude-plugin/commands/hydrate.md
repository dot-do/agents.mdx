---
name: hydrate
description: Manually hydrate AGENTS.mdx files with live data and output CLAUDE.md
---

Run the agents.mdx hydration process manually:

1. Find AGENTS.mdx files in the current project
2. Compile each with live data from configured sources
3. Output CLAUDE.md files for agent consumption
4. Report what was generated

```bash
npx agents.mdx hydrate
```

After hydration, the updated context is available in CLAUDE.md.
