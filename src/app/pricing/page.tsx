import Link from 'next/link'
import { Header, Footer } from '@/components/layout/site-chrome'

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-bold">Pricing</h1>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border p-6">
            <h2 className="text-lg font-semibold">Free</h2>
            <p className="mt-2 text-3xl font-bold">$0</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>All browser-based PDF & image tools</li>
              <li>1 free AI credit on signup</li>
              <li>No account required for basic tools</li>
            </ul>
          </div>
          <div className="rounded-xl border border-primary p-6">
            <h2 className="text-lg font-semibold">Pro</h2>
            <p className="mt-2 text-3xl font-bold">$9.99<span className="text-base font-normal">/mo</span></p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>Translate PDF, Chat with PDF, Legal Vault</li>
              <li>Priority AI processing</li>
              <li>Developer API access</li>
            </ul>
            <Link href="/signup" className="mt-6 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Get Pro
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
