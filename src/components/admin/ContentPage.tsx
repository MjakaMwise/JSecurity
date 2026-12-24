import { useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { Edit2, Plus, Trash2 } from 'lucide-react'
import type { createResource, Filters } from '@/api/resource'
import { Button } from '@/components/ui/button'
import { errorText } from '@/lib/server'
import { notificationAPI } from '@/utils/notifications'
import { AdminList } from './AdminList'
import type { Column } from './AdminList'
import { ConfirmDialog } from './ConfirmDialog'
import type { EntryFormProps } from './forms/entryForm'
import { Modal } from './Modal'
import { RowButton } from './RowButton'
import { mainButton } from './styles'
import type { useListState } from './useListState'

const PAGE_SIZE = 10

interface ContentPageProps<Item extends { id: number }, Values extends object> {
  resource: ReturnType<typeof createResource<Item, Values>>
  form: ComponentType<EntryFormProps<Item, Values>>
  title: string
  description: string
  notice?: ReactNode
  /** One entry and several of them, for example "post" and "posts". */
  noun: [string, string]
  nameOf: (item: Item) => string
  searchLabel: string
  state: ReturnType<typeof useListState>
  filterValues?: Filters
  filters?: ReactNode
  columns: Column<Item>[]
  canChange?: (item: Item) => boolean
}

/** A list with "new", "edit" and "delete", the same for posts, reviews, team and services. */
export function ContentPage<Item extends { id: number }, Values extends object>({
  resource,
  form: EntryForm,
  title,
  description,
  notice,
  noun: [one, many],
  nameOf,
  searchLabel,
  state,
  filterValues = {},
  filters,
  columns,
  canChange = () => true,
}: ContentPageProps<Item, Values>) {
  const [editing, setEditing] = useState<Item | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Item | null>(null)

  const query = resource.useList(state.page, PAGE_SIZE, { search: state.search, ...filterValues })
  const save = resource.useSave()
  const remove = resource.useRemove()
  const item = editing === 'new' ? null : editing

  const handleSave = async (values: Values) => {
    await save.mutateAsync({ item, values })
    setEditing(null)
    notificationAPI.success(item ? `The ${one} was updated.` : `The ${one} was added.`)
  }

  const handleDelete = async () => {
    try {
      await remove.mutateAsync(deleting.id)
      notificationAPI.success(`The ${one} was deleted.`)
    } catch (error) {
      notificationAPI.error(`The ${one} was not deleted.`, errorText(error))
    }
    setDeleting(null)
  }

  return (
    <>
      <AdminList
        title={title}
        description={description}
        notice={notice}
        noun={many}
        searchLabel={searchLabel}
        filters={filters}
        state={state}
        query={query}
        pageSize={PAGE_SIZE}
        columns={columns}
        action={
          <Button className={`${mainButton} w-full sm:w-auto`} onClick={() => setEditing('new')}>
            <Plus /> New {one}
          </Button>
        }
        actions={(row) =>
          canChange(row) && (
            <>
              <RowButton icon={Edit2} label={`Edit ${nameOf(row)}`} onClick={() => setEditing(row)} />
              <RowButton icon={Trash2} label={`Delete ${nameOf(row)}`} danger onClick={() => setDeleting(row)} />
            </>
          )
        }
      />

      <Modal
        isOpen={editing !== null}
        onOpenChange={(open) => !open && !save.isPending && setEditing(null)}
        title={item ? `Edit ${one}` : `New ${one}`}
        size="xl"
      >
        <EntryForm item={item} onSave={handleSave} onCancel={() => setEditing(null)} />
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        title={`Delete this ${one}?`}
        text={deleting ? `"${nameOf(deleting)}" will be gone for good.` : ''}
        confirmLabel="Delete"
        isPending={remove.isPending}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
