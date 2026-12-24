import { team } from '@/api/team'
import { ContentPage } from '@/components/admin/ContentPage'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { TeamForm } from '@/components/admin/forms/TeamForm'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useListState } from '@/components/admin/useListState'
import { DEPARTMENTS } from '@/content/categories'

export function TeamManagementPage() {
  const state = useListState({ department: '' })

  return (
    <ContentPage
      resource={team}
      form={TeamForm}
      title="Team Management"
      description="People of the company. You choose who is shown on the website"
      noun={['person', 'people']}
      nameOf={(member) => member.name}
      searchLabel="Search name or job"
      state={state}
      filterValues={state.filters}
      filters={
        <FilterSelect
          label="Department"
          all="All departments"
          value={state.filters.department}
          options={DEPARTMENTS.map((value) => ({ value, label: value }))}
          onChange={(value) => state.setFilter('department', value)}
        />
      }
      columns={[
        { title: 'Name', cell: (member) => member.name },
        { title: 'Job', cell: (member) => member.position },
        { title: 'Department', cell: (member) => member.department },
        { title: 'Email', cell: (member) => member.email ?? '-' },
        { title: 'Phone', cell: (member) => member.phone ?? '-', className: 'whitespace-nowrap' },
        { title: 'Website', cell: (member) => <StatusBadge on={member.published} yes="Shown" no="Hidden" /> },
      ]}
    />
  )
}
