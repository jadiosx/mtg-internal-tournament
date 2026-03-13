import { Outlet } from 'react-router-dom'
import NavBar from './NavBar'

export default function AppShell() {
  return (
    <div className="min-h-screen bg-mtg-bg flex flex-col">
      <NavBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-mtg-border py-4 text-center text-xs text-gray-600 font-cinzel tracking-widest uppercase">
        MTG Internal Tournament — Pioneer Round Robin
      </footer>
    </div>
  )
}
