import { Link } from 'react-router-dom'
import type { Match } from '../../types/match'
import type { Player } from '../../types/player'
import MatchStatusBadge from './MatchStatusBadge'
import { BYE_ID } from '../../lib/roundRobin'

interface Props {
  match: Match
  players: Map<string, Player>
  tournamentId: string
}

const FALLBACK_COLORS = ['from-indigo-900', 'from-blue-900', 'from-red-900', 'from-emerald-900', 'from-amber-900']

function MiniPortrait({ player, seed }: { player: Player | undefined; seed: number }) {
  const grad = FALLBACK_COLORS[seed % FALLBACK_COLORS.length]
  if (!player) return <div className={`w-10 h-12 rounded bg-gradient-to-b ${grad} border border-mtg-border`} />
  return player.portraitUrl ? (
    <img src={player.portraitUrl} className="w-10 h-12 object-cover object-top rounded border border-mtg-border" alt={player.name} />
  ) : (
    <div className={`w-10 h-12 rounded bg-gradient-to-b ${grad} to-black border border-mtg-border flex items-end`}>
      <span className="text-white text-[8px] font-cinzel truncate p-0.5">{player.name[0]}</span>
    </div>
  )
}

export default function MatchCard({ match, players, tournamentId }: Props) {
  const p1 = players.get(match.player1Id)
  const p2 = players.get(match.player2Id)
  const isBye = match.isBye

  return (
    <Link to={`/tournaments/${tournamentId}/matches/${match.id}`}>
      <div className={`card-surface p-3 hover:border-gold/50 transition-all duration-200 ${
        match.status === 'in_progress' ? 'border-green-700/60' : ''
      }`}>
        <div className="flex items-center gap-2 mb-2">
          <MatchStatusBadge status={match.status} />
        </div>
        <div className="flex items-center gap-2">
          <MiniPortrait player={p1} seed={p1?.seed ?? 0} />
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-cinzel font-bold truncate">{p1?.alias ?? p1?.name ?? '?'}</p>
            {match.status !== 'pending' && (
              <p className="text-gold text-lg font-bold font-cinzel leading-none">{match.player1Games}</p>
            )}
          </div>
          <div className="text-gray-600 font-cinzel text-xs font-bold">VS</div>
          <div className="flex-1 min-w-0 text-right">
            <p className="text-white text-xs font-cinzel font-bold truncate">{isBye ? 'BYE' : (p2?.alias ?? p2?.name ?? '?')}</p>
            {match.status !== 'pending' && !isBye && (
              <p className="text-gold text-lg font-bold font-cinzel leading-none">{match.player2Games}</p>
            )}
          </div>
          {!isBye && <MiniPortrait player={p2} seed={p2?.seed ?? 1} />}
        </div>
        {match.matchWinner && (
          <div className="mt-2 pt-2 border-t border-mtg-border">
            <p className="text-center text-gold text-[10px] font-cinzel uppercase tracking-widest">
              {match.matchWinner === 'player1' ? (p1?.alias ?? p1?.name) : (p2?.alias ?? p2?.name)} wins
            </p>
          </div>
        )}
      </div>
    </Link>
  )
}
