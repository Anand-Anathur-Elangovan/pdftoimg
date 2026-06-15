'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Header, Footer } from '@/components/layout/site-chrome'
import { ToolButton } from '@/components/shared/tool-ui'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })
    if (err) setError(err.message)
    else window.location.href = '/dashboard'
    setLoading(false)
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-bold">Create account</h1>
        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full rounded-lg border px-3 py-2" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg border px-3 py-2" />
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-lg border px-3 py-2" />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <ToolButton loading={loading}>Sign up</ToolButton>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          Have an account? <Link href="/login" className="text-primary">Sign in</Link>
        </p>
      </main>
      <Footer />
    </>
  )
}
