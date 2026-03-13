import {
  deleteDoc,
  getDocs,
  matchesRef,
  playersRef,
  roundsRef,
  standingsRef,
  tournamentRef,
} from '../firebase/firestore'
import { deletePortrait } from '../firebase/storage'

async function deleteCollectionDocs(ref: ReturnType<typeof playersRef> | ReturnType<typeof matchesRef> | ReturnType<typeof roundsRef>) {
  const snap = await getDocs(ref as any)
  await Promise.all(snap.docs.map(d => deleteDoc(d.ref)))
}

export async function deleteTournament(tid: string): Promise<void> {
  const playersSnap = await getDocs(playersRef(tid))
  const portraitPaths = playersSnap.docs
    .map(d => d.data().storagePath)
    .filter((path): path is string => Boolean(path))

  await Promise.all(
    portraitPaths.map(async path => {
      try {
        await deletePortrait(path)
      } catch {
        // Missing or already-deleted files should not block tournament cleanup.
      }
    })
  )

  await Promise.all([
    deleteCollectionDocs(matchesRef(tid)),
    deleteCollectionDocs(roundsRef(tid)),
    deleteCollectionDocs(playersRef(tid)),
  ])

  try {
    await deleteDoc(standingsRef(tid))
  } catch {
    // Standings may not exist for older/incomplete tournaments.
  }

  await deleteDoc(tournamentRef(tid))
}
