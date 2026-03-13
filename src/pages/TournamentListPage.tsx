import { useMemo, useState, useEffect } from 'react'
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

const dateFormatter = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

function getTournamentLabel(tournament: Tournament) {
  const roundText =
    tournament.currentRound && tournament.totalRounds
      ? `Round ${tournament.currentRound} of ${tournament.totalRounds}`
      : tournament.totalRounds
        ? `${tournament.totalRounds} rounds scheduled`
        : 'Pairings pending'

  if (tournament.status === 'active') return `Live now · ${roundText}`
  if (tournament.status === 'completed') return `Finished · ${dateFormatter.format(tournament.completedAt ?? tournament.createdAt)}`
  return `Drafting table · ${roundText}`
}

function getStatusTone(status: Tournament['status']) {
  if (status === 'active') {
    return {
      panel: 'from-emerald-400/16 via-emerald-500/8 to-cyan-400/10',
      border: 'border-emerald-400/30',
      text: 'text-emerald-200',
      eyebrow: 'ON AIR',
      glyph: 'LIVE',
    }
  }

  if (status === 'completed') {
    return {
      panel: 'from-amber-300/16 via-gold/8 to-orange-400/10',
      border: 'border-gold/30',
      text: 'text-amber-100',
      eyebrow: 'CHAMPION',
      glyph: 'WON',
    }
  }

  return {
    panel: 'from-slate-200/10 via-slate-400/5 to-indigo-300/10',
    border: 'border-white/10',
    text: 'text-slate-100',
    eyebrow: 'STAGING',
    glyph: 'NEXT',
  }
}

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

  const { featuredTournament, archivedTournaments } = useMemo(() => {
    const featured =
      tournaments.find(t => t.status === 'active') ??
      tournaments.find(t => t.status === 'draft') ??
      tournaments[0] ??
      null

    return {
      featuredTournament: featured,
      archivedTournaments: tournaments.filter(t => t.id !== featured?.id),
    }
  }, [tournaments])

  if (loading) return <Spinner className="h-64" />

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[24rem] bg-[radial-gradient(circle_at_top,rgba(255,215,111,0.12),transparent_34%),linear-gradient(180deg,rgba(8,8,12,0.14),transparent_55%)]" />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-14 pt-8 md:px-6 md:pt-10">
        <section className="grid gap-6">
          {featuredTournament ? (() => {
            const tone = getStatusTone(featuredTournament.status)
            const isFeaturedConfirming = confirmDeleteId === featuredTournament.id
            const isFeaturedDeleting = deletingId === featuredTournament.id
            const winnerGradient =
              CHAMPION_FALLBACK_GRADIENT[
                featuredTournament.id.charCodeAt(0) % CHAMPION_FALLBACK_GRADIENT.length
              ]

            return (
              <article className={`relative overflow-hidden rounded-[2rem] border bg-gradient-to-br ${tone.panel} ${tone.border} p-6 shadow-[0_18px_48px_rgba(0,0,0,0.28)] md:p-8`}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_24%),linear-gradient(135deg,transparent_30%,rgba(255,255,255,0.03)_52%,transparent_78%)]" />
                <div className="absolute -right-6 bottom-0 font-cinzel-deco text-[6rem] leading-none text-white/[0.05] md:text-[7rem]">
                  {tone.glyph}
                </div>

                <div className="relative">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-cinzel text-[0.7rem] uppercase tracking-[0.38em] text-white/55">{tone.eyebrow}</p>
                      <h2 className="mt-4 max-w-2xl font-cinzel-deco text-3xl text-white md:text-5xl">
                        {featuredTournament.name}
                      </h2>
                    </div>

                    <Badge
                      label={featuredTournament.status}
                      variant={
                        featuredTournament.status === 'active'
                          ? 'live'
                          : featuredTournament.status === 'completed'
                            ? 'complete'
                            : 'pending'
                      }
                      pulse={featuredTournament.status === 'active'}
                      className="mt-1"
                    />
                  </div>

                  <div className="mt-8 grid gap-4 md:grid-cols-3">
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                      <p className="font-cinzel text-[0.65rem] uppercase tracking-[0.26em] text-white/45">Format</p>
                      <p className="mt-3 font-cinzel text-xl text-white">{formatMtgFormat(featuredTournament.format)}</p>
                    </div>
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                      <p className="font-cinzel text-[0.65rem] uppercase tracking-[0.26em] text-white/45">Round Flow</p>
                      <p className="mt-3 font-cinzel text-xl text-white">
                        {featuredTournament.currentRound && featuredTournament.totalRounds
                          ? `${featuredTournament.currentRound}/${featuredTournament.totalRounds}`
                          : featuredTournament.totalRounds
                            ? `${featuredTournament.totalRounds} total`
                            : 'Queued'}
                      </p>
                    </div>
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                      <p className="font-cinzel text-[0.65rem] uppercase tracking-[0.26em] text-white/45">Opened</p>
                      <p className="mt-3 font-cinzel text-xl text-white">{dateFormatter.format(featuredTournament.createdAt)}</p>
                    </div>
                  </div>

                  {featuredTournament.status === 'completed' && featuredTournament.winnerName && (
                    <div className="mt-6 flex items-center gap-4 rounded-[1.6rem] border border-gold/25 bg-black/25 p-4">
                      <div className="relative h-16 w-16 overflow-hidden rounded-full border border-gold/40 bg-black/30">
                        {featuredTournament.winnerPortraitUrl ? (
                          <img
                            src={featuredTournament.winnerPortraitUrl}
                            alt={featuredTournament.winnerName}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className={`h-full w-full bg-gradient-to-br ${winnerGradient}`} />
                        )}
                      </div>
                      <div>
                        <p className="font-cinzel text-[0.65rem] uppercase tracking-[0.3em] text-gold/75">Winner</p>
                        <p className="mt-1 font-cinzel-deco text-2xl text-gold">{featuredTournament.winnerName}</p>
                      </div>
                    </div>
                  )}

                  {isAdmin && isFeaturedConfirming && (
                    <div className="mt-6 rounded-[1.6rem] border border-red-500/30 bg-red-950/25 p-4">
                      <p className="text-sm text-red-100/90">
                        Delete <span className="font-semibold">{featuredTournament.name}</span>? This removes all players, rounds, matches, standings, and portraits.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => void handleDelete(featuredTournament.id)}
                          disabled={isFeaturedDeleting}
                        >
                          {isFeaturedDeleting ? 'Deleting...' : 'Delete permanently'}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isFeaturedDeleting}
                        >
                          Keep Cup
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link to={`/tournaments/${featuredTournament.id}`}>
                      <Button className="rounded-full px-7">Open Cup</Button>
                    </Link>
                    {featuredTournament.status !== 'draft' && (
                      <Link to={`/tournaments/${featuredTournament.id}/standings`}>
                        <Button variant="ghost" className="rounded-full px-7">
                          View Standings
                        </Button>
                      </Link>
                    )}
                    {isAdmin && (
                      <Link to="/tournaments/new">
                        <Button variant="ghost" className="rounded-full px-7">
                          Create Cup
                        </Button>
                      </Link>
                    )}
                    {isAdmin && (
                      <Button
                        type="button"
                        variant={isFeaturedConfirming ? 'danger' : 'ghost'}
                        className="rounded-full px-7"
                        onClick={() => {
                          setDeleteError(null)
                          setConfirmDeleteId(prev => (prev === featuredTournament.id ? null : featuredTournament.id))
                        }}
                        disabled={Boolean(deletingId)}
                      >
                        {isFeaturedConfirming ? 'Cancel Delete' : 'Delete Cup'}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            )
          })() : (
            <article className="relative overflow-hidden rounded-[2rem] border border-dashed border-white/15 bg-white/[0.03] p-8">
              <p className="font-cinzel text-[0.7rem] uppercase tracking-[0.34em] text-white/40">No Cups Yet</p>
              <h2 className="mt-4 font-cinzel-deco text-4xl text-white">Board is empty.</h2>
              {isAdmin && (
                <Link to="/tournaments/new" className="mt-8 inline-flex">
                  <Button className="rounded-full px-7">Create the First Cup</Button>
                </Link>
              )}
            </article>
          )}
        </section>

        {deleteError && (
          <div className="rounded-[1.4rem] border border-red-500/25 bg-red-950/25 px-5 py-4 text-sm text-red-100/90">
            {deleteError}
          </div>
        )}

        {tournaments.length === 0 && (
          <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.03] px-6 py-14 text-center text-white/55">
            <p className="font-cinzel-deco text-3xl text-white">No tournaments yet</p>
            <p className="mt-3 text-sm">Create the first cup to turn on the homescreen experience.</p>
          </div>
        )}

        {archivedTournaments.length > 0 && (
          <section id="cup-grid" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-cinzel text-[0.72rem] uppercase tracking-[0.34em] text-gold/80">Cup Grid</p>
                <h2 className="mt-2 font-cinzel-deco text-3xl text-white md:text-4xl">All Cups</h2>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {archivedTournaments.map(t => {
              if (!t) return null

          const isConfirming = confirmDeleteId === t.id
          const isDeleting = deletingId === t.id
          const winnerGradient =
            CHAMPION_FALLBACK_GRADIENT[t.id.charCodeAt(0) % CHAMPION_FALLBACK_GRADIENT.length]
          const tone = getStatusTone(t.status)

          return (
            <article key={t.id} className="group relative overflow-hidden rounded-[1.8rem] border border-white/10 bg-[linear-gradient(180deg,rgba(14,17,28,0.95),rgba(10,11,17,0.98))] p-6 transition duration-300 hover:-translate-y-1 hover:border-gold/35">
              <div className={`absolute inset-0 bg-gradient-to-br ${tone.panel} opacity-90`} />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent_0%,rgba(255,255,255,0.06)_35%,transparent_60%)] opacity-0 transition duration-500 group-hover:opacity-100" />
              <div className="absolute -right-8 top-4 font-cinzel-deco text-[5rem] leading-none text-white/[0.05]">
                {tone.glyph}
              </div>

              <div className="relative">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-cinzel text-[0.66rem] uppercase tracking-[0.34em] text-white/45">{tone.eyebrow}</p>
                  <Link to={`/tournaments/${t.id}`} className="group/title mt-3 block">
                    <h3 className="font-cinzel-deco text-2xl leading-tight text-white transition-colors group-hover/title:text-gold">
                      {t.name}
                    </h3>
                  </Link>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-white/62">
                    {getTournamentLabel(t)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-3 shrink-0">
                  <Badge
                    label={t.status}
                    variant={t.status === 'active' ? 'live' : t.status === 'completed' ? 'complete' : 'pending'}
                    pulse={t.status === 'active'}
                  />

                  {isAdmin && (
                    <Button
                      type="button"
                      variant={isConfirming ? 'danger' : 'ghost'}
                      size="sm"
                      className="rounded-full"
                      onClick={() => {
                        setDeleteError(null)
                        setConfirmDeleteId(prev => (prev === t.id ? null : t.id))
                      }}
                      disabled={Boolean(deletingId)}
                    >
                      {isConfirming ? 'Cancel' : 'Delete'}
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <p className="font-cinzel text-[0.62rem] uppercase tracking-[0.3em] text-white/38">Players</p>
                  <p className="mt-2 font-cinzel text-xl text-white">{t.playerIds.length}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <p className="font-cinzel text-[0.62rem] uppercase tracking-[0.3em] text-white/38">Format</p>
                  <p className="mt-2 font-cinzel text-xl text-white">{formatMtgFormat(t.format)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                  <p className="font-cinzel text-[0.62rem] uppercase tracking-[0.3em] text-white/38">Match</p>
                  <p className="mt-2 font-cinzel text-xl text-white">{t.matchFormat.toUpperCase()}</p>
                </div>
              </div>

              {isAdmin && isConfirming && (
                <div className="mt-5 rounded-[1.4rem] border border-red-500/25 bg-red-950/25 p-4">
                  <p className="text-sm text-red-100/90">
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
                <div className="mt-5 flex items-center gap-3 rounded-[1.2rem] border border-gold/25 bg-black/25 px-3 py-3">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-gold/40 bg-black/30">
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
                  <p className="font-cinzel-deco text-lg text-gold leading-tight truncate">
                    {t.winnerName}
                  </p>
                  <div className="ml-auto text-gold text-sm">🏆</div>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.28em] text-white/35">
                  Opened {dateFormatter.format(t.createdAt)}
                </p>
                <Link to={`/tournaments/${t.id}`} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-cinzel uppercase tracking-[0.24em] text-white/80 transition hover:border-gold/40 hover:text-gold">
                  Open
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
              </div>
            </article>
          )
        })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
