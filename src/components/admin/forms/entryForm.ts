import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { errorText, ServerError } from '@/lib/server'
import { notificationAPI } from '@/utils/notifications'

export interface EntryFormProps<Item, Values> {
  /** The entry to change, or null for a new one. */
  item: Item | null
  onSave: (values: Values) => Promise<void>
  onCancel: () => void
}

/** Saves a form. When the server refuses something, the text stays and the message appears at its field. */
export const saveForm = async <V extends FieldValues>(form: UseFormReturn<V>, save: () => Promise<void>) => {
  try {
    await save()
  } catch (error) {
    if (error instanceof ServerError) {
      for (const [name, message] of Object.entries(error.fields)) {
        if (name in form.getValues()) form.setError(name as Path<V>, { message })
      }
    }
    notificationAPI.error('This was not saved.', errorText(error))
  }
}

/** "a, b" or one per line becomes a list without empty or repeated entries. */
export const toList = (text: string, separator: string | RegExp): string[] => [
  ...new Set(text.split(separator).map((part) => part.trim()).filter(Boolean)),
]
