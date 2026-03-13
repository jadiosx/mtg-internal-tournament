import { useState, useEffect } from 'react'
import { onSnapshot, query, orderBy } from 'firebase/firestore'
import { tournamentRef, playersRef, matchesRef, roundsRef } from '../firebase/firestore'
import type { Tournament } from '../types/tournament'
import type { Player } from '../types/player'
import type { Match } from '../types/match'
import type { Round } from '../types/round'

export interface TournamentData {
  tournament: Tournament | null
  players: Player[]
  matches: Match[]
  rounds: Round[]
  loading: boolean
  error: string | null
}

export function useTournament(tid: string): TournamentData {
  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [players, setPlayers] = useState<Player[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [rounds, setRounds] = useState<Round[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!tid) return
    setLoading(true)

    const unsubT = onSnapshot(
      tournamentRef(tid),
      snap => {
        setTournament(snap.exists() ? snap.data() : null)
        setLoading(false)
      },
      err => setError(err.message)
    )

    const unsubP = onSnapshot(
      playersRef(tid),
      snap => setPlayers(snap.docs.map(d => d.data())),
      err => setError(err.message)
    )

    const unsubM = onSnapshot(
      query(matchesRef(tid), orderBy('roundNumber')),
      snap => setMatches(snap.docs.map(d => d.data())),
      err => setError(err.message)
    )

    const unsubR = onSnapshot(
      query(roundsRef(tid), orderBy('roundNumber')),
      snap => setRounds(snap.docs.map(d => d.data())),
      err => setError(err.message)
    )

    return () => { unsubT(); unsubP(); unsubM(); unsubR() }
  }, [tid])

  return { tournament, players, matches, rounds, loading, error }
}
