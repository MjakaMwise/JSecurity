import { blogPosts } from '@/api/blog'
import { ContentPage } from '@/components/admin/ContentPage'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { BlogForm } from '@/components/admin/forms/BlogForm'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useListState } from '@/components/admin/useListState'
import { Badge } from '@/components/ui/badge'
import { BLOG_CATEGORIES } from '@/content/categories'
import { useAuth } from '@/hooks/useAuth'
import { formatDay } from '@/lib/dates'

export function BlogManagementPage() {
  const state = useListState({ category: '' })
  const { user, hasRole } = useAuth()

  return (
    <ContentPage
      resource={blogPosts}
      form={BlogForm}
      title="Blog Management"
      description="Posts you publish here are on the website above the articles that are built into it"
      noun={['post', 'posts']}
      nameOf={(post) => post.title}
      searchLabel="Search title or author"
      state={state}
      filterValues={state.filters}
      filters={
        <FilterSelect
          label="Category"
          all="All categories"
          value={state.filters.category}
          options={BLOG_CATEGORIES.map((value) => ({ value, label: value }))}
          onChange={(value) => state.setFilter('category', value)}
        />
      }
      canChange={(post) => hasRole('admin') || (post.created_by_id === user?.id && !post.published)}
      columns={[
        { title: 'Title', cell: (post) => post.title, className: 'font-medium max-w-xs' },
        { title: 'Category', cell: (post) => <Badge variant="outline">{post.category}</Badge> },
        { title: 'Author', cell: (post) => post.author },
        { title: 'Status', cell: (post) => <StatusBadge on={post.published} yes="Published" no="Draft" /> },
        { title: 'Created', cell: (post) => formatDay(post.created_at), className: 'whitespace-nowrap' },
      ]}
    />
  )
}
