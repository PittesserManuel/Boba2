import { AdminSidebar } from '@/components/admin/sidebar'
import { ToastContainer } from '@/components/ui/toast'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <AdminSidebar />
      <main className="ml-60 p-8">
        {children}
      </main>
      <ToastContainer />
    </div>
  )
}
