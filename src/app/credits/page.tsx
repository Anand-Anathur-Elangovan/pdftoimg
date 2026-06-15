import Link from 'next/link'
import { Header, Footer } from '@/components/layout/site-chrome'

const PACKAGES = [
  { name: 'Starter', credits: 5, price: 4.99 },
  { name: 'Pro Pack', credits: 20, price: 14.99 },
  { name: 'Power', credits: 50, price: 29.99 },
]

export default function CreditsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-bold">AI Credits</h1>
        <p className="mt-2 text-muted-foreground">Each AI action costs $0.10. Configure Stripe in .env to enable checkout.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {PACKAGES.map((pkg) => (
            <div key={pkg.name} className="rounded-xl border p-6">
              <h3 className="font-semibold">{pkg.name}</h3>
              <p className="mt-2 text-3xl font-bold">${pkg.price}</p>
              <p className="text-sm text-muted-foreground">{pkg.credits} credits</p>
              <button type="button" className="mt-4 w-full rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground">
                Purchase
              </button>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          <Link href="/pricing" className="text-primary">View subscription plans →</Link>
        </p>
      </main>
      <Footer />
    </>
  )
}
