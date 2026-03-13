import type { Match, GameWinner } from '../types/match'

export function computeMatchGames(match: Pick<Match, 'game1Winner' | 'game2Winner' | 'game3Winner'>): {
  player1Games: number
  player2Games: number
  matchWinner: GameWinner | null
  isComplete: boolean
} {
  const games = [match.game1Winner, match.game2Winner, match.game3Winner]
  let p1 = 0
  let p2 = 0

  for (const g of games) {
    if (g === 'player1') p1++
    else if (g === 'player2') p2++
  }

  const isComplete = p1 >= 2 || p2 >= 2 || (games[2] !== null && games[2] !== undefined)
  let matchWinner: GameWinner | null = null
  if (p1 >= 2) matchWinner = 'player1'
  else if (p2 >= 2) matchWinner = 'player2'
  else if (isComplete) matchWinner = 'draw'

  return { player1Games: p1, player2Games: p2, matchWinner, isComplete }
}

export function canRecordGame(
  match: Match,
  gameNum: 1 | 2 | 3
): boolean {
  if (match.status === 'completed') return false
  if (gameNum === 1) return match.game1Winner === null
  if (gameNum === 2) return match.game1Winner !== null && match.game2Winner === null
  if (gameNum === 3) {
    const { player1Games, player2Games } = computeMatchGames(match)
    return match.game2Winner !== null && match.game3Winner === null && player1Games < 2 && player2Games < 2
  }
  return false
}

export function needsGame3(match: Match): boolean {
  if (match.game1Winner === null || match.game2Winner === null) return false
  const { player1Games, player2Games } = computeMatchGames(match)
  return player1Games < 2 && player2Games < 2
}
