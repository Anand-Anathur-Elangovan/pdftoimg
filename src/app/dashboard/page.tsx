import Link from 'next/link'
import { Header, Footer } from '@/components/layout/site-chrome'
import { createClient } from '@/lib/supabase/server'
import { TOOLS } from '@/lib/tools/registry'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let creditsBalance = 0
  let profile: { tier: string; full_name: string | null } | null = null

  if (user) {
    const { data: credits } = await supabase.from('ai_credits').select('balance').eq('user_id', user.id).single()
    creditsBalance = (credits as { balance: number } | null)?.balance ?? 0
    const { data: p } = await supabase.from('profiles').select('tier, full_name').eq('id', user.id).single()
    profile = p as { tier: string; full_name: string | null } | null
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">Tier</p>
            <p className="text-xl font-bold capitalize">{profile?.tier ?? 'free'}</p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">AI Credits</p>
            <p className="text-xl font-bold">${creditsBalance.toFixed(2)}</p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-sm text-muted-foreground">Tools</p>
            <p className="text-xl font-bold">{TOOLS.length}</p>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <Link href="/credits" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Buy credits</Link>
          <Link href="/settings" className="rounded-lg border px-4 py-2 text-sm">Settings</Link>
          {!user && <Link href="/login" className="rounded-lg border px-4 py-2 text-sm">Sign in</Link>}
        </div>
      </main>
      <Footer />
    </>
  )
}
