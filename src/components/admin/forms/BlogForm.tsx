import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { BlogPost, BlogPostValues } from '@/api/blog'
import { Form } from '@/components/ui/form'
import { BLOG_CATEGORIES } from '@/content/categories'
import { useAuth } from '@/hooks/useAuth'
import { ChoiceField, FormButtons, SwitchField, TextField } from './fields'
import { saveForm, toList } from './entryForm'
import type { EntryFormProps } from './entryForm'

/** "CCTV: 5 Tips" becomes "cctv-5-tips". */
const toSlug = (title: string) =>
  title.normalize('NFKD').replace(/[\u0300-\u036f']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80).replace(/^-|-$/g, '')

const schema = z.object({
  title: z.string().trim().min(5, 'Please write at least 5 characters').max(255, 'Please use a shorter title'),
  slug: z
    .string()
    .trim()
    .min(3, 'Please write at least 3 characters')
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use only small letters, numbers and single hyphens, for example cctv-for-shops')
    .regex(/[a-z]/, 'Please use at least one letter'),
  category: z.string().min(1, 'Please choose a category'),
  author: z.string().trim().min(1, 'Please write who signs the article').max(100, 'Please use a shorter name'),
  excerpt: z.string().trim().min(10, 'Please write at least 10 characters').max(500, 'Please use 500 characters at most'),
  content: z.string().trim().min(50, 'Please write at least 50 characters').max(50_000, 'This text is too long'),
  tags: z.string().refine((text) => toList(text, ',').length <= 20, 'Please use 20 tags at most'),
  published: z.boolean(),
})

type Fields = z.infer<typeof schema>

export function BlogForm({ item, onSave, onCancel }: EntryFormProps<BlogPost, BlogPostValues>) {
  const { hasRole } = useAuth()
  const form = useForm<Fields>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: item?.title ?? '',
      slug: item?.slug ?? '',
      category: item?.category ?? '',
      author: item?.author ?? 'JSecurity',
      excerpt: item?.excerpt ?? '',
      content: item?.content ?? '',
      tags: item?.tags.join(', ') ?? '',
      published: item?.published ?? false,
    },
  })

  const submit = (values: Fields) =>
    saveForm(form, () => onSave({ ...(values as Required<Fields>), tags: toList(values.tags, ',') }))

  // The address follows the title of a new post until somebody writes an own one.
  const suggestSlug = () => {
    if (!item && !form.getFieldState('slug').isDirty) form.setValue('slug', toSlug(form.getValues('title')))
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(submit)} onBlur={suggestSlug} className="space-y-6">
        <TextField form={form} name="title" label="Title" />
        <TextField
          form={form}
          name="slug"
          label="Address (slug)"
          placeholder="cctv-for-shops"
          description={
            item?.published
              ? 'The last part of the web address. If you change it, old links to this post stop working.'
              : 'The last part of the web address, after /blog/.'
          }
        />
        <div className="grid sm:grid-cols-2 gap-6 sm:gap-4">
          <ChoiceField form={form} name="category" label="Category" options={BLOG_CATEGORIES} />
          <TextField form={form} name="author" label="Author" />
        </div>
        <TextField form={form} name="excerpt" label="Summary" rows={3} description="Shown in the list of articles. 500 characters at most." />
        <TextField
          form={form}
          name="content"
          label="Article"
          rows={10}
          description="An empty line starts a new paragraph. ## makes a heading, - a list, **bold** bold text and [text](https://...) a link."
        />
        <TextField form={form} name="tags" label="Tags" placeholder="cameras, shops" description="Separated by commas." />
        {hasRole('admin') ? (
          <SwitchField form={form} name="published" label="Published" description="Visitors of the website can read this post." />
        ) : (
          <p className="rounded-lg border p-4 text-sm text-muted-foreground">
            This is saved as a draft. An admin reads it and publishes it.
          </p>
        )}
        <FormButtons isSaving={form.formState.isSubmitting} label={item ? 'Save Post' : 'Add Post'} onCancel={onCancel} />
      </form>
    </Form>
  )
}
