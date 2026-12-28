// Generates public/audio from src/game/lines.ts with a local VOICEVOX engine (port 50021).
// Usage: node scripts/make-audio.mjs [--all | line-id ...]   (default: only missing files)
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { CAST, REPLIES, VOICES } from '../src/game/lines.ts'
import { flat, toKana } from './kana.mjs'
import { NUMBER_CAST } from '../src/game/numbers.ts'

const run = promisify(execFile)
const API = 'http://127.0.0.1:50021'
const OUT = new URL('../public/audio/', import.meta.url).pathname
const SPEEDS = { normal: 1.08, slow: 0.72 }

const plain = (k) => k.replace(/[^ァ-ヶー]/g, '').replace(/ヲ/g, 'オ')
const args = process.argv.slice(2)
const wanted = (id, file) => (args.length ? args[0] === '--all' || args.includes(id) : !existsSync(join(OUT, `${file}.m4a`)))
const problems = []

async function speak({ jp: text, kana, romaji }, voice, speed, file) {
  const style = VOICES[voice].style
  const query = await (await fetch(`${API}/audio_query?speaker=${style}&text=${encodeURIComponent(text)}`, { method: 'POST' })).json()
  const heard = plain(query.kana)
  if (kana ? heard !== kana : flat(heard) !== flat(toKana(romaji))) problems.push(`${file}: expected ${kana || flat(toKana(romaji))}, engine reads ${heard}`)
  Object.assign(query, { speedScale: speed, volumeScale: 1.2, prePhonemeLength: 0.05, postPhonemeLength: 0.1 })
  const wav = Buffer.from(await (await fetch(`${API}/synthesis?speaker=${style}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(query),
  })).arrayBuffer())
  const tmp = join(tmpdir(), `${file.replaceAll('/', '_')}.wav`)
  await writeFile(tmp, wav)
  await run('afconvert', [tmp, join(OUT, `${file}.m4a`), '-f', 'm4af', '-d', 'aac', '-b', '64000'])
  await rm(tmp)
}

const jobs = []
const add = (l, voice, speed, file) => { if (wanted(l.id, file)) jobs.push([l, voice, speed, file]) }
for (const [staff, lines] of CAST)
  for (const who of staff) for (const l of lines)
    for (const [name, speed] of Object.entries(l.oneSpeed ? { normal: SPEEDS.normal } : SPEEDS)) add(l, who, speed, `${who}/${l.id}.${name}`)
for (const l of REPLIES) add(l, 'you', 1, `you/${l.id}`)
for (const [who, lines] of NUMBER_CAST) for (const l of lines) add(l, who, 1, `${who}/${l.id}`)

for (const d of Object.keys(VOICES)) await mkdir(join(OUT, d), { recursive: true })
const queue = jobs.values()
await Promise.all([1, 2, 3].map(async () => { for (const job of queue) await speak(...job) }))
console.log(`${jobs.length} files`)
if (problems.length) { console.error('Readings to check:\n' + [...new Set(problems)].join('\n')); process.exitCode = 1 }
