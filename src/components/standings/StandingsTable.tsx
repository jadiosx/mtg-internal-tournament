import { Link } from 'react-router-dom'
import type { StandingsEntry } from '../../types/standings'
import type { Player } from '../../types/player'
import { formatRecord, formatPct, ordinal } from '../../lib/utils'

interface Props {
  entries: StandingsEntry[]
  players: Map<string, Player>
  tournamentId: string
  compact?: boolean
}

export default function StandingsTable({ entries, players, tournamentId, compact }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-mtg-border">
            <th className="section-title py-3 pr-4 text-left w-8">#</th>
            <th className="section-title py-3 pr-4 text-left">Player</th>
            <th className="section-title py-3 pr-4 text-center">W-L</th>
            {!compact && <th className="section-title py-3 pr-4 text-center">Draws</th>}
            <th className="section-title py-3 pr-4 text-center">GW%</th>
            {!compact && <th className="section-title py-3 text-center">Played</th>}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, i) => {
            const player = players.get(entry.playerId)
            const isTop3 = i < 3

            return (
              <tr
                key={entry.playerId}
                className={`border-b border-mtg-border/50 transition-colors hover:bg-mtg-card ${
                  isTop3 ? 'bg-gold/5' : ''
                }`}
              >
                <td className="py-3 pr-4">
                  <span className={`font-cinzel font-bold text-sm ${isTop3 ? 'text-gold' : 'text-gray-500'}`}>
                    {ordinal(entry.rank)}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <Link to={`/tournaments/${tournamentId}/players/${entry.playerId}`} className="flex items-center gap-3 group">
                    {player?.portraitUrl ? (
                      <img src={player.portraitUrl} className="w-8 h-10 object-cover object-top rounded border border-mtg-border" alt="" />
                    ) : (
                      <div className="w-8 h-10 rounded bg-mtg-card border border-mtg-border flex items-center justify-center text-xs text-gray-600">
                        {player?.name[0] ?? '?'}
                      </div>
                    )}
                    <div>
                      <p className="font-cinzel font-bold text-white group-hover:text-gold transition-colors text-sm">
                        {player?.alias ?? player?.name ?? 'Unknown'}
                      </p>
                      {player?.alias && (
                        <p className="text-gray-500 text-xs">{player.name}</p>
                      )}
                    </div>
                  </Link>
                </td>
                <td className="py-3 pr-4 text-center">
                  <span className="font-cinzel font-bold text-white">
                    {formatRecord(entry.matchWins, entry.matchLosses, 0)}
                  </span>
                </td>
                {!compact && (
                  <td className="py-3 pr-4 text-center text-gray-400 font-cinzel text-xs">
                    {entry.matchDraws}
                  </td>
                )}
                <td className="py-3 pr-4 text-center">
                  <span className={`font-cinzel text-sm ${entry.gameWinPct >= 0.6 ? 'text-gold' : 'text-gray-300'}`}>
                    {formatPct(entry.gameWinPct)}
                  </span>
                </td>
                {!compact && (
                  <td className="py-3 text-center text-gray-500 font-cinzel text-xs">
                    {entry.matchesPlayed}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
