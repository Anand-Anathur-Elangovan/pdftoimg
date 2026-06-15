'use client'

import { useCallback, useState } from 'react'

export function useToolRunner() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const run = useCallback(
    async (
      fn: () => Promise<void>,
      options?: { loadingMessage?: string },
    ) => {
      setLoading(true)
      setError(null)
      setSuccess(null)
      try {
        await fn()
        setSuccess('Done! Your file should start downloading.')
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Processing failed')
      } finally {
        setLoading(false)
      }
      return options?.loadingMessage
    },
    [],
  )

  const clearStatus = useCallback(() => {
    setError(null)
    setSuccess(null)
  }, [])

  return { loading, error, success, run, clearStatus, setError }
}
