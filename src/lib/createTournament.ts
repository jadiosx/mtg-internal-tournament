import { addDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import {
  tournamentsRef, playersRef, matchesRef, roundRef, standingsRef, tournamentRef,
} from '../firebase/firestore'
import type { ColorIdentity } from '../types/player'
import type { MtgFormat } from '../types/tournament'
import { generateRoundRobin, BYE_ID } from './roundRobin'
import { computeStandings } from './standings'

export interface PlayerInput {
  name: string
  alias: string
  colorIdentity: ColorIdentity[]
}

interface TournamentRulesInput {
  format: MtgFormat
  rulesNotes: string
}

export async function createTournament(
  name: string,
  playerInputs: PlayerInput[],
  rules: TournamentRulesInput
): Promise<{ tid: string; pids: string[] }> {
  const rulesNotes = rules.rulesNotes.trim()

  // 1. Tournament document
  const tRef = await addDoc(tournamentsRef(), {
    id: '',
    name: name.trim(),
    format: rules.format,
    matchFormat: 'bo3',
    rulesNotes: rulesNotes.length > 0 ? rulesNotes : null,
    winnerPlayerId: null,
    winnerName: null,
    winnerPortraitUrl: null,
    status: 'draft',
    createdAt: new Date(),
    completedAt: null,
    playerIds: [],
    currentRound: null,
    totalRounds: null,
  } as any)
  const tid = tRef.id

  // 2. Player documents
  const pids: string[] = []
  for (let i = 0; i < playerInputs.length; i++) {
    const pl = playerInputs[i]
    const pRef = await addDoc(playersRef(tid), {
      id: '',
      name: pl.name.trim(),
      alias: pl.alias.trim() || null,
      portraitUrl: null,
      storagePath: null,
      colorIdentity: pl.colorIdentity,
      seed: i,
      addedAt: new Date(),
    } as any)
    pids.push(pRef.id)
  }

  // 3. Generate round-robin schedule
  const schedule = generateRoundRobin(pids)

  for (const round of schedule) {
    const roundMatchIds: string[] = []

    for (const m of round.matches) {
      const mRef = await addDoc(matchesRef(tid), {
        id: '',
        roundNumber: round.roundNumber,
        player1Id: m.player1Id === BYE_ID ? 'BYE' : m.player1Id,
        player2Id: m.player2Id === BYE_ID ? 'BYE' : m.player2Id,
        status: 'pending',
        game1Winner: null,
        game2Winner: null,
        game3Winner: null,
        player1Games: 0,
        player2Games: 0,
        matchWinner: null,
        isBye: m.isBye,
        startedAt: null,
        completedAt: null,
      } as any)
      roundMatchIds.push(mRef.id)
    }

    await setDoc(roundRef(tid, round.roundNumber), {
      roundNumber: round.roundNumber,
      status: 'pending',
      matchIds: roundMatchIds,
      startedAt: null,
      completedAt: null,
    } as any)
  }

  // 4. Initial standings
  const initial = computeStandings(pids, [], pids.length - 1)
  await setDoc(standingsRef(tid), {
    updatedAt: serverTimestamp(),
    entries: initial,
  })

  // 5. Activate tournament
  await updateDoc(tournamentRef(tid), {
    playerIds: pids,
    totalRounds: schedule.length,
    status: 'active',
    currentRound: 1,
  } as any)

  return { tid, pids }
}
