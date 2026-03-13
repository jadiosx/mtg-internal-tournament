export type GameWinner = 'player1' | 'player2' | 'draw'
export type MatchStatus = 'pending' | 'in_progress' | 'completed'

export interface Match {
  id: string
  roundNumber: number
  player1Id: string
  player2Id: string
  status: MatchStatus
  game1Winner: GameWinner | null
  game2Winner: GameWinner | null
  game3Winner: GameWinner | null
  player1Games: number
  player2Games: number
  matchWinner: GameWinner | null
  isBye: boolean
  startedAt: Date | null
  completedAt: Date | null
}
