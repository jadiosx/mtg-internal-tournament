import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { onSnapshot, query, orderBy } from 'firebase/firestore'
import { tournamentsRef } from '../firebase/firestore'
import type { Tournament } from '../types/tournament'
import { useAdmin } from '../context/AdminContext'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import Button from '../components/ui/Button'
import { deleteTournament } from '../lib/deleteTournament'
import { formatMtgFormat } from '../lib/tournamentFormat'

const CHAMPION_FALLBACK_GRADIENT = [
  'from-amber-700 to-yellow-500',
  'from-rose-700 to-orange-500',
  'from-emerald-700 to-teal-500',
  'from-indigo-700 to-sky-500',
]

export default function TournamentListPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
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

  async function handleDelete(tid: string) {
    setDeleteError(null)
    setDeletingId(tid)

    try {
      await deleteTournament(tid)
      setConfirmDeleteId(null)
    } catch (error) {
      console.error('Failed to delete tournament', error)
      setDeleteError('Could not delete this cup right now. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="section-title mb-2">Cups</p>
          <p className="text-sm text-gray-500 font-inter">Current and completed tournaments</p>
        </div>
        {isAdmin && (
          <Link to="/tournaments/new">
            <button className="btn-gold text-sm px-5 py-2.5">
              + Create Cup
            </button>
          </Link>
        )}
      </div>

      {/* Tournaments list */}
      <div className="space-y-4 mb-8">
        {tournaments.length === 0 && (
          <div className="text-center py-16 text-gray-600">
            <p className="font-cinzel text-xl mb-2">No Tournaments Yet</p>
            <p className="text-sm">Create the first one to get started.</p>
          </div>
        )}
        {tournaments.map(t => {
          const isConfirming = confirmDeleteId === t.id
          const isDeleting = deletingId === t.id
          const winnerGradient =
            CHAMPION_FALLBACK_GRADIENT[t.id.charCodeAt(0) % CHAMPION_FALLBACK_GRADIENT.length]
          return (
            <div key={t.id} className="relative overflow-hidden rounded-xl border border-mtg-border bg-mtg-card/80 p-6 transition-all hover:border-gold/50 hover:-translate-y-0.5">
              <div className={`absolute inset-0 opacity-60 ${
                t.status === 'completed'
                  ? 'bg-[radial-gradient(circle_at_top_right,rgba(255,214,102,0.18),transparent_55%)]'
                  : t.status === 'active'
                    ? 'bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.14),transparent_55%)]'
                    : 'bg-[radial-gradient(circle_at_top_right,rgba(148,163,184,0.12),transparent_55%)]'
              }`} />
              <div className="absolute -right-8 top-5 rotate-12 text-[88px] leading-none opacity-[0.06] select-none">
                {t.status === 'completed' ? '🏆' : t.status === 'active' ? '⚔️' : '🃏'}
              </div>
              <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <Link to={`/tournaments/${t.id}`} className="group block flex-1 min-w-0">
                  <h2 className="font-cinzel font-bold text-xl text-white group-hover:text-gold transition-colors">
                    {t.name}
                  </h2>
                  <p className="text-gray-500 text-sm mt-1 font-inter">
                    {t.playerIds.length} players · {formatMtgFormat(t.format)} · Round Robin · BO3
                    {t.currentRound && t.totalRounds
                      ? ` · Round ${t.currentRound}/${t.totalRounds}`
                      : ''}
                  </p>
                </Link>

                <div className="flex items-center gap-3 shrink-0">
                  <Badge
                    label={t.status}
                    variant={t.status === 'active' ? 'live' : t.status === 'completed' ? 'complete' : 'pending'}
                    pulse={t.status === 'active'}
                  />
                  <Link to={`/tournaments/${t.id}`} className="text-gray-600 font-cinzel text-lg hover:text-gold transition-colors">
                    →
                  </Link>

                  {isAdmin && (
                    <Button
                      type="button"
                      variant={isConfirming ? 'danger' : 'ghost'}
                      size="sm"
                      onClick={() => {
                        setDeleteError(null)
                        setConfirmDeleteId(prev => (prev === t.id ? null : t.id))
                      }}
                      disabled={Boolean(deletingId)}
                    >
                      {isConfirming ? 'Cancel' : 'Delete Cup'}
                    </Button>
                  )}
                </div>
              </div>

              {isAdmin && isConfirming && (
                <div className="mt-4 border border-red-900/70 rounded-lg bg-red-950/30 p-4">
                  <p className="text-sm text-red-200 font-inter">
                    Delete <span className="font-semibold">{t.name}</span>? This removes all players, rounds, matches, standings, and portraits.
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => void handleDelete(t.id)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Deleting...' : 'Yes, delete permanently'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDeleteId(null)}
                      disabled={isDeleting}
                    >
                      Keep Cup
                    </Button>
                  </div>
                </div>
              )}

              {t.status === 'completed' && t.winnerName && (
                <div className="mt-3 flex items-center gap-2 rounded-md border border-gold/30 bg-black/20 px-2.5 py-1.5">
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-gold/40 bg-black/30">
                      {t.winnerPortraitUrl ? (
                        <img
                          src={t.winnerPortraitUrl}
                          alt={t.winnerName}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${winnerGradient}`} />
                      )}
                    </div>
                  <p className="font-cinzel text-[10px] uppercase tracking-[0.16em] text-gold/70">
                    Winner
                  </p>
                  <p className="font-cinzel-deco text-base text-gold leading-tight truncate">
                    {t.winnerName}
                  </p>
                  <div className="ml-auto text-gold text-sm">🏆</div>
                </div>
              )}
              </div>
            </div>
          )
        })}
      </div>

      {deleteError && (
        <div className="mb-6 rounded-lg border border-red-900/70 bg-red-950/30 px-4 py-3 text-sm text-red-200 font-inter">
          {deleteError}
        </div>
      )}

    </div>
  )
}
