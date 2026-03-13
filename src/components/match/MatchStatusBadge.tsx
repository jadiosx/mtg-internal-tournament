import Badge from '../ui/Badge'
import type { MatchStatus } from '../../types/match'

export default function MatchStatusBadge({ status }: { status: MatchStatus }) {
  if (status === 'in_progress') return <Badge label="Live" variant="live" pulse />
  if (status === 'completed') return <Badge label="Final" variant="complete" />
  return <Badge label="Upcoming" variant="pending" />
}
