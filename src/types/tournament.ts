export type TournamentStatus = 'draft' | 'active' | 'completed'
export type MtgFormat =
  | 'standard'
  | 'pioneer'
  | 'modern'
  | 'legacy'
  | 'pauper'
  | 'commander'
  | 'limited'
export type MatchFormat = 'bo3'

export interface Tournament {
  id: string
  name: string
  format: MtgFormat
  matchFormat: MatchFormat
  rulesNotes: string | null
  winnerPlayerId: string | null
  winnerName: string | null
  winnerPortraitUrl: string | null
  status: TournamentStatus
  createdAt: Date
  completedAt: Date | null
  playerIds: string[]
  currentRound: number | null
  totalRounds: number | null
}
