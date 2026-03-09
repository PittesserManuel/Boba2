'use client'

import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'

interface FormModalProps {
  open: boolean
  onClose: () => void
  title: string
  onSubmit: (e: React.FormEvent) => void
  loading?: boolean
  children: React.ReactNode
  submitLabel?: string
}

export function FormModal({
  open,
  onClose,
  title,
  onSubmit,
  loading,
  children,
  submitLabel = 'Speichern',
}: FormModalProps) {
  return (
    <Modal isOpen={open} onClose={onClose} title={title} size="lg">
      <form onSubmit={onSubmit} className="space-y-4">
        {children}

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Abbrechen
          </Button>
          <Button type="submit" variant="primary" loading={loading} className="flex-1">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
