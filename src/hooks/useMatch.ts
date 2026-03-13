import { useState, useEffect } from 'react'
import { onSnapshot } from 'firebase/firestore'
import { matchRef } from '../firebase/firestore'
import type { Match } from '../types/match'

export function useMatch(tid: string, mid: string) {
  const [match, setMatch] = useState<Match | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!tid || !mid) return
    const unsub = onSnapshot(matchRef(tid, mid), snap => {
      setMatch(snap.exists() ? snap.data() : null)
      setLoading(false)
    })
    return unsub
  }, [tid, mid])

  return { match, loading }
}
