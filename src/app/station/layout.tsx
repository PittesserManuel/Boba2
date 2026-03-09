import { ToastContainer } from '@/components/ui/toast'

export default function StationLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {children}
      <ToastContainer />
    </div>
  )
}
