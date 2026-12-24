import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { Service, ServiceValues } from '@/api/services'
import { Form } from '@/components/ui/form'
import { SERVICE_CATEGORIES } from '@/content/categories'
import { ChoiceField, FormButtons, SwitchField, TextField } from './fields'
import { saveForm, toList } from './entryForm'
import type { EntryFormProps } from './entryForm'

const schema = z.object({
  name: z.string().trim().min(3, 'Please write at least 3 characters').max(150, 'Please use a shorter name'),
  category: z.string().min(1, 'Please choose a category'),
  description: z.string().trim().min(10, 'Please write at least 10 characters').max(1000, 'Please use 1000 characters at most'),
  features: z
    .string()
    .refine((text) => toList(text, '\n').length <= 20, 'Please use 20 lines at most')
    .refine((text) => toList(text, '\n').every((line) => line.length <= 100), 'Please use 100 characters a line at most'),
  is_active: z.boolean(),
})

type Fields = z.infer<typeof schema>

export function ServiceForm({ item, onSave, onCancel }: EntryFormProps<Service, ServiceValues>) {
  const form = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? '',
      category: item?.category ?? '',
      description: item?.description ?? '',
      features: item?.features.join('\n') ?? '',
      is_active: item?.is_active ?? true,
    },
  })

  const submit = (values: Fields) =>
    saveForm(form, () => onSave({ ...(values as Required<Fields>), features: toList(values.features, '\n') }))

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-4">
          <TextField form={form} name="name" label="Name" />
          <ChoiceField form={form} name="category" label="Category" options={SERVICE_CATEGORIES} />
        </div>
        <TextField form={form} name="description" label="Description" rows={4} />
        <TextField form={form} name="features" label="What is included (optional)" rows={4} description="One point per line." />
        <SwitchField form={form} name="is_active" label="Active" description="Visitors of the website see this service." />
        <FormButtons isSaving={form.formState.isSubmitting} label={item ? 'Save Service' : 'Add Service'} onCancel={onCancel} />
      </form>
    </Form>
  )
}
