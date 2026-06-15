import type { Metadata } from 'next'
import { type ToolDefinition } from '@/lib/tools/registry'
import { APP_NAME, APP_URL } from '@/lib/tools/registry'

export function generateToolMetadata(tool: ToolDefinition): Metadata {
  return {
    title: `${tool.name} — Free Online | ${APP_NAME}`,
    description: tool.description,
    keywords: tool.keywords ?? [tool.slug, tool.category, 'free online tool'],
    openGraph: {
      title: tool.name,
      description: tool.description,
      url: `${APP_URL}/tools/${tool.category}/${tool.slug}`,
      type: 'website',
    },
    alternates: {
      canonical: `${APP_URL}/tools/${tool.category}/${tool.slug}`,
    },
  }
}

export function toolJsonLd(tool: ToolDefinition) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.description,
    applicationCategory: 'UtilityApplication',
    offers: { '@type': 'Offer', price: tool.isFree ? '0' : '9.99', priceCurrency: 'USD' },
    operatingSystem: 'Web',
  }
}
