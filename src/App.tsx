import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AdminProvider } from './context/AdminContext'
import AppShell from './components/layout/AppShell'
import TournamentShell from './components/layout/TournamentShell'
import TournamentListPage from './pages/TournamentListPage'
import CreateTournamentPage from './pages/CreateTournamentPage'
import TournamentOverviewPage from './pages/TournamentOverviewPage'
import BracketPage from './pages/BracketPage'
import StandingsPage from './pages/StandingsPage'
import MatchDetailPage from './pages/MatchDetailPage'
import PlayersPage from './pages/PlayersPage'
import PlayerProfilePage from './pages/PlayerProfilePage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<TournamentListPage />} />
            <Route path="/tournaments/new" element={<CreateTournamentPage />} />
            <Route path="/tournaments/:tid" element={<TournamentShell />}>
              <Route index element={<TournamentOverviewPage />} />
              <Route path="bracket" element={<BracketPage />} />
              <Route path="standings" element={<StandingsPage />} />
              <Route path="matches/:mid" element={<MatchDetailPage />} />
              <Route path="players" element={<PlayersPage />} />
              <Route path="players/:pid" element={<PlayerProfilePage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AdminProvider>
  )
}
