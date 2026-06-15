'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Header, Footer } from '@/components/layout/site-chrome'
import { ToolButton } from '@/components/shared/tool-ui'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) setError(err.message)
    else window.location.href = '/dashboard'
    setLoading(false)
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border px-3 py-2" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-lg border px-3 py-2" />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <ToolButton loading={loading}>Sign in</ToolButton>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          No account? <Link href="/signup" className="text-primary">Sign up</Link>
        </p>
      </main>
      <Footer />
    </>
  )
}
