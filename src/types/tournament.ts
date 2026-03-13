export type TournamentStatus = 'draft' | 'active' | 'completed'

export interface Tournament {
  id: string
  name: string
  format: 'pioneer'
  matchFormat: 'bo3'
  status: TournamentStatus
  createdAt: Date
  completedAt: Date | null
  playerIds: string[]
  currentRound: number | null
  totalRounds: number | null
}
