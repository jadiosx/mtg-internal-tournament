import { useParams, Link } from 'react-router-dom'
import { useTournament } from '../hooks/useTournament'
import { useAdmin } from '../context/AdminContext'
import { computeStandings } from '../lib/standings'
import ColorIdentityBadge from '../components/player/ColorIdentityBadge'
import PortraitUpload from '../components/player/PortraitUpload'
import MatchStatusBadge from '../components/match/MatchStatusBadge'
import Spinner from '../components/ui/Spinner'
import { formatRecord, formatPct, ordinal } from '../lib/utils'

const FALLBACK_COLORS = ['from-indigo-900', 'from-blue-900', 'from-red-900', 'from-emerald-900', 'from-amber-900']

export default function PlayerProfilePage() {
  const { tid, pid } = useParams<{ tid: string; pid: string }>()
  const { tournament, players, matches, loading } = useTournament(tid!)
  const { isAdmin } = useAdmin()

  if (loading) return <Spinner className="h-64" />
  if (!tournament) return null

  const player = players.find(p => p.id === pid)
  if (!player) return <div className="text-center py-16 font-cinzel text-gray-500">Player not found.</div>

  const playerMap = new Map(players.map(p => [p.id, p]))
  const entries = computeStandings(tournament.playerIds, matches, tournament.totalRounds ?? 0)
  const entry = entries.find(e => e.playerId === pid)
  const grad = FALLBACK_COLORS[player.seed % FALLBACK_COLORS.length]

  // Matches involving this player
  const playerMatches = matches.filter(m =>
    (m.player1Id === pid || m.player2Id === pid) && !m.isBye
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {/* Portrait */}
        <div className="md:col-span-1">
          {isAdmin ? (
            <PortraitUpload tid={tid!} pid={pid!} currentUrl={player.portraitUrl} />
          ) : (
            <div className="w-full aspect-[3/4] rounded-xl overflow-hidden border border-mtg-border relative">
              {player.portraitUrl ? (
                <img src={player.portraitUrl} className="w-full h-full object-cover object-top" alt={player.name} />
              ) : (
                <div className={`w-full h-full bg-gradient-to-b ${grad} to-black`} />
              )}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="md:col-span-2 flex flex-col justify-center">
          {entry && (
            <p className="section-title mb-2">{ordinal(entry.rank)} Place</p>
          )}
          <h1 className="font-cinzel font-bold text-4xl text-white mb-1">
            {player.alias ?? player.name}
          </h1>
          {player.alias && (
            <p className="text-gray-500 font-inter mb-3">{player.name}</p>
          )}
          {player.colorIdentity.length > 0 && (
            <div className="mb-4">
              <ColorIdentityBadge colors={player.colorIdentity} size="md" />
            </div>
          )}
          {entry && (
            <div className="grid grid-cols-3 gap-4">
              <div className="card-surface p-4 text-center">
                <p className="font-cinzel font-bold text-gold text-3xl">
                  {formatRecord(entry.matchWins, entry.matchLosses, entry.matchDraws)}
                </p>
                <p className="section-title mt-1">Match Record</p>
              </div>
              <div className="card-surface p-4 text-center">
                <p className="font-cinzel font-bold text-gold text-3xl">
                  {formatPct(entry.gameWinPct)}
                </p>
                <p className="section-title mt-1">Game Win %</p>
              </div>
              <div className="card-surface p-4 text-center">
                <p className="font-cinzel font-bold text-white text-3xl">
                  {entry.matchesPlayed}
                </p>
                <p className="section-title mt-1">Played</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Match history */}
      <div className="card-surface p-6">
        <p className="section-title mb-4">Match History</p>
        {playerMatches.length === 0 ? (
          <p className="text-gray-600 font-cinzel text-center py-4">No matches yet.</p>
        ) : (
          <div className="space-y-3">
            {playerMatches.map(match => {
              const isP1 = match.player1Id === pid
              const opponentId = isP1 ? match.player2Id : match.player1Id
              const opponent = playerMap.get(opponentId)
              const myGames = isP1 ? match.player1Games : match.player2Games
              const theirGames = isP1 ? match.player2Games : match.player1Games
              const myWinner = match.matchWinner === (isP1 ? 'player1' : 'player2')
              const isDraw = match.matchWinner === 'draw'

              return (
                <Link key={match.id} to={`/tournaments/${tid}/matches/${match.id}`}>
                  <div className="flex items-center gap-4 p-3 bg-mtg-surface border border-mtg-border rounded-lg hover:border-gold/40 transition-all">
                    <span className="text-gray-600 font-cinzel text-xs w-16">Rd {match.roundNumber}</span>
                    <MatchStatusBadge status={match.status} />
                    <span className="flex-1 font-cinzel text-sm text-white">
                      vs {opponent?.alias ?? opponent?.name ?? '?'}
                    </span>
                    {match.status !== 'pending' && (
                      <span className={`font-cinzel font-bold text-sm ${
                        myWinner ? 'text-gold' : isDraw ? 'text-blue-400' : 'text-gray-500'
                      }`}>
                        {myGames}–{theirGames}
                        {match.status === 'completed' && (myWinner ? ' W' : isDraw ? ' D' : ' L')}
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
