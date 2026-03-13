import { Link } from 'react-router-dom'
import type { Player } from '../../types/player'
import type { StandingsEntry } from '../../types/standings'
import ColorIdentityBadge from './ColorIdentityBadge'
import { formatRecord, formatPct } from '../../lib/utils'

interface Props {
  player: Player
  tournamentId?: string
  standing?: StandingsEntry
  size?: 'sm' | 'md' | 'lg' | 'hero'
  highlight?: boolean
  className?: string
}

const FALLBACK_GRADIENT = [
  'from-indigo-900 to-purple-900',
  'from-blue-900 to-indigo-900',
  'from-red-900 to-rose-900',
  'from-emerald-900 to-teal-900',
  'from-amber-900 to-yellow-900',
]

export default function PlayerCard({ player, tournamentId, standing, size = 'md', highlight, className = '' }: Props) {
  const gradientIdx = player.seed % FALLBACK_GRADIENT.length
  const gradient = FALLBACK_GRADIENT[gradientIdx]

  const inner = (
    <div
      className={`relative overflow-hidden rounded-lg border transition-all duration-200 ${
        highlight ? 'border-gold shadow-lg shadow-gold/20 animate-pulse-gold' : 'border-mtg-border'
      } ${size === 'hero' ? 'h-96' : size === 'lg' ? 'h-64' : size === 'md' ? 'h-48' : 'h-28'} ${className}`}
    >
      {/* Portrait or gradient placeholder */}
      {player.portraitUrl ? (
        <img
          src={player.portraitUrl}
          alt={player.name}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-b ${gradient}`} />
      )}

      {/* Dark overlay gradient at bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

      {/* Top: rank badge */}
      {standing && (
        <div className="absolute top-2 left-2">
          <span className="font-cinzel font-bold text-gold text-xs bg-black/60 px-2 py-0.5 rounded">
            #{standing.rank}
          </span>
        </div>
      )}

      {/* Color identity */}
      {player.colorIdentity.length > 0 && (
        <div className="absolute top-2 right-2">
          <ColorIdentityBadge colors={player.colorIdentity} size={size === 'hero' ? 'md' : 'sm'} />
        </div>
      )}

      {/* Bottom: name plate */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p className={`font-cinzel font-bold text-white leading-tight truncate ${
          size === 'hero' ? 'text-2xl' : size === 'lg' ? 'text-lg' : size === 'md' ? 'text-base' : 'text-xs'
        }`}>
          {player.alias ?? player.name}
        </p>
        {size !== 'sm' && standing && (
          <div className="flex items-center gap-3 mt-1">
            <span className="text-gold text-xs font-inter">
              {formatRecord(standing.matchWins, standing.matchLosses, standing.matchDraws)}
            </span>
            <span className="text-gray-400 text-xs">
              {formatPct(standing.gameWinPct)} GW%
            </span>
          </div>
        )}
      </div>
    </div>
  )

  if (tournamentId) {
    return (
      <Link to={`/tournaments/${tournamentId}/players/${player.id}`} className="block hover:scale-[1.02] transition-transform">
        {inner}
      </Link>
    )
  }

  return inner
}
