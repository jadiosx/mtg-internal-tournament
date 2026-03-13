import { Link } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'

export default function NavBar() {
  const { isAdmin, toggleAdmin } = useAdmin()

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[rgba(7,8,14,0.92)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-gold/60 bg-[linear-gradient(135deg,rgba(255,214,102,0.18),rgba(255,214,102,0.04))] shadow-[0_0_30px_rgba(255,214,102,0.18)]">
            <span className="text-gold text-sm font-cinzel font-bold">⚔</span>
          </div>
          <div>
            <span className="block font-cinzel-deco text-lg tracking-[0.22em] text-white transition-colors group-hover:text-gold">
              MTG TOURNAMENT
            </span>
            <span className="block text-[0.6rem] uppercase tracking-[0.35em] text-white/35">
              Internal Broadcast
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 md:gap-4">
          <Link to="/" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[0.68rem] text-white/70 hover:border-gold/40 hover:text-gold font-cinzel uppercase tracking-[0.28em] transition-colors">
            Tournaments
          </Link>
          <button
            onClick={toggleAdmin}
            className={`font-cinzel text-[0.68rem] uppercase tracking-[0.28em] px-4 py-2 rounded-full border transition-all ${
              isAdmin
                ? 'border-gold/70 text-gold bg-gold/10 shadow-[0_0_30px_rgba(255,214,102,0.12)]'
                : 'border-white/10 text-white/45 hover:border-white/25 hover:text-white/80'
            }`}
          >
            {isAdmin ? '⚙ Admin On' : '⚙ Admin'}
          </button>
        </div>
      </div>
    </nav>
  )
}
