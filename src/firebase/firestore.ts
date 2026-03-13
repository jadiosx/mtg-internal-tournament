import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  type DocumentData,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from './config'
import type { Tournament } from '../types/tournament'
import type { Player } from '../types/player'
import type { Match } from '../types/match'
import type { Round } from '../types/round'
import type { StandingsDoc } from '../types/standings'
import { toMtgFormat } from '../lib/tournamentFormat'

// --- Converters ---

function tsToDate(ts: Timestamp | null | undefined): Date | null {
  return ts ? ts.toDate() : null
}

const tournamentConverter: FirestoreDataConverter<Tournament> = {
  toFirestore(t: Tournament): DocumentData {
    return {
      name: t.name,
      format: t.format,
      matchFormat: t.matchFormat,
      rulesNotes: t.rulesNotes,
      winnerPlayerId: t.winnerPlayerId,
      winnerName: t.winnerName,
      winnerPortraitUrl: t.winnerPortraitUrl,
      status: t.status,
      createdAt: serverTimestamp(),
      completedAt: t.completedAt,
      playerIds: t.playerIds,
      currentRound: t.currentRound,
      totalRounds: t.totalRounds,
    }
  },
  fromFirestore(snap: QueryDocumentSnapshot): Tournament {
    const d = snap.data()
    return {
      id: snap.id,
      name: d.name,
      format: toMtgFormat(d.format),
      matchFormat: d.matchFormat === 'bo3' ? 'bo3' : 'bo3',
      rulesNotes: typeof d.rulesNotes === 'string' ? d.rulesNotes : null,
      winnerPlayerId: typeof d.winnerPlayerId === 'string' ? d.winnerPlayerId : null,
      winnerName: typeof d.winnerName === 'string' ? d.winnerName : null,
      winnerPortraitUrl: typeof d.winnerPortraitUrl === 'string' ? d.winnerPortraitUrl : null,
      status: d.status,
      createdAt: tsToDate(d.createdAt) ?? new Date(),
      completedAt: tsToDate(d.completedAt),
      playerIds: d.playerIds ?? [],
      currentRound: d.currentRound ?? null,
      totalRounds: d.totalRounds ?? null,
    }
  },
}

const playerConverter: FirestoreDataConverter<Player> = {
  toFirestore(p: Player): DocumentData {
    return {
      name: p.name,
      alias: p.alias,
      portraitUrl: p.portraitUrl,
      storagePath: p.storagePath,
      colorIdentity: p.colorIdentity,
      seed: p.seed,
      addedAt: serverTimestamp(),
    }
  },
  fromFirestore(snap: QueryDocumentSnapshot): Player {
    const d = snap.data()
    return {
      id: snap.id,
      name: d.name,
      alias: d.alias ?? null,
      portraitUrl: d.portraitUrl ?? null,
      storagePath: d.storagePath ?? null,
      colorIdentity: d.colorIdentity ?? [],
      seed: d.seed ?? 0,
      addedAt: tsToDate(d.addedAt) ?? new Date(),
    }
  },
}

const matchConverter: FirestoreDataConverter<Match> = {
  toFirestore(m: Match): DocumentData {
    return {
      roundNumber: m.roundNumber,
      player1Id: m.player1Id,
      player2Id: m.player2Id,
      status: m.status,
      game1Winner: m.game1Winner,
      game2Winner: m.game2Winner,
      game3Winner: m.game3Winner,
      player1Games: m.player1Games,
      player2Games: m.player2Games,
      matchWinner: m.matchWinner,
      isBye: m.isBye,
      startedAt: m.startedAt,
      completedAt: m.completedAt,
    }
  },
  fromFirestore(snap: QueryDocumentSnapshot): Match {
    const d = snap.data()
    return {
      id: snap.id,
      roundNumber: d.roundNumber,
      player1Id: d.player1Id,
      player2Id: d.player2Id,
      status: d.status,
      game1Winner: d.game1Winner ?? null,
      game2Winner: d.game2Winner ?? null,
      game3Winner: d.game3Winner ?? null,
      player1Games: d.player1Games ?? 0,
      player2Games: d.player2Games ?? 0,
      matchWinner: d.matchWinner ?? null,
      isBye: d.isBye ?? false,
      startedAt: tsToDate(d.startedAt),
      completedAt: tsToDate(d.completedAt),
    }
  },
}

const roundConverter: FirestoreDataConverter<Round> = {
  toFirestore(r: Round): DocumentData {
    return {
      roundNumber: r.roundNumber,
      status: r.status,
      matchIds: r.matchIds,
      startedAt: r.startedAt,
      completedAt: r.completedAt,
    }
  },
  fromFirestore(snap: QueryDocumentSnapshot): Round {
    const d = snap.data()
    return {
      roundNumber: d.roundNumber,
      status: d.status,
      matchIds: d.matchIds ?? [],
      startedAt: tsToDate(d.startedAt),
      completedAt: tsToDate(d.completedAt),
    }
  },
}

// --- Collection references ---

export const tournamentsRef = () =>
  collection(db, 'tournaments').withConverter(tournamentConverter)

export const tournamentRef = (tid: string) =>
  doc(db, 'tournaments', tid).withConverter(tournamentConverter)

export const playersRef = (tid: string) =>
  collection(db, 'tournaments', tid, 'players').withConverter(playerConverter)

export const playerRef = (tid: string, pid: string) =>
  doc(db, 'tournaments', tid, 'players', pid).withConverter(playerConverter)

export const roundsRef = (tid: string) =>
  collection(db, 'tournaments', tid, 'rounds').withConverter(roundConverter)

export const roundRef = (tid: string, roundNum: number) =>
  doc(db, 'tournaments', tid, 'rounds', String(roundNum)).withConverter(roundConverter)

export const matchesRef = (tid: string) =>
  collection(db, 'tournaments', tid, 'matches').withConverter(matchConverter)

export const matchRef = (tid: string, mid: string) =>
  doc(db, 'tournaments', tid, 'matches', mid).withConverter(matchConverter)

export const standingsRef = (tid: string) =>
  doc(db, 'tournaments', tid, 'standings', 'current')

// --- Re-exports for convenience ---
export {
  addDoc, setDoc, updateDoc, deleteDoc,
  getDoc, getDocs, onSnapshot,
  query, orderBy, serverTimestamp, Timestamp,
}
