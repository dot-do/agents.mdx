import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <div className="max-w-2xl">
        <h1 className="mb-4 text-5xl font-bold tracking-tight">
          agents.mdx
        </h1>
        <p className="mb-8 text-xl text-muted-foreground">
          Dynamic agent context hydration. Write AGENTS.mdx templates with live data components,
          compile to CLAUDE.md for AI agent consumption.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/docs"
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90"
          >
            Documentation
          </Link>
          <Link
            href="https://github.com/dot-do/agents.mdx"
            className="rounded-lg border px-6 py-3 font-medium hover:bg-accent"
          >
            GitHub
          </Link>
        </div>
      </div>
    </main>
  )
}
