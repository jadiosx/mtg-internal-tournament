import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onSnapshot, query, orderBy } from 'firebase/firestore'
import { tournamentsRef } from '../firebase/firestore'
import type { Tournament } from '../types/tournament'
import { useAdmin } from '../context/AdminContext'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

export default function TournamentListPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const { isAdmin } = useAdmin()

  useEffect(() => {
    const unsub = onSnapshot(
      query(tournamentsRef(), orderBy('createdAt', 'desc')),
      snap => {
        setTournaments(snap.docs.map(d => d.data()))
        setLoading(false)
      }
    )
    return unsub
  }, [])

  if (loading) return <Spinner className="h-64" />

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <p className="section-title mb-3">Internal League</p>
        <h1 className="font-cinzel-deco font-bold text-5xl text-white mb-4 tracking-wide">
          MTG TOURNAMENT
        </h1>
        <p className="text-gray-400 font-inter text-lg">Pioneer · Round Robin · Best of Three</p>
        <div className="w-24 h-0.5 bg-gold mx-auto mt-6" />
      </div>

      {/* Tournaments list */}
      <div className="space-y-4 mb-8">
        {tournaments.length === 0 && (
          <div className="text-center py-16 text-gray-600">
            <p className="font-cinzel text-xl mb-2">No Tournaments Yet</p>
            <p className="text-sm">Create the first one to get started.</p>
          </div>
        )}
        {tournaments.map(t => (
          <Link key={t.id} to={`/tournaments/${t.id}`}>
            <div className="card-surface p-6 hover:border-gold/50 transition-all group">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-cinzel font-bold text-xl text-white group-hover:text-gold transition-colors">
                    {t.name}
                  </h2>
                  <p className="text-gray-500 text-sm mt-1 font-inter">
                    {t.playerIds.length} players · Pioneer BO3 · Round Robin
                    {t.currentRound && t.totalRounds
                      ? ` · Round ${t.currentRound}/${t.totalRounds}`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    label={t.status}
                    variant={t.status === 'active' ? 'live' : t.status === 'completed' ? 'complete' : 'pending'}
                    pulse={t.status === 'active'}
                  />
                  <span className="text-gray-600 font-cinzel text-lg">→</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {isAdmin && (
        <div className="text-center">
          <Link to="/tournaments/new">
            <button className="btn-gold text-lg px-10 py-4">
              + Create Tournament
            </button>
          </Link>
        </div>
      )}
    </div>
  )
}
