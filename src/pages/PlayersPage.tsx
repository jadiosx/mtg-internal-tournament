import { useParams } from 'react-router-dom'
import { useTournament } from '../hooks/useTournament'
import { computeStandings } from '../lib/standings'
import PlayerCard from '../components/player/PlayerCard'
import Spinner from '../components/ui/Spinner'

export default function PlayersPage() {
  const { tid } = useParams<{ tid: string }>()
  const { tournament, players, matches, loading } = useTournament(tid!)

  if (loading) return <Spinner className="h-64" />
  if (!tournament) return null

  const entries = computeStandings(
    tournament.playerIds,
    matches,
    tournament.totalRounds ?? 0
  )
  const standingMap = new Map(entries.map(e => [e.playerId, e]))

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="font-cinzel font-bold text-2xl text-white uppercase tracking-wide mb-8">
        Players
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {players.map(player => (
          <PlayerCard
            key={player.id}
            player={player}
            tournamentId={tid}
            standing={standingMap.get(player.id)}
            size="md"
          />
        ))}
      </div>
    </div>
  )
}
