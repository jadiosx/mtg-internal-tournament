import { useParams } from 'react-router-dom'
import { useTournament } from '../hooks/useTournament'
import { computeStandings } from '../lib/standings'
import StandingsTable from '../components/standings/StandingsTable'
import PlayerCard from '../components/player/PlayerCard'
import Spinner from '../components/ui/Spinner'

export default function StandingsPage() {
  const { tid } = useParams<{ tid: string }>()
  const { tournament, players, matches, loading } = useTournament(tid!)

  if (loading) return <Spinner className="h-64" />
  if (!tournament) return null

  const playerMap = new Map(players.map(p => [p.id, p]))
  const totalMatchesPerPlayer = tournament.totalRounds ?? 0
  const entries = computeStandings(tournament.playerIds, matches, totalMatchesPerPlayer)

  const top3 = entries.slice(0, 3)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="font-cinzel font-bold text-2xl text-white uppercase tracking-wide mb-8">
        Standings
      </h2>

      {/* Podium: top 3 */}
      {top3.length >= 3 && (
        <div className="grid grid-cols-3 gap-4 mb-10">
          {/* 2nd */}
          <div className="mt-8">
            {playerMap.get(top3[1].playerId) && (
              <PlayerCard
                player={playerMap.get(top3[1].playerId)!}
                tournamentId={tid}
                standing={top3[1]}
                size="md"
              />
            )}
          </div>
          {/* 1st */}
          <div className="-mt-4">
            <div className="text-center mb-2">
              <span className="text-gold font-cinzel text-2xl">👑</span>
            </div>
            {playerMap.get(top3[0].playerId) && (
              <PlayerCard
                player={playerMap.get(top3[0].playerId)!}
                tournamentId={tid}
                standing={top3[0]}
                size="lg"
                highlight
              />
            )}
          </div>
          {/* 3rd */}
          <div className="mt-12">
            {playerMap.get(top3[2].playerId) && (
              <PlayerCard
                player={playerMap.get(top3[2].playerId)!}
                tournamentId={tid}
                standing={top3[2]}
                size="md"
              />
            )}
          </div>
        </div>
      )}

      {/* Full table */}
      <div className="card-surface p-6">
        <p className="section-title mb-4">Full Standings</p>
        <StandingsTable entries={entries} players={playerMap} tournamentId={tid!} />
      </div>

      {/* Tiebreaker explanation */}
      <div className="mt-4 text-gray-600 text-xs font-inter p-3 border border-mtg-border/50 rounded">
        Sorted by: Match Wins → Game Win% (tiebreaker)
      </div>
    </div>
  )
}
