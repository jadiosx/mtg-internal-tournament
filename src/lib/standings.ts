import type { Match } from '../types/match'
import type { StandingsEntry } from '../types/standings'

export function computeStandings(
  playerIds: string[],
  matches: Match[],
  totalMatches: number
): StandingsEntry[] {
  const map = new Map<string, StandingsEntry>()

  for (const pid of playerIds) {
    map.set(pid, {
      playerId: pid,
      rank: 0,
      matchWins: 0,
      matchLosses: 0,
      matchDraws: 0,
      gamesWon: 0,
      gamesLost: 0,
      gameWinPct: 0,
      matchesPlayed: 0,
      matchesRemaining: 0,
    })
  }

  for (const match of matches) {
    if (match.status !== 'completed' || match.isBye) {
      if (match.isBye && match.matchWinner) {
        const winnerId = match.matchWinner === 'player1' ? match.player1Id : match.player2Id
        const e = map.get(winnerId)
        if (e) { e.matchWins++; e.matchesPlayed++ }
      }
      continue
    }

    const e1 = map.get(match.player1Id)
    const e2 = map.get(match.player2Id)

    if (e1) {
      e1.gamesWon += match.player1Games
      e1.gamesLost += match.player2Games
      e1.matchesPlayed++
      if (match.matchWinner === 'player1') e1.matchWins++
      else if (match.matchWinner === 'player2') e1.matchLosses++
      else e1.matchDraws++
    }
    if (e2) {
      e2.gamesWon += match.player2Games
      e2.gamesLost += match.player1Games
      e2.matchesPlayed++
      if (match.matchWinner === 'player2') e2.matchWins++
      else if (match.matchWinner === 'player1') e2.matchLosses++
      else e2.matchDraws++
    }
  }

  const entries = Array.from(map.values()).map(e => {
    const totalGames = e.gamesWon + e.gamesLost
    return {
      ...e,
      gameWinPct: totalGames > 0 ? e.gamesWon / totalGames : 0,
      matchesRemaining: totalMatches - e.matchesPlayed,
    }
  })

  // Sort: match wins desc, then game win % desc
  entries.sort((a, b) => {
    if (b.matchWins !== a.matchWins) return b.matchWins - a.matchWins
    return b.gameWinPct - a.gameWinPct
  })

  entries.forEach((e, i) => { e.rank = i + 1 })

  return entries
}
