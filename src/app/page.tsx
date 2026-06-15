import Link from 'next/link'
import { Header, Footer } from '@/components/layout/site-chrome'
import { APP_NAME, TOOLS, CATEGORY_META, type ToolCategory } from '@/lib/tools/registry'

function ToolCard({ tool }: { tool: (typeof TOOLS)[number] }) {
  return (
    <Link
      href={`/tools/${tool.category}/${tool.slug}`}
      className="group flex flex-col gap-2 rounded-xl border bg-card p-4 transition-all hover:border-primary hover:shadow-md"
    >
      <span className="text-3xl">{tool.icon}</span>
      <h3 className="text-sm font-semibold group-hover:text-primary">{tool.name}</h3>
      <p className="line-clamp-2 text-xs text-muted-foreground">{tool.description}</p>
    </Link>
  )
}

function Section({ id, category }: { id: ToolCategory; category: ToolCategory }) {
  const meta = CATEGORY_META[category]
  const tools = TOOLS.filter((t) => t.category === category)
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-2 text-2xl font-bold">{meta.title}</h2>
      <p className="mb-6 text-muted-foreground">{tools.length} tools</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: APP_NAME,
    description: 'Free PDF tools, AI-powered processing, and image utilities.',
    url: process.env.NEXT_PUBLIC_APP_URL,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Header />
      <main>
        <section className="bg-gradient-to-br from-blue-600 to-indigo-700 px-4 py-20 text-white">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold md:text-5xl">{APP_NAME}</h1>
            <p className="mt-4 text-lg text-blue-100">
              {TOOLS.length}+ free document & image tools — merge, convert, AI analysis, and more.
            </p>
            <p className="mt-2 text-sm text-blue-200">Processed in your browser when possible · Enterprise-grade AI features</p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl space-y-16 px-4 py-16">
          <Section id="pdf" category="pdf" />
          <Section id="image" category="image" />
          <Section id="ai" category="ai" />
          <Section id="vault" category="vault" />
        </div>
      </main>
      <Footer />
    </>
  )
}
