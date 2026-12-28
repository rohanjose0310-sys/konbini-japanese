// How numbers are read aloud in Japanese.
type Word = [jp: string, kana: string, romaji: string]
const DIGITS: Word[] = [['', '', ''], ['一', 'イチ', 'ichi'], ['二', 'ニ', 'ni'], ['三', 'サン', 'san'], ['四', 'ヨン', 'yon'], ['五', 'ゴ', 'go'], ['六', 'ロク', 'roku'], ['七', 'ナナ', 'nana'], ['八', 'ハチ', 'hachi'], ['九', 'キュウ', 'kyuu']]
/** The five odd ones. Everything else is just a digit and a size word. */
export const ODD: Record<number, Word> = {
  300: ['三百', 'サンビャク', 'sanbyaku'], 600: ['六百', 'ロッピャク', 'roppyaku'], 800: ['八百', 'ハッピャク', 'happyaku'],
  3000: ['三千', 'サンゼン', 'sanzen'], 8000: ['八千', 'ハッセン', 'hassen'],
}
const SIZES: [size: number, word: Word][] = [[10000, ['万', 'マン', 'man']], [1000, ['千', 'セン', 'sen']], [100, ['百', 'ヒャク', 'hyaku']], [10, ['十', 'ジュウ', 'juu']], [1, ['', '', '']]]

export type Part = { size: number; digit: number; value: number; word: Word }
/** Splits a number from 1 to 99,999 into the pieces it is spoken in. Silent places are left out. */
export function parts(n: number): Part[] {
  return SIZES.flatMap(([size, unit]) => {
    const digit = Math.floor(n / size) % 10, value = digit * size
    if (!digit) return []
    const bare = digit === 1 && size > 1 && size < 10000 // "sen", not "ichi-sen"
    return [{ size, digit, value, word: ODD[value] ?? (bare ? unit : DIGITS[digit].map((d, i) => d + unit[i]) as Word) }]
  })
}
const say = (n: number, i: 0 | 1 | 2) => parts(n).map((p) => p.word[i]).join(i === 2 ? ' ' : '')
export const romajiOf = (n: number) => say(n, 2)

export type NumberLine = { id: string; jp: string; kana: string; romaji: string }
export const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
export const spoken = (id: string, n: number, tail: Word): NumberLine => ({ id, jp: say(n, 0) + tail[0], kana: say(n, 1) + tail[1], romaji: capital(romajiOf(n) + tail[2]) })
