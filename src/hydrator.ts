/**
 * Component hydration - finds and renders components in MDX content
 */

import { getComponent } from './components/registry.js'
import type { ComponentProps } from './types.js'

interface HydrationResult {
  hydrated: string
  components: string[]
}

/**
 * Find and hydrate all components in MDX content
 */
export async function hydrateComponents(
  content: string,
  data: Record<string, unknown>
): Promise<HydrationResult> {
  const components: string[] = []

  // Match self-closing components: <ComponentName prop="value" />
  const componentRegex = /<([A-Z][a-zA-Z0-9]*)\s*([^>]*?)\s*\/>/g

  const matches: Array<{ match: string; name: string; propsStr: string; index: number }> = []

  let match: RegExpExecArray | null
  while ((match = componentRegex.exec(content)) !== null) {
    matches.push({
      match: match[0],
      name: match[1],
      propsStr: match[2],
      index: match.index,
    })
  }

  // Process matches in reverse order to preserve indices
  let hydrated = content
  for (const { match: fullMatch, name, propsStr } of matches.reverse()) {
    const component = getComponent(name)

    if (component) {
      components.unshift(name) // Add to front since we're processing in reverse
      const props = parseProps(propsStr, data)
      const rendered = await component.render(props)
      hydrated = hydrated.replace(fullMatch, rendered)
    }
  }

  return { hydrated, components }
}

/**
 * Parse component props from string
 */
function parseProps(propsStr: string, data: Record<string, unknown>): ComponentProps {
  const props: ComponentProps = {}

  if (!propsStr.trim()) {
    return props
  }

  // Match prop="value" or prop={expression}
  const propRegex = /(\w+)=(?:"([^"]*)"|{([^}]*)})/g

  let match: RegExpExecArray | null
  while ((match = propRegex.exec(propsStr)) !== null) {
    const [, name, stringValue, exprValue] = match

    if (stringValue !== undefined) {
      props[name] = stringValue
    } else if (exprValue !== undefined) {
      // Try to evaluate as data reference or number
      const trimmed = exprValue.trim()

      if (/^\d+$/.test(trimmed)) {
        props[name] = parseInt(trimmed, 10)
      } else if (trimmed in data) {
        props[name] = data[trimmed]
      } else {
        // Try dot notation
        const value = getNestedValue(data, trimmed)
        props[name] = value ?? trimmed
      }
    }
  }

  return props
}

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((curr, key) => {
    if (curr && typeof curr === 'object' && key in curr) {
      return (curr as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}
