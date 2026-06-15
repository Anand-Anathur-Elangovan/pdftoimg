'use client'

import dynamic from 'next/dynamic'
import { InlineLoader } from '@/components/shared/tool-processing-overlay'
import {
  CUSTOM_PDF_TOOL_SLUGS,
  IMAGE_TOOL_SLUGS,
} from '@/lib/tools/pdf-tool-config'
import { type ToolDefinition } from '@/lib/tools/registry'

const AI_SLUGS = new Set([
  'chat-pdf', 'multi-doc-synthesis', 'semantic-search', 'smart-redaction',
  'translate-pdf', 'smart-fill', 'ai-cleanup',
])

const loading = () => <InlineLoader label="Loading tool…" />

const MergePdfClient = dynamic(() => import('./pdf-merge-split-reorder').then(m => ({ default: m.MergePdfClient })), { loading, ssr: false })
const SplitPdfClient = dynamic(() => import('./pdf-merge-split-reorder').then(m => ({ default: m.SplitPdfClient })), { loading, ssr: false })
const ReorderPdfClient = dynamic(() => import('./pdf-merge-split-reorder').then(m => ({ default: m.ReorderPdfClient })), { loading, ssr: false })

const GenericPdfToolClient = dynamic(() => import('./generic-pdf-tool-client').then(m => ({ default: m.GenericPdfToolClient })), { loading, ssr: false })
const GenericImageToolClient = dynamic(() => import('./generic-image-tool-client').then(m => ({ default: m.GenericImageToolClient })), { loading, ssr: false })

const customLoaders: Record<string, () => Promise<{ default: React.ComponentType<{ tool?: ToolDefinition }> }>> = {
  'protect-pdf': () => import('./protect-pdf-client').then(m => ({ default: m.ProtectPdfClient })),
  'unlock-pdf': () => import('./unlock-pdf-client').then(m => ({ default: m.UnlockPdfClient })),
  'pdf-to-word': () => import('./pdf-to-word-client').then(m => ({ default: m.PdfToWordClient })),
  'pdf-to-excel': () => import('./pdf-to-excel-client').then(m => ({ default: m.PdfToExcelClient })),
  'pdf-to-pptx': () => import('./pdf-to-pptx-client').then(m => ({ default: m.PdfToPptxClient })),
  'chat-pdf': () => import('./chat-pdf-client').then(m => ({ default: m.ChatPdfClient })),
  'multi-doc-synthesis': () => import('./multi-doc-synthesis-client').then(m => ({ default: m.MultiDocSynthesisClient })),
  'semantic-search': () => import('./semantic-search-client').then(m => ({ default: m.SemanticSearchClient })),
  'smart-redaction': () => import('./smart-redaction-client').then(m => ({ default: m.SmartRedactionClient })),
  'translate-pdf': () => import('./translate-pdf-client').then(m => ({ default: m.TranslatePdfClient })),
  'smart-fill': () => import('./smart-fill-client').then(m => ({ default: m.SmartFillClient })),
  'ai-cleanup': () => import('./ai-cleanup-client').then(m => ({ default: m.AiCleanupClient })),
  'legal-vault': () => import('./legal-vault-client').then(m => ({ default: m.LegalVaultClient })),
}

export function ToolClientRouter({ tool }: { tool: ToolDefinition }) {
  if (tool.slug === 'merge-pdf') return <MergePdfClient />
  if (tool.slug === 'split-pdf') return <SplitPdfClient />
  if (tool.slug === 'reorder-pdf') return <ReorderPdfClient />

  if (IMAGE_TOOL_SLUGS.has(tool.slug)) {
    return <GenericImageToolClient tool={tool} />
  }

  if (tool.category === 'pdf' && !CUSTOM_PDF_TOOL_SLUGS.has(tool.slug) && !AI_SLUGS.has(tool.slug)) {
    return <GenericPdfToolClient tool={tool} />
  }

  const loader = customLoaders[tool.slug]
  if (!loader) {
    return <p className="text-destructive">Tool component not found: {tool.slug}</p>
  }

  const DynamicTool = dynamic(loader, { loading, ssr: false })
  return <DynamicTool tool={tool} />
}
