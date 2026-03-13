import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ColorIdentity } from '../types/player'
import type { MtgFormat } from '../types/tournament'
import { createTournament, type PlayerInput } from '../lib/createTournament'
import { MTG_FORMAT_OPTIONS } from '../lib/tournamentFormat'
import Button from '../components/ui/Button'
import PortraitUpload from '../components/player/PortraitUpload'

const COLORS: ColorIdentity[] = ['W', 'U', 'B', 'R', 'G']
const COLOR_LABELS: Record<ColorIdentity, string> = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' }
const COLOR_BG: Record<ColorIdentity, string> = {
  W: 'bg-yellow-100 text-yellow-900',
  U: 'bg-blue-700 text-white',
  B: 'bg-purple-900 text-white',
  R: 'bg-red-700 text-white',
  G: 'bg-green-700 text-white',
}

function newPlayer(): PlayerInput { return { name: '', alias: '', colorIdentity: [] } }

export default function CreateTournamentPage() {
  const navigate = useNavigate()
  const [tournamentName, setTournamentName] = useState('')
  const [mtgFormat, setMtgFormat] = useState<MtgFormat>('pioneer')
  const [rulesNotes, setRulesNotes] = useState('')
  const [players, setPlayers] = useState<PlayerInput[]>([newPlayer(), newPlayer()])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createdTid, setCreatedTid] = useState<string | null>(null)
  const [createdPids, setCreatedPids] = useState<string[]>([])

  function updatePlayer(i: number, patch: Partial<PlayerInput>) {
    setPlayers(p => p.map((pl, idx) => idx === i ? { ...pl, ...patch } : pl))
  }

  function toggleColor(i: number, c: ColorIdentity) {
    setPlayers(p => p.map((pl, idx) => {
      if (idx !== i) return pl
      const has = pl.colorIdentity.includes(c)
      return { ...pl, colorIdentity: has ? pl.colorIdentity.filter(x => x !== c) : [...pl.colorIdentity, c] }
    }))
  }

  async function handleCreate() {
    setSubmitting(true)
    setError(null)
    try {
      const { tid, pids } = await createTournament(tournamentName, players, {
        format: mtgFormat,
        rulesNotes,
      })
      setCreatedTid(tid)
      setCreatedPids(pids)
    } catch (e) {
      setError(String(e))
      setSubmitting(false)
    }
  }

  const canSubmit = !submitting && tournamentName.trim().length > 0 && players.every(p => p.name.trim().length > 0)

  if (createdTid) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 text-green-400 font-cinzel text-sm uppercase tracking-widest mb-4">
            <span>✓</span> Tournament Created
          </div>
          <h2 className="font-cinzel font-bold text-3xl text-white">Upload Player Portraits</h2>
          <p className="text-gray-500 mt-2 font-inter">Optional — click each card to upload. You can skip and add later.</p>
        </div>
        <div className="flex flex-wrap gap-6 justify-center mb-10">
          {players.map((pl, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <PortraitUpload tid={createdTid} pid={createdPids[i]} />
              <span className="font-cinzel text-sm text-white">{pl.alias || pl.name}</span>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Button onClick={() => navigate(`/tournaments/${createdTid}`)}>
            Go to Tournament →
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-10">
        <p className="section-title mb-2">New Tournament</p>
        <h1 className="font-cinzel font-bold text-4xl text-white">Create Tournament</h1>
        <p className="text-gray-500 mt-2 font-inter">Set format and house rules for this cup.</p>
      </div>

      <div className="card-surface p-6 mb-6">
        <label className="section-title block mb-3">Tournament Name</label>
        <input
          value={tournamentName}
          onChange={e => setTournamentName(e.target.value)}
          placeholder="e.g. Spring 2026 Pioneer League"
          className="w-full bg-mtg-surface border border-mtg-border rounded px-4 py-3 text-white font-inter placeholder-gray-600 focus:border-gold focus:outline-none"
        />
      </div>

      <div className="card-surface p-6 mb-6">
        <label className="section-title block mb-3">Cup Rules</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-cinzel uppercase tracking-widest text-gray-500 mb-2">
              MTG Format
            </label>
            <select
              value={mtgFormat}
              onChange={e => setMtgFormat(e.target.value as MtgFormat)}
              className="w-full bg-mtg-surface border border-mtg-border rounded px-4 py-3 text-white font-inter focus:border-gold focus:outline-none"
            >
              {MTG_FORMAT_OPTIONS.map(option => (
                <option key={option.value} value={option.value} className="bg-mtg-surface text-white">
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-cinzel uppercase tracking-widest text-gray-500 mb-2">
              Match Structure
            </label>
            <div className="h-[50px] px-4 flex items-center rounded border border-mtg-border bg-mtg-card text-gray-300 font-inter text-sm">
              Round Robin · Best of 3
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-cinzel uppercase tracking-widest text-gray-500 mb-2">
            Optional House Rules
          </label>
          <textarea
            value={rulesNotes}
            onChange={e => setRulesNotes(e.target.value)}
            rows={3}
            placeholder="Example: No proxy cards. Sideboards must be registered before round 1."
            className="w-full bg-mtg-surface border border-mtg-border rounded px-4 py-3 text-white font-inter text-sm placeholder-gray-600 focus:border-gold focus:outline-none resize-y"
          />
        </div>
      </div>

      <div className="card-surface p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <label className="section-title">Players ({players.length})</label>
          <button
            onClick={() => players.length < 20 && setPlayers(p => [...p, newPlayer()])}
            className="btn-ghost text-xs py-1.5 px-3"
          >
            + Add Player
          </button>
        </div>

        <div className="space-y-4">
          {players.map((player, i) => (
            <div key={i} className="bg-mtg-surface border border-mtg-border rounded-lg p-4">
              <div className="flex gap-3 mb-3">
                <input
                  value={player.name}
                  onChange={e => updatePlayer(i, { name: e.target.value })}
                  placeholder="Full Name *"
                  className="flex-1 bg-mtg-card border border-mtg-border rounded px-3 py-2 text-white font-inter text-sm placeholder-gray-600 focus:border-gold focus:outline-none"
                />
                <input
                  value={player.alias}
                  onChange={e => updatePlayer(i, { alias: e.target.value })}
                  placeholder="Nickname"
                  className="flex-1 bg-mtg-card border border-mtg-border rounded px-3 py-2 text-white font-inter text-sm placeholder-gray-600 focus:border-gold focus:outline-none"
                />
                {players.length > 2 && (
                  <button
                    onClick={() => setPlayers(p => p.filter((_, idx) => idx !== i))}
                    className="text-red-400 hover:text-red-300 px-2 font-cinzel text-sm"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => toggleColor(i, c)}
                    className={`text-xs font-cinzel uppercase tracking-wider px-3 py-1 rounded border transition-all ${
                      player.colorIdentity.includes(c)
                        ? `${COLOR_BG[c]} border-transparent`
                        : 'border-mtg-border text-gray-500 hover:border-gray-400'
                    }`}
                  >
                    {COLOR_LABELS[c]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 text-gray-600 text-xs font-cinzel">
          {players.length % 2 !== 0
            ? '⚠ Odd player count — one BYE per round'
            : `${players.length - 1} rounds · ${players.length / 2} matches per round`}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/20 border border-red-800 rounded text-red-400 text-sm font-inter">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-4">
        <Button variant="ghost" onClick={() => navigate('/')}>Cancel</Button>
        <Button onClick={handleCreate} disabled={!canSubmit}>
          {submitting ? 'Creating...' : 'Create Tournament →'}
        </Button>
      </div>
    </div>
  )
}
