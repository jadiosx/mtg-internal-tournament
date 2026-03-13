export type ColorIdentity = 'W' | 'U' | 'B' | 'R' | 'G'

export interface Player {
  id: string
  name: string
  alias: string | null
  portraitUrl: string | null
  storagePath: string | null
  colorIdentity: ColorIdentity[]
  seed: number
  addedAt: Date
}
