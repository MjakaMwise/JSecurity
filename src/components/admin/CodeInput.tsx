import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authInput } from './styles'

interface CodeInputProps {
  value: string
  onChange: (code: string) => void
  disabled?: boolean
  autoFocus?: boolean
}

/** The 6 digits of an authenticator app. Spaces in a pasted code are left out. */
export function CodeInput({ value, onChange, disabled, autoFocus }: CodeInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="code" className="text-slate-300">6-digit code</Label>
      <Input
        id="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
        disabled={disabled}
        autoFocus={autoFocus}
        className={`text-center text-2xl tracking-[0.5em] ${authInput}`}
      />
    </div>
  )
}
