import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { authAPI } from '@/api/auth'
import { ROLE_NAMES } from '@/api/users'
import { CodeInput } from '@/components/admin/CodeInput'
import { TextField } from '@/components/admin/forms/fields'
import { saveForm } from '@/components/admin/forms/entryForm'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { mainButton } from '@/components/admin/styles'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { newPassword } from '@/lib/password'
import { errorText } from '@/lib/server'
import { notificationAPI } from '@/utils/notifications'

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Please enter your current password'),
    new_password: newPassword,
    again: z.string(),
  })
  .refine((values) => values.new_password === values.again, { path: ['again'], message: 'The two new passwords are different' })

type PasswordFields = z.infer<typeof passwordSchema>

function PasswordCard() {
  const form = useForm<PasswordFields>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: '', new_password: '', again: '' },
  })

  const submit = (values: PasswordFields) =>
    saveForm(form, async () => {
      await authAPI.changePassword(values.current_password, values.new_password)
      form.reset()
      notificationAPI.success('Your password was changed.', 'Other devices have to sign in again.')
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Password</CardTitle>
        <CardDescription>At least 10 characters. Other devices have to sign in again after a change.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
            <TextField form={form} name="current_password" label="Current password" type="password" autoComplete="current-password" />
            <TextField form={form} name="new_password" label="New password" type="password" autoComplete="new-password" />
            <TextField form={form} name="again" label="New password again" type="password" autoComplete="new-password" />
            <Button type="submit" className={mainButton} disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Saving...' : 'Change Password'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

function TwoStepCard() {
  const { user, setUser } = useAuth()
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [setup, setSetup] = useState<{ secret: string; qr_code: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isOn = user?.mfa_enabled ?? false

  const run = (step: () => Promise<void>) => async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await step()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setCode('')
      setBusy(false)
    }
  }

  const start = run(async () => {
    setSetup(await authAPI.setupMFA(password))
    setPassword('')
  })

  const enable = run(async () => {
    setUser(await authAPI.enableMFA(code))
    setSetup(null)
    notificationAPI.success('Two-step login is on.', 'From now on you need a code from your app to sign in.')
  })

  const disable = run(async () => {
    setUser(await authAPI.disableMFA(password, code))
    setPassword('')
    notificationAPI.success('Two-step login is off.')
  })

  const passwordField = (
    <div className="space-y-2">
      <Label htmlFor="two-step-password">Your password</Label>
      <Input
        id="two-step-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={busy}
      />
    </div>
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl">
          Two-step login <StatusBadge on={isOn} yes="On" no="Off" />
        </CardTitle>
        <CardDescription>
          Besides your password you need a code from an authenticator app on your phone, such as Google Authenticator or Authy.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        {isOn ? (
          <form onSubmit={disable} className="space-y-4">
            {passwordField}
            <CodeInput value={code} onChange={setCode} disabled={busy} />
            <Button type="submit" variant="outline" disabled={busy || !password || code.length !== 6}>Switch Off</Button>
          </form>
        ) : setup ? (
          <form onSubmit={enable} className="space-y-4">
            <ol className="list-decimal space-y-4 pl-5 text-sm">
              <li>
                Scan this picture with your authenticator app.
                <img src={setup.qr_code} alt="QR code for your authenticator app" className="mt-2 h-56 w-56 max-w-full rounded-lg bg-white" />
              </li>
              <li>
                Or type this key into the app:
                <code className="mt-1 block break-all rounded bg-muted p-2">{setup.secret}</code>
              </li>
              <li>Type the 6 digits that the app shows now. Only then is two-step login on.</li>
            </ol>
            <CodeInput value={code} onChange={setCode} disabled={busy} />
            <div className="flex gap-2">
              <Button type="submit" className={mainButton} disabled={busy || code.length !== 6}>Switch On</Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => { setSetup(null); setError('') }}>Cancel</Button>
            </div>
          </form>
        ) : (
          <form onSubmit={start} className="space-y-4">
            {passwordField}
            <Button type="submit" className={mainButton} disabled={busy || !password}>Set Up</Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

/** The own password and two-step login. */
export function AccountPage() {
  const { user } = useAuth()
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Account</h2>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          {user?.username}, {user && ROLE_NAMES[user.role]}, {user?.email}
        </p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <PasswordCard />
        <TwoStepCard />
      </div>
    </div>
  )
}
