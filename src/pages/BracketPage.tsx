import { useParams } from 'react-router-dom'
import { useTournament } from '../hooks/useTournament'
import BracketGrid from '../components/bracket/BracketGrid'
import Spinner from '../components/ui/Spinner'

export default function BracketPage() {
  const { tid } = useParams<{ tid: string }>()
  const { tournament, players, matches, rounds, loading } = useTournament(tid!)

  if (loading) return <Spinner className="h-64" />
  if (!tournament) return null

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 mb-6">
        <h2 className="font-cinzel font-bold text-2xl text-white uppercase tracking-wide mb-1">
          Full Bracket
        </h2>
        <p className="text-gray-500 text-sm font-inter">
          {rounds.length} rounds · {players.length} players · Scroll right to see all rounds
        </p>
      </div>
      <BracketGrid
        rounds={rounds}
        matches={matches}
        players={players}
        tournamentId={tid!}
        currentRound={tournament.currentRound}
      />
    </div>
  )
}
