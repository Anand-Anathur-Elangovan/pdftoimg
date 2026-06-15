'use client'

import { ToolClientRouter } from '@/components/tools/tool-client-router'
import { type ToolDefinition } from '@/lib/tools/registry'

export function ToolClientLoader({ tool }: { tool: ToolDefinition }) {
  return <ToolClientRouter tool={tool} />
}
