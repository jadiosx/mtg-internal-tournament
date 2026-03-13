import { useParams } from 'react-router-dom'
import { useMatch } from '../hooks/useMatch'
import { useTournament } from '../hooks/useTournament'
import { useAdmin } from '../context/AdminContext'
import GameResultInput from '../components/match/GameResultInput'
import MatchStatusBadge from '../components/match/MatchStatusBadge'
import Spinner from '../components/ui/Spinner'

const FALLBACK_COLORS = ['from-indigo-900', 'from-blue-900', 'from-red-900', 'from-emerald-900', 'from-amber-900']

export default function MatchDetailPage() {
  const { tid, mid } = useParams<{ tid: string; mid: string }>()
  const { match, loading: matchLoading } = useMatch(tid!, mid!)
  const { players, loading: tournamentLoading } = useTournament(tid!)
  const { isAdmin } = useAdmin()

  if (matchLoading || tournamentLoading) return <Spinner className="h-64" />
  if (!match) return <div className="text-center py-16 font-cinzel text-gray-500">Match not found.</div>

  const playerMap = new Map(players.map(p => [p.id, p]))
  const p1 = playerMap.get(match.player1Id)
  const p2 = playerMap.get(match.player2Id)
  const isBye = match.isBye

  const p1Name = p1?.alias ?? p1?.name ?? 'Player 1'
  const p2Name = isBye ? 'BYE' : (p2?.alias ?? p2?.name ?? 'Player 2')

  function Portrait({ player, seed }: { player: typeof p1; seed: number }) {
    const grad = FALLBACK_COLORS[seed % FALLBACK_COLORS.length]
    return (
      <div className={`w-full aspect-[3/4] rounded-xl overflow-hidden border border-mtg-border relative`}>
        {player?.portraitUrl ? (
          <img src={player.portraitUrl} className="w-full h-full object-cover object-top" alt={player.name} />
        ) : (
          <div className={`w-full h-full bg-gradient-to-b ${grad} to-black`} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <p className="font-cinzel font-bold text-white text-xl leading-tight">
            {player?.alias ?? player?.name ?? (isBye && !player ? 'BYE' : '?')}
          </p>
          {player?.alias && <p className="text-gray-400 text-sm">{player.name}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <h2 className="font-cinzel font-bold text-xl text-white">
          Round {match.roundNumber} · Match
        </h2>
        <MatchStatusBadge status={match.status} />
        {isAdmin && (
          <span className="ml-auto text-xs font-cinzel text-gold border border-gold/30 bg-gold/5 px-2 py-1 rounded">
            Admin Mode
          </span>
        )}
      </div>

      {/* Face-off */}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center mb-8">
        <Portrait player={p1} seed={p1?.seed ?? 0} />

        <div className="text-center px-4">
          {match.status !== 'pending' ? (
            <div className="space-y-1">
              <p className="font-cinzel font-bold text-gold text-5xl">{match.player1Games}</p>
              <p className="font-cinzel text-gray-600 text-lg">–</p>
              <p className="font-cinzel font-bold text-gold text-5xl">{match.player2Games}</p>
            </div>
          ) : (
            <div className="font-cinzel font-bold text-gray-600 text-2xl">VS</div>
          )}
          {match.matchWinner && (
            <p className="text-gold font-cinzel text-xs uppercase tracking-widest mt-4">
              {match.matchWinner === 'player1' ? p1Name : p2Name} wins
            </p>
          )}
        </div>

        {isBye ? (
          <div className="w-full aspect-[3/4] rounded-xl border border-mtg-border bg-mtg-card flex items-center justify-center">
            <span className="font-cinzel text-gray-600 text-xl">BYE</span>
          </div>
        ) : (
          <Portrait player={p2} seed={p2?.seed ?? 1} />
        )}
      </div>

      {/* BO3 game entry */}
      {!isBye && (
        <div className="card-surface p-6">
          <p className="section-title mb-4">Best of 3 — Games</p>
          <GameResultInput
            match={match}
            player1Name={p1Name}
            player2Name={p2Name}
            tournamentId={tid!}
            isAdmin={isAdmin}
          />
          {!isAdmin && match.status !== 'completed' && (
            <p className="mt-4 text-gray-600 text-xs font-cinzel text-center">
              Enable Admin mode (top right) to record results.
            </p>
          )}
        </div>
      )}

      {isBye && (
        <div className="card-surface p-6 text-center">
          <p className="font-cinzel text-gray-500">This is a bye round — {p1Name} advances automatically.</p>
        </div>
      )}
    </div>
  )
}
