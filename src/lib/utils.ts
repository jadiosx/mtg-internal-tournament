export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatPct(pct: number): string {
  return (pct * 100).toFixed(1) + '%'
}

export function formatRecord(wins: number, losses: number, draws: number): string {
  if (draws > 0) return `${wins}-${losses}-${draws}`
  return `${wins}-${losses}`
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}
