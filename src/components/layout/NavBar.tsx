import { Link } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'

export default function NavBar() {
  const { isAdmin, toggleAdmin } = useAdmin()

  return (
    <nav className="border-b border-mtg-border bg-mtg-surface sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded border border-gold bg-mtg-card flex items-center justify-center">
            <span className="text-gold text-xs font-cinzel font-bold">⚔</span>
          </div>
          <span className="font-cinzel-deco font-bold text-lg tracking-widest text-white group-hover:text-gold transition-colors">
            MTG TOURNAMENT
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-400 hover:text-gold font-cinzel text-xs uppercase tracking-wider transition-colors">
            Tournaments
          </Link>
          <button
            onClick={toggleAdmin}
            className={`font-cinzel text-xs uppercase tracking-wider px-3 py-1.5 rounded border transition-all ${
              isAdmin
                ? 'border-gold text-gold bg-gold/10'
                : 'border-mtg-border text-gray-500 hover:border-mtg-colorless'
            }`}
          >
            {isAdmin ? '⚙ Admin On' : '⚙ Admin'}
          </button>
        </div>
      </div>
    </nav>
  )
}
