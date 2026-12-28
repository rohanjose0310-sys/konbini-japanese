import type { Rng } from './types.ts'
export const pick = <T,>(a: readonly T[], rng: Rng) => a[Math.floor(rng() * a.length)]
export function shuffle<T>(a: readonly T[], rng: Rng): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
export function pickWeighted<T>(a: readonly T[], w: (x: T) => number, rng: Rng): T {
  let roll = rng() * a.reduce((sum, x) => sum + w(x), 0)
  return a.find((x) => (roll -= w(x)) < 0) ?? a[a.length - 1]
}
export const yen = (n: number) => `¥${n.toLocaleString('en-US')}`
