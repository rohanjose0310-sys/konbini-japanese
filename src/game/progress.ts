// What the player remembers, per spoken line. A line climbs a level when answered
// first time and drops to 0 when missed; low levels are picked more often.
export type Progress = Record<string, { level: number; seen: number; missed: number }>

const KEY = 'machikado-progress-v1'
export const MAX_LEVEL = 5

export function loadProgress(): Progress {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Progress) : {}
  } catch { return {} }
}

export function saveProgress(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* private browsing: play on without saving */ }
}

export function record(p: Progress, id: string, firstTry: boolean): Progress {
  const was = p[id] ?? { level: 0, seen: 0, missed: 0 }
  return { ...p, [id]: {
    level: firstTry ? Math.min(MAX_LEVEL, was.level + 1) : 0,
    seen: was.seen + 1,
    missed: was.missed + (firstTry ? 0 : 1),
  } }
}

/** Best score for each Numbers lesson. */
const SCORES = 'machikado-numbers-v1'
export function loadScores(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SCORES) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, number>) : {}
  } catch { return {} }
}
export function saveScore(lesson: string, right: number) {
  const s = loadScores()
  try { localStorage.setItem(SCORES, JSON.stringify({ ...s, [lesson]: Math.max(s[lesson] ?? 0, right) })) } catch { /* play on without saving */ }
}

/** Unseen and missed lines weigh 32 times more than fully learned ones. */
export const weight = (p: Progress, id: string) => 2 ** (MAX_LEVEL - (p[id]?.level ?? 0))
