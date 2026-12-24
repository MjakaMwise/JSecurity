import { useState } from 'react'
import { Edit2, Plus, ShieldOff, UserCheck, UserX } from 'lucide-react'
import { ROLE_NAMES, users, useUserStep } from '@/api/users'
import type { User, UserStep, UserValues } from '@/api/users'
import { AdminList } from '@/components/admin/AdminList'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { UserForm } from '@/components/admin/forms/UserForm'
import { Modal } from '@/components/admin/Modal'
import { RowButton } from '@/components/admin/RowButton'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { mainButton } from '@/components/admin/styles'
import { useListState } from '@/components/admin/useListState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { errorText } from '@/lib/server'
import { notificationAPI } from '@/utils/notifications'

const PAGE_SIZE = 10

const STEPS: Record<UserStep, { title: string; label: string; text: (name: string) => string; done: string }> = {
  deactivate: {
    title: 'Deactivate this user?',
    label: 'Deactivate',
    text: (name) => `${name} is signed out at once and cannot sign in any more. You can activate the account again later.`,
    done: 'The user was deactivated.',
  },
  activate: {
    title: 'Activate this user?',
    label: 'Activate',
    text: (name) => `${name} can sign in again with the old password and the old role.`,
    done: 'The user was activated.',
  },
  'mfa/reset': {
    title: 'Reset two-step login?',
    label: 'Reset',
    text: (name) => `${name} is signed out and then needs only the password. Do this when the phone with the codes is lost.`,
    done: 'Two-step login was switched off for this user.',
  },
}

export function UserManagementPage() {
  const { user: me, setUser } = useAuth()
  const state = useListState({ role: '', is_active: '' })
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [asking, setAsking] = useState<{ user: User; step: UserStep } | null>(null)

  const query = users.useList(state.page, PAGE_SIZE, { search: state.search, ...state.filters })
  const save = users.useSave()
  const userStep = useUserStep()
  const item = editing === 'new' ? null : editing

  const handleSave = async (values: UserValues) => {
    const saved = (await save.mutateAsync({ item, values })) as User
    if (saved.id === me?.id) setUser(saved)
    setEditing(null)
    notificationAPI.success(item ? 'The user was updated.' : 'The user was added.')
  }

  const handleStep = async () => {
    try {
      await userStep.mutateAsync({ id: asking.user.id, step: asking.step })
      notificationAPI.success(STEPS[asking.step].done)
    } catch (error) {
      notificationAPI.error('This was not saved.', errorText(error))
    }
    setAsking(null)
  }

  return (
    <>
      <AdminList
        title="User Management"
        description="Who may sign in here, and with which role"
        noun="users"
        searchLabel="Search username or email"
        state={state}
        query={query}
        pageSize={PAGE_SIZE}
        action={
          <Button className={`${mainButton} w-full sm:w-auto`} onClick={() => setEditing('new')}>
            <Plus /> New user
          </Button>
        }
        filters={
          <>
            <FilterSelect
              label="Role"
              all="All roles"
              value={state.filters.role}
              options={Object.entries(ROLE_NAMES).map(([value, label]) => ({ value, label }))}
              onChange={(value) => state.setFilter('role', value)}
            />
            <FilterSelect
              label="Status"
              all="Active and inactive"
              value={state.filters.is_active}
              options={[{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }]}
              onChange={(value) => state.setFilter('is_active', value)}
            />
          </>
        }
        columns={[
          { title: 'Username', cell: (user) => (user.id === me?.id ? `${user.username} (you)` : user.username) },
          { title: 'Email', cell: (user) => user.email },
          { title: 'Role', cell: (user) => <Badge variant="outline" className="whitespace-nowrap">{ROLE_NAMES[user.role]}</Badge> },
          { title: 'Two-step login', cell: (user) => <StatusBadge on={user.mfa_enabled} yes="On" no="Off" /> },
          { title: 'Status', cell: (user) => <StatusBadge on={user.is_active} yes="Active" no="Inactive" /> },
        ]}
        actions={(user) => (
          <>
            <RowButton icon={Edit2} label={`Edit ${user.username}`} onClick={() => setEditing(user)} />
            {user.id !== me?.id && (
              <>
                {user.mfa_enabled && (
                  <RowButton
                    icon={ShieldOff}
                    label={`Reset two-step login of ${user.username}`}
                    onClick={() => setAsking({ user, step: 'mfa/reset' })}
                  />
                )}
                {user.is_active ? (
                  <RowButton icon={UserX} danger label={`Deactivate ${user.username}`} onClick={() => setAsking({ user, step: 'deactivate' })} />
                ) : (
                  <RowButton icon={UserCheck} label={`Activate ${user.username}`} onClick={() => setAsking({ user, step: 'activate' })} />
                )}
              </>
            )}
          </>
        )}
      />

      <Modal
        isOpen={editing !== null}
        onOpenChange={(open) => !open && !save.isPending && setEditing(null)}
        title={item ? 'Edit user' : 'New user'}
        size="xl"
      >
        <UserForm item={item} onSave={handleSave} onCancel={() => setEditing(null)} />
      </Modal>

      <ConfirmDialog
        isOpen={asking !== null}
        title={asking ? STEPS[asking.step].title : ''}
        text={asking ? STEPS[asking.step].text(asking.user.username) : ''}
        confirmLabel={asking ? STEPS[asking.step].label : ''}
        isPending={userStep.isPending}
        onConfirm={handleStep}
        onClose={() => setAsking(null)}
      />
    </>
  )
}
