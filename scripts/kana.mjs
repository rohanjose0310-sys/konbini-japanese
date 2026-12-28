// Romaji to katakana, so a line's reading can be checked without writing it out by hand.
const T = {}
const row = (c, s) => s.split(' ').forEach((k, i) => { T[c + 'aiueo'[i]] = k })
for (const [c, s] of [['', 'ア イ ウ エ オ'], ['k', 'カ キ ク ケ コ'], ['s', 'サ シ ス セ ソ'], ['t', 'タ チ ツ テ ト'], ['n', 'ナ ニ ヌ ネ ノ'], ['h', 'ハ ヒ フ ヘ ホ'], ['m', 'マ ミ ム メ モ'], ['r', 'ラ リ ル レ ロ'], ['g', 'ガ ギ グ ゲ ゴ'],
  ['z', 'ザ ジ ズ ゼ ゾ'], ['d', 'ダ ヂ ズ デ ド'], ['b', 'バ ビ ブ ベ ボ'], ['p', 'パ ピ プ ペ ポ'], ['sh', 'シャ シ シュ シェ ショ'], ['ch', 'チャ チ チュ チェ チョ'], ['j', 'ジャ ジ ジュ ジェ ジョ']]) row(c, s)
Object.assign(T, { ya: 'ヤ', yu: 'ユ', yo: 'ヨ', wa: 'ワ', tsu: 'ツ', fu: 'フ', fa: 'ファ', fe: 'フェ' })
for (const [c, k] of Object.entries({ k: 'キ', g: 'ギ', n: 'ニ', h: 'ヒ', b: 'ビ', p: 'ピ', m: 'ミ', r: 'リ' })) for (const [v, y] of [['a', 'ャ'], ['u', 'ュ'], ['o', 'ョ']]) T[c + 'y' + v] = k + y
function word(w) {
  const s = w.toLowerCase().replace(/[^a-z']/g, ''); let out = '', i = 0
  while (i < s.length) {
    if (s[i] === "'") { i++; continue }
    if (s[i] === 'n' && !'aiueoy'.includes(s[i + 1] ?? 'x')) { out += 'ン'; i++; continue }
    if (s[i] === s[i + 1] && !'aiueon'.includes(s[i])) { out += 'ッ'; i++; continue }
    const k = [3, 2, 1].map((n) => s.slice(i, i + n)).find((x) => T[x]); if (!k) throw Error(`Can't read "${s.slice(i)}" in ${w}`)
    out += T[k]; i += k.length
  }
  return out
}
const O = 'オコソトノホモヨロゴゾドボポョ', E = 'エケセテネヘメレゲゼデベペェ'
export const toKana = (romaji) => romaji.split(' ').map(word).join('')
/** Writes long vowels one way, so "ou" and "oo" compare equal. */
export const flat = (k) => [...k.replace(/[^ァ-ヶー]/g, '').replace(/ヲ/g, 'オ').replace(/ヅ/g, 'ズ')].reduce((a, c) => { const p = a.at(-1) ?? ''; return a + (c === 'ウ' && O.includes(p) ? 'オ' : c === 'イ' && E.includes(p) ? 'エ' : c) }, '')
