import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface FilterSelectProps {
  label: string
  /** Text of the choice that filters nothing. */
  all: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

/** A filter above a list. "" means everything. */
export function FilterSelect({ label, all, value, options, onChange }: FilterSelectProps) {
  return (
    <Select value={value || 'all'} onValueChange={(chosen) => onChange(chosen === 'all' ? '' : chosen)}>
      <SelectTrigger aria-label={label} className="w-full sm:w-52">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{all}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

