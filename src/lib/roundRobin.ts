export interface ScheduledMatch {
  player1Id: string
  player2Id: string
  isBye: boolean
}

export interface ScheduledRound {
  roundNumber: number
  matches: ScheduledMatch[]
}

export const BYE_ID = '__BYE__'

/**
 * Circle method (Berger table) round robin scheduler.
 * Pins player[0], rotates the rest.
 * Guarantees: every player faces every other player exactly once.
 */
export function generateRoundRobin(playerIds: string[]): ScheduledRound[] {
  const list = [...playerIds]
  if (list.length % 2 !== 0) list.push(BYE_ID)
  const n = list.length

  const rounds: ScheduledRound[] = []
  const fixed = list[0]
  const rotating = list.slice(1)

  for (let r = 0; r < n - 1; r++) {
    const circle = [fixed, ...rotating]
    const matches: ScheduledMatch[] = []

    for (let i = 0; i < n / 2; i++) {
      const p1 = circle[i]
      const p2 = circle[n - 1 - i]
      matches.push({
        player1Id: p1,
        player2Id: p2,
        isBye: p1 === BYE_ID || p2 === BYE_ID,
      })
    }

    // Filter out BYE-vs-BYE (impossible but defensive)
    rounds.push({
      roundNumber: r + 1,
      matches: matches.filter(m => !(m.player1Id === BYE_ID && m.player2Id === BYE_ID)),
    })

    // Rotate: last element moves to front
    rotating.unshift(rotating.pop()!)
  }

  return rounds
}
