import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface RowButtonProps {
  icon: LucideIcon
  label: string
  danger?: boolean
  disabled?: boolean
  onClick: () => void
}

/** A small button next to an entry. The label is for the mouse pointer and for screen readers. */
export function RowButton({ icon: Icon, label, danger, disabled, onClick }: RowButtonProps) {
  return (
    <Button variant="ghost" size="icon" title={label} aria-label={label} disabled={disabled} onClick={onClick}>
      <Icon className={danger ? 'text-red-400' : undefined} />
    </Button>
  )
}
