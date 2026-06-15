import { Header, Footer } from '@/components/layout/site-chrome'
import { TOOLS } from '@/lib/tools/registry'

export default function AdminPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="text-muted-foreground">God mode admin panel</p>
        <div className="mt-6 rounded-xl border p-4">
          <p className="text-sm">Registered tools: {TOOLS.length}</p>
        </div>
      </main>
      <Footer />
    </>
  )
}
