import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Modal({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  size = 'md',
}: ModalProps) {
  const sizeClass = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-xl',
  }[size]

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        // A form can be taller than the screen, so it scrolls inside.
        className={cn('max-h-[100dvh] overflow-y-auto sm:max-h-[90dvh]', sizeClass)}
        // A click next to the form must not throw away what somebody typed.
        onInteractOutside={(event) => event.preventDefault()}
        {...(!description && { 'aria-describedby': undefined })}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
