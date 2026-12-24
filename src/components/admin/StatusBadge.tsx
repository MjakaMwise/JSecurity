import { Badge } from '@/components/ui/badge'

/** Green for what is on, only a frame for what is off. */
export function StatusBadge({ on, yes, no }: { on: boolean; yes: string; no: string }) {
  return on ? (
    <Badge className="bg-green-700 hover:bg-green-700 text-white whitespace-nowrap">{yes}</Badge>
  ) : (
    <Badge variant="outline" className="whitespace-nowrap">{no}</Badge>
  )
}
