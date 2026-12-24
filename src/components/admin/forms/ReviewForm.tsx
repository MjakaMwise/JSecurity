import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { Review, ReviewValues } from '@/api/reviews'
import { Form } from '@/components/ui/form'
import { SERVICE_CATEGORIES } from '@/content/categories'
import { useAuth } from '@/hooks/useAuth'
import { ChoiceField, FormButtons, SwitchField, TextField } from './fields'
import { saveForm } from './entryForm'
import type { EntryFormProps } from './entryForm'

const RATINGS = [5, 4, 3, 2, 1].map((stars) => ({ value: String(stars), label: `${stars} ${'★'.repeat(stars)}` }))

const schema = z.object({
  name: z.string().trim().min(2, 'Please write the name of the client').max(150, 'Please use a shorter name'),
  role: z.string().trim().min(2, 'Please write the job or the company').max(150, 'Please use a shorter text'),
  service: z.string().min(1, 'Please choose a service'),
  rating: z.string().min(1, 'Please choose a rating'),
  date: z.string().trim().max(50, 'Please use a shorter date'),
  quote: z.string().trim().min(10, 'Please write at least 10 characters').max(500, 'Please use 500 characters at most'),
  verified: z.boolean(),
})

type Fields = z.infer<typeof schema>

export function ReviewForm({ item, onSave, onCancel }: EntryFormProps<Review, ReviewValues>) {
  const { hasRole } = useAuth()
  const form = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? '',
      role: item?.role ?? '',
      service: item?.service ?? '',
      rating: item ? String(item.rating) : '',
      date: item?.date ?? '',
      quote: item?.quote ?? '',
      verified: item?.verified ?? false,
    },
  })

  const submit = (values: Fields) =>
    saveForm(form, () => onSave({ ...(values as Required<Fields>), rating: Number(values.rating) }))

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-4">
          <TextField form={form} name="name" label="Name of the client" />
          <TextField form={form} name="role" label="Job and company" placeholder="Manager, Example Ltd" />
          <ChoiceField form={form} name="service" label="Service" options={SERVICE_CATEGORIES} />
          <ChoiceField form={form} name="rating" label="Rating" options={RATINGS} />
        </div>
        <TextField form={form} name="date" label="Month (optional)" placeholder="Dec 2026" />
        <TextField form={form} name="quote" label="What the client wrote" rows={4} description="Word for word. 500 characters at most." />
        {hasRole('admin') ? (
          <SwitchField
            form={form}
            name="verified"
            label="Verified"
            description="The client exists, wrote these words and agreed to see them published. Only then is the review on the website."
          />
        ) : (
          <p className="rounded-lg border p-4 text-sm text-muted-foreground">
            An admin checks this review. It is on the website only after that.
          </p>
        )}
        <FormButtons isSaving={form.formState.isSubmitting} label={item ? 'Save Review' : 'Add Review'} onCancel={onCancel} />
      </form>
    </Form>
  )
}
