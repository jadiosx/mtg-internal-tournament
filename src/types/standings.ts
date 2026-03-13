export interface StandingsEntry {
  playerId: string
  rank: number
  matchWins: number
  matchLosses: number
  matchDraws: number
  gamesWon: number
  gamesLost: number
  gameWinPct: number
  matchesPlayed: number
  matchesRemaining: number
}

export interface StandingsDoc {
  updatedAt: Date
  entries: StandingsEntry[]
}
