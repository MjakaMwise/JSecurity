import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { mainButton } from '../styles'

interface FieldProps<V extends FieldValues> {
  form: UseFormReturn<V>
  name: Path<V>
  label: string
  description?: string
}

interface TextProps<V extends FieldValues> extends FieldProps<V> {
  type?: string
  placeholder?: string
  autoComplete?: string
  disabled?: boolean
  /** Makes it a larger field with this many lines. */
  rows?: number
}

export function TextField<V extends FieldValues>({ form, name, label, description, rows, type, ...input }: TextProps<V>) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {rows ? <Textarea rows={rows} {...input} {...field} /> : <Input type={type} {...input} {...field} />}
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface ChoiceProps<V extends FieldValues> extends FieldProps<V> {
  options: string[] | { value: string; label: string }[]
  disabled?: boolean
}

export function ChoiceField<V extends FieldValues>({ form, name, label, description, options, disabled }: ChoiceProps<V>) {
  const choices = options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option))
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={disabled}>
            <FormControl>
              <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                <SelectValue placeholder="Please choose" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {/* A value that is no longer in the list stays until somebody changes it. */}
              {field.value && !choices.some((choice) => choice.value === field.value) && (
                <SelectItem value={field.value}>{field.value}</SelectItem>
              )}
              {choices.map((choice) => (
                <SelectItem key={choice.value} value={choice.value}>{choice.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export function SwitchField<V extends FieldValues>({ form, name, label, description }: FieldProps<V>) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex items-center justify-between gap-4 rounded-lg border p-4">
          <div>
            <FormLabel>{label}</FormLabel>
            <FormDescription>{description}</FormDescription>
          </div>
          <FormControl>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
        </FormItem>
      )}
    />
  )
}

interface FormButtonsProps {
  isSaving: boolean
  label: string
  onCancel: () => void
}

export function FormButtons({ isSaving, label, onCancel }: FormButtonsProps) {
  return (
    <div className="flex gap-2 justify-end pt-4 border-t">
      <Button variant="outline" type="button" disabled={isSaving} onClick={onCancel}>Cancel</Button>
      <Button type="submit" disabled={isSaving} className={mainButton}>
        {isSaving && <Loader2 className="animate-spin" />}
        {isSaving ? 'Saving...' : label}
      </Button>
    </div>
  )
}
