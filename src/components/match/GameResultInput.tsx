import type { GameWinner, Match } from '../../types/match'
import { canRecordGame, computeMatchGames } from '../../lib/matchLogic'
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { matchRef } from '../../firebase/firestore'
import { db } from '../../firebase/config'

interface Props {
  match: Match
  player1Name: string
  player2Name: string
  tournamentId: string
  isAdmin: boolean
}

type GameNum = 1 | 2 | 3

export default function GameResultInput({ match, player1Name, player2Name, tournamentId, isAdmin }: Props) {
  const games: GameNum[] = [1, 2, 3]

  async function setGame(gameNum: GameNum, winner: GameWinner) {
    if (!isAdmin) return
    const field = `game${gameNum}Winner` as const
    const update: Record<string, unknown> = { [field]: winner, status: 'in_progress' }

    // Compute new totals
    const newMatch = { ...match, [field]: winner }
    const { player1Games, player2Games, matchWinner, isComplete } = computeMatchGames(newMatch)
    update.player1Games = player1Games
    update.player2Games = player2Games
    update.matchWinner = matchWinner ?? null

    if (isComplete) {
      update.status = 'completed'
      update.completedAt = serverTimestamp()
    }
    if (match.status === 'pending') {
      update.startedAt = serverTimestamp()
    }

    const rawRef = doc(db, 'tournaments', tournamentId, 'matches', match.id)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await updateDoc(rawRef, update as any)
  }

  async function clearGame(gameNum: GameNum) {
    if (!isAdmin) return
    const field = `game${gameNum}Winner` as const
    const update: Record<string, unknown> = {
      [field]: null,
      status: 'in_progress',
      matchWinner: null,
      completedAt: null,
    }
    // Also clear later games
    if (gameNum <= 2) { update.game2Winner = null; update.player2Games = 0 }
    if (gameNum <= 3) { update.game3Winner = null }
    const newMatch = { ...match, ...update }
    const { player1Games, player2Games } = computeMatchGames(newMatch as Match)
    update.player1Games = player1Games
    update.player2Games = player2Games
    const rawRef = doc(db, 'tournaments', tournamentId, 'matches', match.id)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await updateDoc(rawRef, update as any)
  }

  const gameWinners = [match.game1Winner, match.game2Winner, match.game3Winner]

  return (
    <div className="space-y-4">
      {games.map(g => {
        const winner = gameWinners[g - 1]
        const canRecord = canRecordGame(match, g)
        const isActive = canRecord || winner !== null

        return (
          <div key={g} className={`card-surface p-4 ${!isActive ? 'opacity-40' : ''}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="font-cinzel text-xs text-gray-400 uppercase tracking-widest">
                Game {g}
              </span>
              {winner && isAdmin && (
                <button onClick={() => clearGame(g)} className="text-xs text-red-400 hover:text-red-300 font-cinzel uppercase tracking-wider">
                  Clear
                </button>
              )}
            </div>

            {winner ? (
              <div className="flex items-center gap-2">
                <span className="font-cinzel font-bold text-gold text-sm">
                  {winner === 'player1' ? player1Name : winner === 'player2' ? player2Name : 'Draw'}
                </span>
                <span className="text-gray-500 text-xs">wins game {g}</span>
              </div>
            ) : isAdmin && canRecord ? (
              <div className="flex gap-2">
                <button
                  onClick={() => setGame(g, 'player1')}
                  className="flex-1 text-xs font-cinzel uppercase tracking-wider py-2 rounded bg-mtg-surface border border-mtg-border hover:border-gold hover:text-gold transition-all"
                >
                  {player1Name}
                </button>
                <button
                  onClick={() => setGame(g, 'draw')}
                  className="px-3 text-xs font-cinzel uppercase tracking-wider py-2 rounded bg-mtg-surface border border-mtg-border hover:border-gray-400 transition-all text-gray-400"
                >
                  Draw
                </button>
                <button
                  onClick={() => setGame(g, 'player2')}
                  className="flex-1 text-xs font-cinzel uppercase tracking-wider py-2 rounded bg-mtg-surface border border-mtg-border hover:border-gold hover:text-gold transition-all"
                >
                  {player2Name}
                </button>
              </div>
            ) : (
              <div className="text-gray-600 text-xs font-cinzel">—</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
