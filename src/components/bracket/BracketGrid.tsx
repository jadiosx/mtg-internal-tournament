import type { Match } from '../../types/match'
import type { Player } from '../../types/player'
import type { Round } from '../../types/round'
import MatchCard from '../match/MatchCard'
import Badge from '../ui/Badge'

interface Props {
  rounds: Round[]
  matches: Match[]
  players: Player[]
  tournamentId: string
  currentRound: number | null
}

export default function BracketGrid({ rounds, matches, players, tournamentId, currentRound }: Props) {
  const playerMap = new Map(players.map(p => [p.id, p]))

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-4 min-w-max px-4">
        {rounds.map(round => {
          const roundMatches = matches.filter(m => m.roundNumber === round.roundNumber)
          const isCurrent = round.roundNumber === currentRound

          return (
            <div key={round.roundNumber} className={`w-56 flex-shrink-0 ${isCurrent ? 'opacity-100' : 'opacity-80'}`}>
              <div className={`flex items-center gap-2 mb-3 pb-2 border-b ${isCurrent ? 'border-gold' : 'border-mtg-border'}`}>
                <span className={`font-cinzel font-bold text-xs uppercase tracking-widest ${isCurrent ? 'text-gold' : 'text-gray-400'}`}>
                  Round {round.roundNumber}
                </span>
                {isCurrent && <Badge label="Current" variant="live" pulse />}
                {round.status === 'completed' && <Badge label="Done" variant="complete" />}
              </div>
              <div className="space-y-3">
                {roundMatches.map(match => (
                  <MatchCard key={match.id} match={match} players={playerMap} tournamentId={tournamentId} />
                ))}
                {roundMatches.length === 0 && (
                  <div className="card-surface p-4 text-center text-gray-600 text-xs font-cinzel">
                    No matches
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
