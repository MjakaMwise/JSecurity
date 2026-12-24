import { Star } from 'lucide-react'
import { reviews } from '@/api/reviews'
import { ContentPage } from '@/components/admin/ContentPage'
import { FilterSelect } from '@/components/admin/FilterSelect'
import { ReviewForm } from '@/components/admin/forms/ReviewForm'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { useListState } from '@/components/admin/useListState'
import { useAuth } from '@/hooks/useAuth'

const Stars = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5" role="img" aria-label={`${rating} of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} />
    ))}
  </div>
)

export function ReviewsManagementPage() {
  const state = useListState({ min_rating: '' })
  const { user, hasRole } = useAuth()

  return (
    <ContentPage
      resource={reviews}
      form={ReviewForm}
      title="Reviews Management"
      description="Only verified reviews are on the website"
      noun={['review', 'reviews']}
      nameOf={(review) => review.name}
      searchLabel="Search name or text"
      state={state}
      filterValues={state.filters}
      filters={
        <FilterSelect
          label="Rating"
          all="All ratings"
          value={state.filters.min_rating}
          options={[5, 4, 3, 2].map((stars) => ({ value: String(stars), label: stars === 5 ? '5 stars' : `${stars} stars & up` }))}
          onChange={(value) => state.setFilter('min_rating', value)}
        />
      }
      canChange={(review) => hasRole('admin') || (review.created_by_id === user?.id && !review.verified)}
      columns={[
        {
          title: 'Client',
          cell: (review) => (
            <>
              {review.name}
              <div className="text-xs font-normal text-muted-foreground">{review.role}</div>
            </>
          ),
        },
        { title: 'Rating', cell: (review) => <Stars rating={review.rating} /> },
        { title: 'Service', cell: (review) => review.service },
        { title: 'Review', cell: (review) => <span className="line-clamp-3">{review.quote}</span>, className: 'max-w-sm' },
        { title: 'Status', cell: (review) => <StatusBadge on={review.verified} yes="Verified" no="Not verified" /> },
      ]}
    />
  )
}
