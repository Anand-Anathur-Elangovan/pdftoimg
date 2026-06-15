import { Header, Footer } from '@/components/layout/site-chrome'

export default function ToolsGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  )
}
