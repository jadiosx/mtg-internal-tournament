export type RoundStatus = 'pending' | 'active' | 'completed'

export interface Round {
  roundNumber: number
  status: RoundStatus
  matchIds: string[]
  startedAt: Date | null
  completedAt: Date | null
}
