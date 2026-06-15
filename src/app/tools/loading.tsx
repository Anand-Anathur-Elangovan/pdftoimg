import { Header, Footer } from '@/components/layout/site-chrome'
import { ToolPageSkeleton } from '@/components/shared/tool-page-skeleton'

export default function ToolsLoading() {
  return (
    <>
      <Header />
      <ToolPageSkeleton />
      <Footer />
    </>
  )
}
