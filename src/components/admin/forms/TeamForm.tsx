import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { TeamMember, TeamMemberValues } from '@/api/team'
import { Form } from '@/components/ui/form'
import { DEPARTMENTS, POSITIONS } from '@/content/categories'
import { ChoiceField, FormButtons, SwitchField, TextField } from './fields'
import { saveForm } from './entryForm'
import type { EntryFormProps } from './entryForm'

const schema = z.object({
  name: z.string().trim().min(2, 'Please write the name').max(150, 'Please use a shorter name'),
  position: z.string().min(1, 'Please choose a job'),
  department: z.string().min(1, 'Please choose a department'),
  email: z.string().trim().email('Please check the email address').or(z.literal('')),
  phone: z.string().trim().max(30, 'Please check the phone number').regex(/^\+?[0-9 ()/.-]{7,}$/, 'Please check the phone number').or(z.literal('')),
  bio: z.string().trim().max(1000, 'Please use 1000 characters at most'),
  published: z.boolean(),
})

type Fields = z.infer<typeof schema>

export function TeamForm({ item, onSave, onCancel }: EntryFormProps<TeamMember, TeamMemberValues>) {
  const form = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? '',
      position: item?.position ?? '',
      department: item?.department ?? '',
      email: item?.email ?? '',
      phone: item?.phone ?? '',
      bio: item?.bio ?? '',
      published: item?.published ?? false,
    },
  })

  const submit = (values: Fields) =>
    saveForm(form, () => onSave({ ...(values as Required<Fields>), email: values.email || null, phone: values.phone || null }))

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        <TextField form={form} name="name" label="Name" />
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-4">
          <ChoiceField form={form} name="position" label="Job" options={POSITIONS} />
          <ChoiceField form={form} name="department" label="Department" options={DEPARTMENTS} />
          <TextField form={form} name="email" label="Email (optional)" type="email" />
          <TextField form={form} name="phone" label="Phone (optional)" type="tel" placeholder="+254 7XX XXX XXX" />
        </div>
        <TextField form={form} name="bio" label="About this person (optional)" rows={4} />
        <SwitchField
          form={form}
          name="published"
          label="Show on the website"
          description="Visitors see the name, the job, the department and the text, never the email address or the phone number. Ask the person first."
        />
        <FormButtons isSaving={form.formState.isSubmitting} label={item ? 'Save Person' : 'Add Person'} onCancel={onCancel} />
      </form>
    </Form>
  )
}
