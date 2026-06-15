import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ToolLayout } from '@/components/shared/tool-layout'
import { ToolClientLoader } from '@/components/tools/tool-client-loader'
import { generateToolMetadata, toolJsonLd } from '@/lib/seo/metadata'
import { getTool, type ToolCategory } from '@/lib/tools/registry'

interface PageProps {
  params: Promise<{ category: string; slug: string }>
}

/** Allow on-demand routes in dev; all 61 paths still pre-rendered at production build */
export const dynamicParams = true

export async function generateStaticParams() {
  // Dev: skip pre-generating 61 pages at once (Jest workers OOM on Windows)
  if (process.env.NODE_ENV === 'development') {
    return []
  }
  const { TOOLS } = await import('@/lib/tools/registry')
  return TOOLS.map((t) => ({ category: t.category, slug: t.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const tool = getTool(slug)
  if (!tool) return {}
  return generateToolMetadata(tool)
}

export default async function ToolPage({ params }: PageProps) {
  const { category, slug } = await params
  const tool = getTool(slug)
  if (!tool || tool.category !== (category as ToolCategory)) notFound()

  const jsonLd = toolJsonLd(tool)

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ToolLayout tool={tool}>
        <ToolClientLoader tool={tool} />
      </ToolLayout>
    </>
  )
}
