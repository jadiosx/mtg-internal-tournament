import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTournament } from '../hooks/useTournament'
import { useAdmin } from '../context/AdminContext'
import { computeStandings } from '../lib/standings'
import PlayerCard from '../components/player/PlayerCard'
import MatchCard from '../components/match/MatchCard'
import StandingsTable from '../components/standings/StandingsTable'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import { db } from '../firebase/config'
import { doc, updateDoc } from 'firebase/firestore'

export default function TournamentOverviewPage() {
  const { tid } = useParams<{ tid: string }>()
  const { tournament, players, matches, rounds, loading } = useTournament(tid!)
  const { isAdmin } = useAdmin()
  const [completing, setCompleting] = useState(false)

  async function handleMarkCompleted() {
    if (!tid) return
    setCompleting(true)
    try {
      const ref = doc(db, 'tournaments', tid)
      await updateDoc(ref, { status: 'completed' } as any)
    } finally {
      setCompleting(false)
    }
  }

  if (loading) return <Spinner className="h-64" />
  if (!tournament) return null

  const playerMap = new Map(players.map(p => [p.id, p]))
  const currentRound = tournament.currentRound ?? 1
  const activeMatches = matches.filter(m => m.roundNumber === currentRound)
  const inProgressMatches = activeMatches.filter(m => m.status === 'in_progress')
  const pendingMatches = activeMatches.filter(m => m.status === 'pending')
  const completedInRound = activeMatches.filter(m => m.status === 'completed').length

  // Standings
  const totalMatchesPerPlayer = (tournament.totalRounds ?? 0)
  const entries = computeStandings(tournament.playerIds, matches, totalMatchesPerPlayer)
  const topPlayers = entries.slice(0, 3)

  const roundComplete = activeMatches.length > 0 && completedInRound === activeMatches.length

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-xl border border-mtg-border bg-mtg-card mb-8 p-8 md:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-purple-900/10" />
        <div className="relative">
          <p className="section-title mb-3">
            {tournament.status === 'active' ? '🔴 Live Tournament' : tournament.status === 'completed' ? 'Tournament Complete' : 'Draft'}
          </p>
          <h1 className="font-cinzel-deco font-bold text-4xl md:text-6xl text-white mb-4 leading-tight">
            {tournament.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-gray-400 font-inter">
            <span>Pioneer · Round Robin · BO3</span>
            <span className="text-mtg-border">|</span>
            <span>{players.length} Players</span>
            {tournament.currentRound && tournament.totalRounds && (
              <>
                <span className="text-mtg-border">|</span>
                <span className="text-gold font-cinzel font-bold">
                  Round {tournament.currentRound} of {tournament.totalRounds}
                </span>
              </>
            )}
          </div>

          {/* Admin: Mark as Completed */}
          {isAdmin && tournament.status === 'active' && (
            <div className="mt-6">
              <button
                onClick={handleMarkCompleted}
                disabled={completing}
                className="px-5 py-2 bg-transparent border border-gold/40 hover:border-gold text-gold hover:bg-gold/10 font-cinzel font-bold uppercase tracking-widest text-xs rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {completing ? 'Finalizing…' : '🏆 Mark Tournament as Completed'}
              </button>
            </div>
          )}

          {/* Completed banner */}
          {tournament.status === 'completed' && (
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-gold/10 border border-gold/30 rounded-lg">
              <span className="text-gold font-cinzel font-bold uppercase tracking-widest text-sm">
                🏆 Tournament Complete
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Current round matches */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-cinzel font-bold text-xl text-white uppercase tracking-wide">
                Round {currentRound}
              </h2>
              {inProgressMatches.length > 0 && <Badge label="In Progress" variant="live" pulse />}
              {roundComplete && <Badge label="Round Complete" variant="complete" />}
            </div>
            <span className="text-gray-500 text-xs font-cinzel">
              {completedInRound}/{activeMatches.length} matches done
            </span>
          </div>

          {/* In-progress matches */}
          {inProgressMatches.length > 0 && (
            <div>
              <p className="section-title mb-3">Live Now</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {inProgressMatches.map(m => (
                  <MatchCard key={m.id} match={m} players={playerMap} tournamentId={tid!} />
                ))}
              </div>
            </div>
          )}

          {/* Pending matches */}
          {pendingMatches.length > 0 && (
            <div>
              <p className="section-title mb-3">Upcoming</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pendingMatches.map(m => (
                  <MatchCard key={m.id} match={m} players={playerMap} tournamentId={tid!} />
                ))}
              </div>
            </div>
          )}

          {activeMatches.length === 0 && (
            <div className="card-surface p-8 text-center text-gray-600">
              <p className="font-cinzel">No matches scheduled for this round.</p>
            </div>
          )}

          {/* Navigation to full bracket */}
          <Link to={`/tournaments/${tid}/bracket`} className="block">
            <div className="card-surface p-4 text-center hover:border-gold/50 transition-all group">
              <span className="font-cinzel text-sm text-gray-400 group-hover:text-gold transition-colors uppercase tracking-widest">
                View Full Bracket →
              </span>
            </div>
          </Link>
        </div>

        {/* Right: Standings + top players */}
        <div className="space-y-6">
          {/* Top players */}
          <div>
            <p className="section-title mb-3">Leaderboard</p>
            <div className="space-y-3">
              {topPlayers.map(entry => {
                const player = playerMap.get(entry.playerId)
                return player ? (
                  <PlayerCard
                    key={entry.playerId}
                    player={player}
                    tournamentId={tid}
                    standing={entry}
                    size="sm"
                  />
                ) : null
              })}
            </div>
          </div>

          {/* Quick standings table */}
          <div className="card-surface p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="section-title">Standings</p>
              <Link to={`/tournaments/${tid}/standings`} className="text-xs text-gray-500 hover:text-gold font-cinzel uppercase tracking-wider transition-colors">
                Full →
              </Link>
            </div>
            <StandingsTable
              entries={entries}
              players={playerMap}
              tournamentId={tid!}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  )
}
