import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { User, UserValues } from '@/api/users'
import { Form } from '@/components/ui/form'
import { useAuth } from '@/hooks/useAuth'
import { newPassword } from '@/lib/password'
import { ChoiceField, FormButtons, TextField } from './fields'
import { saveForm } from './entryForm'
import type { EntryFormProps } from './entryForm'

const ROLES = [
  { value: 'editor', label: 'Editor: writes posts and reviews, an admin publishes them' },
  { value: 'admin', label: 'Admin: all content, messages and the audit log' },
  { value: 'super_admin', label: 'Super Admin: everything, also the accounts' },
]

const schema = (isNew: boolean) =>
  z.object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Please write at least 3 characters')
      .max(50, 'Please use a shorter name')
      .regex(/^[a-z0-9][a-z0-9._-]*$/, 'Use only letters without accents, numbers, dots and hyphens'),
    email: z.string().trim().email('Please check the email address'),
    password: isNew ? newPassword : newPassword.or(z.literal('')),
    role: z.enum(['editor', 'admin', 'super_admin']),
  })

type Fields = z.infer<ReturnType<typeof schema>>

export function UserForm({ item, onSave, onCancel }: EntryFormProps<User, UserValues>) {
  const { user } = useAuth()
  const isMe = item !== null && item.id === user?.id
  const form = useForm<Fields>({
    resolver: zodResolver(schema(!item)),
    defaultValues: {
      username: item?.username ?? '',
      email: item?.email ?? '',
      password: '',
      role: item?.role ?? 'editor',
    },
  })

  const submit = ({ username, email, password, role }: Fields) =>
    saveForm(form, () =>
      onSave({ email, role, ...(!item && { username }), ...(password && { password }) }),
    )

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-4">
          <TextField form={form} name="username" label="Username" disabled={item !== null} autoComplete="off" />
          <TextField form={form} name="email" label="Email" type="email" autoComplete="off" />
        </div>
        {!isMe && (
          <TextField
            form={form}
            name="password"
            label={item ? 'New password (optional)' : 'First password'}
            type="password"
            autoComplete="new-password"
            description={
              item
                ? 'Leave it empty to keep the old one. With a new one the person has to sign in again.'
                : 'At least 10 characters. Give it to the person yourself, no email is sent. The person can change it under My Account.'
            }
          />
        )}
        <ChoiceField
          form={form}
          name="role"
          label="Role"
          options={ROLES}
          disabled={isMe}
          description={isMe ? 'You cannot change your own role.' : item ? 'After a new role the person has to sign in again.' : undefined}
        />
        <FormButtons isSaving={form.formState.isSubmitting} label={item ? 'Save User' : 'Add User'} onCancel={onCancel} />
      </form>
    </Form>
  )
}
