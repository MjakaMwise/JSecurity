import { useState } from 'react'
import { Check, RotateCcw, Trash2 } from 'lucide-react'
import { useDeleteMessage, useMarkMessage, useMessages } from '@/api/messages'
import type { ContactMessage } from '@/api/messages'
import { AdminList } from '@/components/admin/AdminList'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { RowButton } from '@/components/admin/RowButton'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useListState } from '@/components/admin/useListState'
import { formatTime } from '@/lib/dates'
import { errorText } from '@/lib/server'
import { notificationAPI } from '@/utils/notifications'

const PAGE_SIZE = 10

/** Visitors can write anything. A word without an end must not push the message off the screen. */
const ANY_TEXT = '[overflow-wrap:anywhere]'

export function MessagesPage() {
  const state = useListState({ handled: '' })
  const [deleting, setDeleting] = useState<ContactMessage | null>(null)
  const query = useMessages(state.page, PAGE_SIZE, { search: state.search, ...state.filters })
  const mark = useMarkMessage()
  const remove = useDeleteMessage()

  const handleMark = (message: ContactMessage) =>
    mark.mutate(
      { id: message.id, handled: !message.handled },
      { onError: (error) => notificationAPI.error('This was not saved.', errorText(error)) },
    )

  const handleDelete = async () => {
    try {
      await remove.mutateAsync(deleting.id)
      notificationAPI.success('The message was deleted.')
    } catch (error) {
      notificationAPI.error('The message was not deleted.', errorText(error))
    }
    setDeleting(null)
  }

  return (
    <>
      <AdminList
        title="Messages"
        description="What visitors wrote in the contact form of the website"
        noun="messages"
        searchLabel="Search messages"
        state={state}
        query={query}
        pageSize={PAGE_SIZE}
        filters={
          <FilterSelect
            label="Status"
            all="All messages"
            value={state.filters.handled}
            options={[{ value: 'false', label: 'New' }, { value: 'true', label: 'Done' }]}
            onChange={(value) => state.setFilter('handled', value)}
          />
        }
        columns={[
          {
            title: 'From',
            className: `align-top min-w-32 ${ANY_TEXT}`,
            cell: (message) => (
              <>
                <span className="font-medium">{message.name}</span>
                {message.company && <div className="text-xs text-muted-foreground">{message.company}</div>}
              </>
            ),
          },
          {
            title: 'Contact',
            className: `align-top min-w-40 ${ANY_TEXT}`,
            cell: (message) => (
              <div className="space-y-1">
                <a href={`mailto:${message.email}`} className="block underline underline-offset-4">{message.email}</a>
                {message.phone && (
                  <a href={`tel:${message.phone.replace(/[^+\d]/g, '')}`} className="block underline underline-offset-4">{message.phone}</a>
                )}
              </div>
            ),
          },
          {
            title: 'Message',
            className: `align-top max-w-md min-w-60 ${ANY_TEXT}`,
            cell: (message) => <p className="whitespace-pre-line">{message.message}</p>,
          },
          { title: 'Received', className: 'align-top whitespace-nowrap', cell: (message) => formatTime(message.created_at) },
          { title: 'Status', className: 'align-top', cell: (message) => <StatusBadge on={message.handled} yes="Done" no="New" /> },
        ]}
        actions={(message) => (
          <>
            <RowButton
              icon={message.handled ? RotateCcw : Check}
              label={message.handled ? `Mark the message from ${message.name} as new` : `Mark the message from ${message.name} as done`}
              disabled={mark.isPending}
              onClick={() => handleMark(message)}
            />
            <RowButton icon={Trash2} label={`Delete the message from ${message.name}`} danger onClick={() => setDeleting(message)} />
          </>
        )}
      />
      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete this message?"
        text={deleting ? `The message from ${deleting.name} will be gone for good.` : ''}
        confirmLabel="Delete"
        isPending={remove.isPending}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
