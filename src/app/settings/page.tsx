import { Header, Footer } from '@/components/layout/site-chrome'

export default function SettingsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-2 text-muted-foreground">Manage profile, API keys, and webhooks via Supabase dashboard integration.</p>
      </main>
      <Footer />
    </>
  )
}
