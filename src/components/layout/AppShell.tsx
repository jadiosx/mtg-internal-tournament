import { Outlet } from 'react-router-dom'
import NavBar from './NavBar'

export default function AppShell() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-mtg-bg flex flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(255,214,102,0.06),transparent_20%),linear-gradient(180deg,#080910_0%,#090b11_45%,#07080e_100%)]" />
      <NavBar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <footer className="relative z-10 border-t border-white/10 bg-black/20 py-5 text-center text-[0.68rem] text-white/35 font-cinzel tracking-[0.32em] uppercase">
        MTG Internal Tournament Broadcast Deck
      </footer>
    </div>
  )
}
