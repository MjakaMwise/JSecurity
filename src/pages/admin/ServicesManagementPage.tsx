import { services } from '@/api/services'
import { ContentPage } from '@/components/admin/ContentPage'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { ServiceForm } from '@/components/admin/forms/ServiceForm'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useListState } from '@/components/admin/useListState'
import { Badge } from '@/components/ui/badge'
import { SERVICE_CATEGORIES } from '@/content/categories'

export function ServicesManagementPage() {
  const state = useListState({ category: '' })

  return (
    <ContentPage
      resource={services}
      form={ServiceForm}
      title="Services Management"
      description="The services on the home page"
      notice="As soon as one service here is active, the home page shows the active services of this list instead of the nine that are built into the website."
      noun={['service', 'services']}
      nameOf={(service) => service.name}
      searchLabel="Search services"
      state={state}
      filterValues={state.filters}
      filters={
        <FilterSelect
          label="Category"
          all="All categories"
          value={state.filters.category}
          options={SERVICE_CATEGORIES.map((value) => ({ value, label: value }))}
          onChange={(value) => state.setFilter('category', value)}
        />
      }
      columns={[
        { title: 'Name', cell: (service) => service.name },
        { title: 'Category', cell: (service) => <Badge variant="outline">{service.category}</Badge> },
        { title: 'Description', cell: (service) => <span className="line-clamp-2">{service.description}</span>, className: 'max-w-sm' },
        { title: 'Status', cell: (service) => <StatusBadge on={service.is_active} yes="Active" no="Inactive" /> },
      ]}
    />
  )
}
