import { Outlet, useParams, NavLink } from 'react-router-dom'
import { useTournament } from '../../hooks/useTournament'

export default function TournamentShell() {
  const { tid } = useParams<{ tid: string }>()
  const { tournament, loading } = useTournament(tid!)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="font-cinzel text-gold animate-pulse tracking-widest">LOADING...</div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="font-cinzel text-gray-500">Tournament not found.</div>
      </div>
    )
  }

  const base = `/tournaments/${tid}`
  const navItems = [
    { label: 'Overview', to: base },
    { label: 'Bracket', to: `${base}/bracket` },
    { label: 'Standings', to: `${base}/standings` },
    { label: 'Players', to: `${base}/players` },
  ]

  const statusColor = {
    draft: 'text-gray-400 border-gray-600',
    active: 'text-green-400 border-green-700',
    completed: 'text-gold border-gold',
  }[tournament.status]

  return (
    <div>
      {/* Tournament header */}
      <div className="border-b border-mtg-border bg-mtg-surface">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-3">
            <h1 className="font-cinzel font-bold text-2xl tracking-wide text-white">
              {tournament.name}
            </h1>
            <span className={`font-cinzel text-xs uppercase tracking-widest border px-2 py-0.5 rounded ${statusColor}`}>
              {tournament.status}
            </span>
            {tournament.currentRound && tournament.totalRounds && (
              <span className="font-cinzel text-xs text-gray-500 uppercase tracking-wider">
                Round {tournament.currentRound} / {tournament.totalRounds}
              </span>
            )}
          </div>
          <div className="flex gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === base}
                className={({ isActive }) =>
                  `font-cinzel text-xs uppercase tracking-widest px-4 py-2 rounded-t border-b-2 transition-all ${
                    isActive
                      ? 'border-gold text-gold bg-gold/5'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
      <Outlet />
    </div>
  )
}
