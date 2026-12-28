import assert from 'node:assert/strict'
import { test } from 'node:test'
import { replyById } from '../src/game/lines.ts'
import { alike, listen, match, plain } from '../src/game/speech.ts'

const phrases = ['yes', 'no', 'recommend', 'whatis', 'ippon', 'nihon', 'bill', 'cash', 'howmuch', 'trythis'].map((id) => replyById[id])
const closest = (...heard: string[]) => match(heard, phrases).closest?.id

test('the same words written differently count as the same', () => {
  assert.equal(plain('２本 ください。'), plain('二本ください'))
  assert.equal(alike('おすすめは何ですか', 'おすすめは 何ですか？'), 1)
  assert.equal(alike('', 'はい'), 0)
})

test('likely ways a browser writes each phrase are recognised', () => {
  const heard: [string, string][] = [['はいお願いします', 'yes'], ['いいえ大丈夫です', 'no'], ['オススメは何ですか', 'recommend'], ['おすすめはなんですか', 'recommend'], ['それは何ですか', 'whatis'], ['1本ください', 'ippon'], ['2本下さい', 'nihon'],
    ['お会計お願いします', 'bill'], ['現金でお願いします', 'cash'], ['これいくらですか', 'howmuch'], ['試着してもいいですか', 'trythis']]
  for (const [text, id] of heard) assert.equal(closest(text), id, text)
})

test('something else entirely matches nothing', () => {
  for (const text of ['今日はいい天気', 'ありがとう', 'hello', '']) assert.equal(closest(text), undefined, text)
  assert.equal(match([], phrases).closest, null)
})

test('a later guess can still save it', () => assert.equal(closest('現金でおにぎりします', '現金でお願いします'), 'cash'))

/** Stands in for the browser. `act` plays out what happens after listening starts. */
function fake(act: (r: any) => void) {
  (globalThis as any).webkitSpeechRecognition = class { start() { setTimeout(() => act(this), 5) } stop() { this.onend?.() } abort() {} onresult: any; onerror: any; onend: any }
}
const said = (text: string, isFinal: boolean) => ({ results: [Object.assign([{ transcript: text }], { isFinal })] })
const run = (limit?: number) => listen({ onDevice: false, interim: () => {}, limit }).result

test('listening ends properly, even when the browser misbehaves', async () => {
  fake((r) => { r.onresult(said('はい', false)); r.onresult(said('はいお願いします', true)) })
  assert.deepEqual((await run() as { guesses: string[] }).guesses, ['はいお願いします'])
  fake((r) => { r.onresult(said('現金で', false)); r.onend() }) // Safari may never mark a result as final
  assert.deepEqual((await run() as { guesses: string[] }).guesses, ['現金で'])
  fake((r) => r.onresult(said('お会計', false))) // ...or go quiet without ending
  assert.deepEqual((await run(60) as { guesses: string[] }).guesses, ['お会計'])
  fake(() => {})
  assert.deepEqual(await run(40), { problem: 'silent' })
  fake((r) => r.onerror({ error: 'not-allowed' }))
  assert.deepEqual(await run(), { problem: 'not-allowed' })
  delete (globalThis as any).webkitSpeechRecognition
  assert.deepEqual(await run(), { problem: 'failed' })
})
