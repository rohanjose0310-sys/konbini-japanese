// The shop clerks, painted straight onto a small pixel grid. One texture pixel is
// drawn as one screen pixel of the low-resolution scene (see Clerk.tsx).
import type { StaffId } from '../game/types.ts'

export const CLERK_W = 96
export const CLERK_H = 128
export type Face = { eyes: 'open' | 'blink' | 'happy'; mouth: 'shut' | 'open' | 'smile' | 'wobbly'; brows: 'calm' | 'worried' }

type Look = {
  skin: string; skinShade: string; blush: string
  hair: string; hairShade: string; hairLight: string; iris: string
  cut: 'bob' | 'short' | 'bun' | 'cropped' | 'towel' | 'cap' | 'ponytail' | 'parted' | 'chef' | 'long'; wear: 'uniform' | 'samue' | 'tee' | 'linen' | 'whites' | 'casual'
  /** Casual clothes: main colour, shadow, and the hood or lapels. */
  top?: [string, string, string]
}
const LOOKS: Record<StaffId, Look> = {
  sora: { skin: '#ffdcc0', skinShade: '#eeb596', blush: '#ff9d8f', hair: '#6b3b36', hairShade: '#472530', hairLight: '#a05f48', iris: '#8a4b2d', cut: 'bob', wear: 'uniform' },
  takehiro: { skin: '#f6cba4', skinShade: '#d99c78', blush: '#ee9a80', hair: '#2f3048', hairShade: '#1d1c30', hairLight: '#525a7c', iris: '#3a4a70', cut: 'short', wear: 'uniform' },
  tsumugi: { skin: '#ffe0c4', skinShade: '#efb692', blush: '#ff9d8f', hair: '#c98a45', hairShade: '#96592f', hairLight: '#f0be72', iris: '#5b7a3a', cut: 'bun', wear: 'samue' },
  ryusei: { skin: '#e9b48c', skinShade: '#c5865f', blush: '#d98a68', hair: '#33272b', hairShade: '#1f171c', hairLight: '#5b464a', iris: '#4a3326', cut: 'cropped', wear: 'samue' },
  sorin: { skin: '#e6ae86', skinShade: '#c17f5b', blush: '#d6805f', hair: '#8d8a90', hairShade: '#66636c', hairLight: '#b9b6bb', iris: '#3f3630', cut: 'towel', wear: 'tee' },
  himari: { skin: '#fbd8bb', skinShade: '#e3a98a', blush: '#f58f86', hair: '#40304f', hairShade: '#291f38', hairLight: '#6d5684', iris: '#6a4a96', cut: 'cap', wear: 'tee' },
  shiro: { skin: '#ffe3cf', skinShade: '#eebb9f', blush: '#ff9f96', hair: '#a4553a', hairShade: '#74352b', hairLight: '#d98a5a', iris: '#3f7a78', cut: 'ponytail', wear: 'linen' },
  akashi: { skin: '#f1c39c', skinShade: '#d1946f', blush: '#e5937a', hair: '#4a3a36', hairShade: '#2f2426', hairLight: '#7b6156', iris: '#5a4030', cut: 'parted', wear: 'linen' },
  jii: { skin: '#eebf98', skinShade: '#cd9470', blush: '#e08a6c', hair: '#f2f0ec', hairShade: '#c9c6cc', hairLight: '#ffffff', iris: '#3a332e', cut: 'chef', wear: 'whites' },
  itako: { skin: '#fde0cc', skinShade: '#e6b39a', blush: '#f79a94', hair: '#5a5f86', hairShade: '#3c3f63', hairLight: '#8a90bc', iris: '#7a5fa8', cut: 'long', wear: 'whites' },
  kota: { skin: '#f8cfa8', skinShade: '#dba27c', blush: '#f0a084', hair: '#8a5a34', hairShade: '#5f3a24', hairLight: '#c08a52', iris: '#4a6a3a', cut: 'short', wear: 'casual', top: ['#e0a53a', '#b57c22', '#f4c868'] },
  aoi: { skin: '#ffe4d2', skinShade: '#efbea6', blush: '#ffa29a', hair: '#3a4a6a', hairShade: '#26304a', hairLight: '#6a80aa', iris: '#3a6a9a', cut: 'bob', wear: 'casual', top: ['#a9c9b8', '#7fa593', '#fff8e7'] },
  yumi: { skin: '#fbd9bd', skinShade: '#e2ab8c', blush: '#f7938a', hair: '#2f2430', hairShade: '#1c1520', hairLight: '#5f4a62', iris: '#7a3a3a', cut: 'ponytail', wear: 'casual', top: ['#4a4f6e', '#33374f', '#fff8e7'] },
  master: { skin: '#e8b792', skinShade: '#c48a66', blush: '#d6876a', hair: '#77747c', hairShade: '#54515a', hairLight: '#a5a2aa', iris: '#3a3a44', cut: 'parted', wear: 'casual', top: ['#6b2f38', '#4c1f28', '#f7f4ea'] },
}
const INK = '#221c33'
const SHIRT = { base: '#f7f4ea', shade: '#cfd3dc', stripe: '#17938c', stripeShade: '#0f6b72', trim: '#ff6b57', trimShade: '#c74a4c' }
const INDIGO = { base: '#2f4a86', shade: '#21346a', edge: '#17254f', inner: '#fff8e7', apron: '#b3273a', apronShade: '#861c33' }
const TEE = { base: '#33323e', shade: '#23222d', edge: '#17161f', apron: '#c8372d', apronShade: '#96261f' }
const LINEN = { base: '#fbf3e2', shade: '#ddcfb8', edge: '#b9a88d', apron: '#27406e', apronShade: '#1a2d52', tape: '#ffd166', tapeShade: '#d9a441' }
const CX = 48

export function paintClerk(ctx: CanvasRenderingContext2D, who: StaffId, face: Face) {
  const k = LOOKS[who]
  const px = (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h) }
  /** Filled shape from a per-row half-width, optionally offset. */
  const rows = (y0: number, y1: number, half: (y: number) => number, c: string, cx = CX) => {
    for (let y = y0; y <= y1; y++) { const h = Math.round(half(y)); if (h > 0) px(cx - h, y, h * 2, 1, c) }
  }
  const oval = (cx: number, cy: number, rx: number, ry: number, c: string) =>
    rows(Math.ceil(cy - ry), Math.floor(cy + ry), (y) => rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)), c, cx)

  ctx.clearRect(0, 0, CLERK_W, CLERK_H)

  // Hair behind the head
  if (k.cut === 'bun') { oval(CX + 13, 17, 9, 9, k.hairShade); oval(CX + 12, 16, 7, 7, k.hair); px(CX + 7, 12, 5, 2, k.hairLight); oval(CX, 38, 20, 21, k.hairShade) }
  else if (k.cut === 'cap') { oval(CX + 20, 44, 6, 7, k.hairShade); rows(46, 78, (y) => (y < 66 ? 6 : 6 - (y - 66) / 2.2), k.hair, CX + 23); px(CX + 18, 41, 6, 4, TEE.apron); oval(CX, 38, 20, 20, k.hairShade) }
  else if (k.cut === 'ponytail') { rows(44, 92, (y) => (y < 78 ? 7 : 7 - (y - 78) / 2.2), k.hairShade, CX - 21); rows(44, 90, (y) => (y < 76 ? 5 : 5 - (y - 76) / 2.8), k.hair, CX - 22); px(CX - 26, 56, 2, 16, k.hairLight); oval(CX, 38, 21, 21, k.hairShade) }
  else if (k.cut === 'long') { oval(CX, 40, 22, 24, k.hairShade); rows(40, 100, (y) => (y < 92 ? 24 : 24 - (y - 91) * 1.5), k.hairShade); rows(44, 96, () => 3, k.hair, CX - 20) }
  else if (k.cut === 'bob') {
    oval(CX, 40, 22, 24, k.hairShade)
    rows(40, 65, (y) => (y < 60 ? 22 : 22 - (y - 59)), k.hairShade)
  } else oval(CX, 37, 20, 20, k.hairShade)

  // Body: shoulders, sleeves, torso
  const shoulder = (y: number) => Math.min(33, 11 + Math.sqrt(Math.max(0, y - 69)) * 6.3)
  if (k.wear === 'samue') paintSamue()
  else if (k.wear === 'tee') paintTee()
  else if (k.wear === 'linen') paintLinen()
  else if (k.wear === 'whites') paintWhites()
  else if (k.wear === 'casual') paintCasual()
  else paintUniform()

  function paintUniform() {
  rows(70, CLERK_H - 1, shoulder, SHIRT.base)
  for (let y = 74; y < CLERK_H; y++) {
    const h = Math.round(shoulder(y))
    px(CX + h - 6, y, 6, 1, SHIRT.shade) // light comes from the left
  }
  // Vertical uniform stripes, cut to the body outline
  for (const [x, w] of [[-27, 3], [-19, 3], [16, 3], [24, 3]] as const)
    for (let y = 74; y < CLERK_H; y++) if (Math.abs(x + w / 2) < shoulder(y) - 2) px(CX + x, y, w, 1, x > 0 ? SHIRT.stripeShade : SHIRT.stripe)
  // Arms are separated from the torso by a crease
  for (let y = 90; y < CLERK_H; y++) { px(CX - 23, y, 1, 1, SHIRT.shade); px(CX + 22, y, 1, 1, '#a9afc0') }
  // Placket, neck and collar
  px(CX - 4, 82, 8, 46, SHIRT.stripe); px(CX + 2, 82, 2, 46, SHIRT.stripeShade)
  for (let y = 90; y < 126; y += 11) px(CX - 1, y, 2, 2, '#fff8e7')
  px(CX - 7, 60, 14, 14, k.skin); px(CX - 7, 62, 14, 5, k.skinShade)
  rows(74, 80, (y) => 7 - (y - 74), k.skin)
  for (let i = 0; i < 9; i++) {
    px(CX - 12 + i, 70 + i, 5, 3, SHIRT.trim)
    px(CX + 7 - i, 70 + i, 5, 3, SHIRT.trimShade)
  }
  // Name badge
  px(CX + 9, 92, 14, 8, INK); px(CX + 10, 93, 12, 6, '#fff8e7'); px(CX + 11, 94, 3, 4, SHIRT.trim)
  px(CX + 15, 95, 6, 1, '#8b8fa8'); px(CX + 15, 97, 4, 1, '#8b8fa8')

  }
  /** Everyday clothes: an open jacket or cardigan over a plain top. */
  function paintCasual() {
    const [main, shade, trim] = k.top!
    rows(70, CLERK_H - 1, shoulder, main)
    for (let y = 74; y < CLERK_H; y++) { const h = Math.round(shoulder(y)); px(CX + h - 7, y, 7, 1, shade) }
    for (let y = 90; y < CLERK_H; y++) { px(CX - 23, y, 1, 1, shade); px(CX + 22, y, 1, 1, INK) }
    rows(72, CLERK_H - 1, (y) => Math.min(9, 4 + (y - 72) * 0.25), trim)
    px(CX - 7, 60, 14, 14, k.skin); px(CX - 7, 62, 14, 5, k.skinShade); rows(74, 80, (y) => 7 - (y - 74), k.skin)
    for (let i = 0; i < 16; i++) { px(CX - 12 + (i >> 2), 70 + i, 4, 2, shade); px(CX + 8 - (i >> 2), 70 + i, 4, 2, shade) }
  }
  /** A sushi chef's white jacket, crossed at the front, over a navy collar. */
  function paintWhites() {
    rows(70, CLERK_H - 1, shoulder, '#fbfaf5')
    for (let y = 74; y < CLERK_H; y++) { const h = Math.round(shoulder(y)); px(CX + h - 7, y, 7, 1, '#d3d8e2') }
    for (let y = 90; y < CLERK_H; y++) { px(CX - 23, y, 1, 1, '#c3c9d6'); px(CX + 22, y, 1, 1, '#aab2c4') }
    px(CX - 7, 60, 14, 16, k.skin); px(CX - 7, 62, 14, 5, k.skinShade)
    rows(76, 86, (y) => 7 - (y - 76) * 0.6, k.skin)
    for (let i = 0; i < 18; i++) { px(CX - 13 + Math.round(i * 0.62), 70 + i, 4, 2, '#27406e'); px(CX - 16 + Math.round(i * 0.62), 70 + i, 3, 2, '#d3d8e2') }
    for (let i = 0; i < 42; i++) { const x = CX + 9 - Math.round(i * 0.62); if (i < 20) px(x, 70 + i, 4, 2, '#27406e'); px(x + 4, 70 + i, 3, 2, '#d3d8e2') }
    rows(112, CLERK_H - 1, () => 24, '#27406e'); px(CX - 24, 112, 48, 2, '#1a2d52')
  }
  /** Linen shirt, navy apron and a tailor's tape measure. */
  function paintLinen() {
    rows(70, CLERK_H - 1, shoulder, LINEN.base)
    for (let y = 74; y < CLERK_H; y++) { const h = Math.round(shoulder(y)); px(CX + h - 7, y, 7, 1, LINEN.shade) }
    for (let y = 90; y < CLERK_H; y++) { px(CX - 23, y, 1, 1, LINEN.edge); px(CX + 22, y, 1, 1, LINEN.edge) }
    px(CX - 7, 60, 14, 14, k.skin); px(CX - 7, 62, 14, 5, k.skinShade)
    rows(74, 80, (y) => 7 - (y - 74), k.skin)
    for (let i = 0; i < 9; i++) { px(CX - 12 + i, 70 + i, 5, 3, '#ffffff'); px(CX + 7 - i, 70 + i, 5, 3, LINEN.shade); px(CX - 12 + i, 73 + i, 5, 1, LINEN.edge); px(CX + 7 - i, 73 + i, 5, 1, LINEN.edge) }
    rows(94, CLERK_H - 1, (y) => Math.min(22, 17 + (y - 94) * 0.3), LINEN.apron)
    for (let y = 94; y < CLERK_H; y++) px(CX + 11, y, 6, 1, LINEN.apronShade)
    for (const [side, c] of [[-1, LINEN.tape], [1, LINEN.tapeShade]] as const) for (let y = 72; y < 116; y++) {
      const x = side < 0 ? CX - 15 : CX + 11
      if (side > 0 && y > 108) continue
      px(x, y, 4, 1, c); if (y % 4 === 0) px(x, y, 2, 1, INK)
    }
  }
  /** Black shop T-shirt under a red bib apron. */
  function paintTee() {
    rows(70, CLERK_H - 1, shoulder, TEE.base)
    for (let y = 74; y < CLERK_H; y++) { const h = Math.round(shoulder(y)); px(CX + h - 7, y, 7, 1, TEE.shade) }
    for (let y = 90; y < CLERK_H; y++) { px(CX - 23, y, 1, 1, TEE.edge); px(CX + 22, y, 1, 1, TEE.edge) }
    px(CX - 7, 60, 14, 14, k.skin); px(CX - 7, 62, 14, 5, k.skinShade)
    rows(72, 78, (y) => 9 - (y - 72) * 1.1, k.skin)
    for (let i = 0; i < 9; i++) { px(CX - 11 + i, 71 + i, 3, 2, TEE.edge); px(CX + 8 - i, 71 + i, 3, 2, TEE.edge) }
    for (let y = 73; y < 92; y++) { px(CX - 16, y, 4, 1, TEE.apron); px(CX + 12, y, 4, 1, TEE.apronShade) }
    rows(90, CLERK_H - 1, (y) => Math.min(23, 16 + (y - 90) * 0.35), TEE.apron)
    for (let y = 90; y < CLERK_H; y++) px(CX + 11, y, 6, 1, TEE.apronShade)
    oval(CX - 1, 100, 7, 6, '#fff8e7'); px(CX - 4, 97, 6, 1, TEE.apron); px(CX - 4, 99, 2, 5, TEE.apron); px(CX - 2, 101, 4, 1, TEE.apron); px(CX + 1, 102, 1, 2, TEE.apron)
  }
  /** Work jacket: the wearer's left side crosses on top, so the collar reads as a "y". */
  function paintSamue() {
    rows(70, CLERK_H - 1, shoulder, INDIGO.base)
    for (let y = 74; y < CLERK_H; y++) { const h = Math.round(shoulder(y)); px(CX + h - 7, y, 7, 1, INDIGO.shade) }
    for (let y = 90; y < CLERK_H; y++) { px(CX - 23, y, 1, 1, INDIGO.edge); px(CX + 22, y, 1, 1, INDIGO.edge) }
    px(CX - 7, 60, 14, 16, k.skin); px(CX - 7, 62, 14, 5, k.skinShade)
    rows(76, 88, (y) => 7 - (y - 76) * 0.55, k.skin)
    for (let i = 0; i < 20; i++) { // the side underneath, then the side on top
      px(CX - 12 + Math.round(i * 0.62), 70 + i, 3, 2, INDIGO.inner); px(CX - 16 + Math.round(i * 0.62), 70 + i, 4, 2, INDIGO.edge)
    }
    for (let i = 0; i < 38; i++) {
      const x = CX + 9 - Math.round(i * 0.62)
      if (i < 21) px(x, 70 + i, 3, 2, INDIGO.inner)
      px(x + 3, 70 + i, 5, 2, INDIGO.edge)
    }
    // Shop apron, tied at the waist
    rows(106, CLERK_H - 1, () => 24, INDIGO.apron)
    for (let y = 106; y < CLERK_H; y++) px(CX + 17, y, 7, 1, INDIGO.apronShade)
    px(CX - 24, 106, 48, 2, INDIGO.inner)
  }

  // Ears, head
  if (k.cut !== 'bob') { oval(CX - 18, 47, 3, 5, k.skin); oval(CX + 18, 47, 3, 5, k.skinShade) }
  const head = (y: number) => (y < 46 ? 18 * Math.sqrt(Math.max(0, 1 - ((y - 46) / 22) ** 2)) : 18 * Math.sqrt(Math.max(0, 1 - ((y - 46) / 20) ** 2.3)))
  rows(24, 65, head, k.skin)
  for (let y = 40; y <= 65; y++) { const h = Math.round(head(y)); if (h > 4) px(CX + h - 3, y, 3, 1, k.skinShade) }

  // Hair in front
  if (k.cut === 'cropped') {
    rows(20, 33, (y) => 19 * Math.sqrt(Math.max(0, 1 - ((y - 38) / 20) ** 2)), k.hair)
    px(CX - 19, 33, 3, 9, k.hair); px(CX + 16, 33, 3, 9, k.hairShade)
    for (let x = -12; x < 2; x++) px(CX + x, 21 + Math.round(Math.abs(x + 5) / 5), 1, 2, k.hairLight)
    // Twisted cotton headband, knotted at the side
    for (let x = -20; x < 20; x++) { const y = 30 + Math.round((x * x) / 160); px(CX + x, y, 1, 6, (x + 40) % 8 < 4 ? '#fff8e7' : '#cfd3dc'); if ((x + 40) % 8 === 0) px(CX + x, y, 1, 6, '#3f66b0') }
    px(CX + 18, 24, 5, 6, '#fff8e7'); px(CX + 21, 34, 4, 7, '#cfd3dc')
    // Stubble
    for (let y = 57; y < 65; y++) for (let x = -13; x < 13; x++) if ((x + y * 2) % 4 === 0 && Math.abs(x) < head(y) - 1 && (y > 61 || Math.abs(x) > 5)) px(CX + x, y, 1, 1, k.skinShade)
  } else if (k.cut === 'towel') {
    // White towel tied over grey hair, with a beard to match
    px(CX - 19, 32, 3, 12, k.hair); px(CX + 16, 32, 3, 12, k.hairShade)
    rows(15, 33, (y) => 20 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 22) ** 2)), '#f7f4ea')
    for (let y = 19; y < 34; y++) { const h = Math.round(20 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 22) ** 2))); px(CX + h - 5, y, 5, 1, '#cfd3dc') }
    for (let x = -20; x < 20; x++) { const y = 31 + Math.round((x * x) / 200); px(CX + x, y, 1, 4, x > 13 ? '#b9bfcc' : '#e2e4e6'); px(CX + x, y, 1, 1, '#b9bfcc') }
    for (let i = 0; i < 12; i++) { px(CX - 12 + i, 21 + (i >> 2), 1, 1, '#cfd3dc'); px(CX - 4 + i, 26 - (i >> 2), 1, 1, '#cfd3dc') }
    px(CX + 18, 28, 5, 4, '#f7f4ea'); px(CX + 20, 32, 4, 8, '#cfd3dc')
    for (let y = 56; y < 66; y++) { const h = Math.round(head(y)); for (let x = -h; x < h; x++) if (y > 61 || Math.abs(x) > 9) px(CX + x, y, 1, 1, x > 8 ? k.hairShade : k.hair) }
    px(CX - 6, 54, 12, 2, k.hair); px(CX - 7, 55, 3, 2, k.hair); px(CX + 4, 55, 3, 2, k.hairShade)
  } else if (k.cut === 'cap') {
    px(CX - 20, 33, 4, 22, k.hair); px(CX - 19, 55, 2, 5, k.hair); px(CX + 16, 33, 4, 12, k.hairShade)
    for (let x = -17; x < 17; x++) px(CX + x, 33, 1, 5 + Math.round(3 * Math.cos((x + 7) / 4.5)), (x + 40) % 7 === 0 ? k.hairShade : k.hair)
    rows(14, 31, (y) => 20 * Math.sqrt(Math.max(0, 1 - ((y - 34) / 21) ** 2)), TEE.base)
    for (let y = 18; y < 32; y++) { const h = Math.round(20 * Math.sqrt(Math.max(0, 1 - ((y - 34) / 21) ** 2))); px(CX + h - 5, y, 5, 1, TEE.shade) }
    rows(30, 34, (y) => 21 + (y - 30) * 0.4, TEE.apron); px(CX - 21, 34, 42, 1, TEE.apronShade)
    oval(CX, 23, 5, 4, '#fff8e7'); px(CX - 2, 21, 4, 1, TEE.apron); px(CX - 2, 23, 1, 3, TEE.apron); px(CX - 1, 24, 3, 1, TEE.apron)
  } else if (k.cut === 'chef') {
    px(CX - 19, 32, 3, 13, k.hair); px(CX + 16, 32, 3, 13, k.hairShade)
    // Flat white cap with a navy band
    rows(13, 32, (y) => (y < 16 ? 15 + (y - 13) : 18 + (y - 16) * 0.12), '#fdfcf8')
    for (let y = 15; y < 33; y++) px(CX + 13, y, 6, 1, '#d3d8e2')
    for (let x = -14; x < 12; x += 6) px(CX + x, 15, 1, 13, '#e6e8ee')
    rows(28, 33, () => 20, '#27406e'); px(CX - 20, 33, 40, 1, '#1a2d52')
    // Bushy brows, a moustache and laughter lines
    for (const side of [-1, 1]) { px(CX + side * 8 - 4, 38, 8, 3, k.hair); px(CX + side * 8 - 4, 40, 8, 1, k.hairShade); px(CX + side * 14 - 1, 50, 2, 1, k.skinShade) }
    px(CX - 8, 54, 16, 3, k.hair); px(CX - 9, 55, 3, 3, k.hair); px(CX + 6, 55, 3, 3, k.hairShade); px(CX - 8, 56, 16, 1, k.hairShade)
  } else if (k.cut === 'long') {
    rows(17, 34, (y) => 21 * Math.sqrt(Math.max(0, 1 - ((y - 38) / 21) ** 2)), k.hair)
    for (let y = 34; y < 78; y++) { px(CX - 22, y, 6, 1, k.hair); px(CX + 16, y, 6, 1, k.hairShade) }
    for (let x = -17; x < 17; x++) { const len = 3 + Math.round(Math.abs(x) / 2.6); px(CX + x, 33, 1, len, (x + 40) % 8 === 0 ? k.hairShade : k.hair) }
    for (let x = -20; x < 20; x++) { const y = 25 + Math.round((x * x) / 110); px(CX + x, y, 1, 5, '#fdfcf8'); px(CX + x, y + 4, 1, 1, '#d3d8e2') }
    px(CX - 3, 25, 6, 4, '#b3273a')
    for (let x = -11; x < 5; x++) px(CX + x, 21 + Math.round(Math.abs(x + 4) / 5), 1, 1, k.hairLight)
  } else if (k.cut === 'ponytail') {
    rows(17, 33, (y) => 20 * Math.sqrt(Math.max(0, 1 - ((y - 37) / 21) ** 2)), k.hair)
    px(CX - 20, 33, 4, 18, k.hair); px(CX - 19, 51, 2, 6, k.hair); px(CX + 16, 33, 4, 22, k.hairShade); px(CX + 17, 55, 2, 5, k.hairShade)
    for (let x = -17; x < 17; x++) { // fringe swept to one side
      const len = Math.max(1, 9 - Math.round((x + 17) / 5)) + (x > 11 ? 7 : 0)
      px(CX + x, 33, 1, len, (x + 40) % 7 === 0 ? k.hairShade : k.hair)
    }
    for (let x = -10; x < 7; x++) px(CX + x, 23 + Math.round(Math.abs(x + 2) / 5), 1, 2, k.hairLight)
    px(CX - 25, 44, 8, 5, LINEN.apron); px(CX - 25, 44, 8, 1, '#5b7ab8')
  } else if (k.cut === 'parted') {
    rows(17, 32, (y) => 20 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 20) ** 2)), k.hair)
    px(CX - 20, 31, 4, 12, k.hair); px(CX + 16, 31, 4, 12, k.hairShade)
    for (let x = -18; x < 18; x++) { const len = 1 + Math.round(Math.abs(x + 6) / 3); px(CX + x, 32, 1, len, (x + 40) % 8 === 0 ? k.hairShade : k.hair) }
    px(CX - 6, 18, 1, 14, k.hairShade)
    for (let x = -2; x < 11; x++) px(CX + x, 22 + Math.round(Math.abs(x - 4) / 4), 1, 2, k.hairLight)
  } else if (k.cut === 'bun') {
    rows(18, 33, (y) => 20 * Math.sqrt(Math.max(0, 1 - ((y - 38) / 21) ** 2)), k.hair)
    px(CX - 20, 33, 4, 20, k.hair); px(CX + 16, 33, 4, 20, k.hairShade); px(CX - 19, 53, 2, 5, k.hair); px(CX + 17, 53, 2, 5, k.hairShade)
    for (let x = -17; x < 17; x++) {
      const len = 5 + Math.round(3 * Math.cos((x - 4) / 5)) + (Math.abs(x) > 12 ? 4 : 0)
      px(CX + x, 33, 1, Math.max(1, len), (x + 40) % 8 === 0 ? k.hairShade : k.hair)
    }
    // Cotton headscarf
    for (let x = -20; x < 20; x++) { const y = 23 + Math.round((x * x) / 90); px(CX + x, y, 1, 7, INDIGO.apron); if ((x + 40) % 6 < 2) px(CX + x, y + ((x + 40) % 12 < 6 ? 1 : 4), 1, 2, '#fff8e7') }
  } else if (k.cut === 'bob') {
    rows(17, 34, (y) => 21 * Math.sqrt(Math.max(0, 1 - ((y - 38) / 21) ** 2)), k.hair)
    for (let x = -20; x < 20; x++) { // fringe with a soft side part
      const len = 7 + Math.round(3 * Math.sin((x + 26) / 4.2)) - (x > -8 && x < -4 ? 4 : 0) + (Math.abs(x) > 15 ? 8 : 0)
      px(CX + x, 32, 1, len, k.hair)
      if ((x + 40) % 7 === 0) px(CX + x, 32, 1, len - 1, k.hairShade)
    }
    rows(34, 63, (y) => (y < 58 ? 21 : 21 - (y - 57)), k.hair, CX) // side locks, then the face is put back
    rows(34, 65, (y) => Math.min(head(y), 16), k.skin)
    for (let y = 44; y <= 63; y++) { const h = Math.min(Math.round(head(y)), 16); px(CX + h - 3, y, 3, 1, k.skinShade) }
    for (let x = -17; x < 17; x++) {
      const len = 6 + Math.round(3 * Math.sin((x + 26) / 4.2)) - (x > -9 && x < -5 ? 5 : 0)
      px(CX + x, 33, 1, Math.max(1, len), (x + 40) % 7 === 0 ? k.hairShade : k.hair)
    }
    for (let x = -13; x < 5; x++) px(CX + x, 25 + Math.round(Math.abs(x + 4) / 5), 1, 2, k.hairLight)
    px(CX + 14, 34, 5, 2, SHIRT.trim); px(CX + 15, 37, 5, 2, '#ffd166') // hair clips
  } else {
    rows(16, 32, (y) => 20 * Math.sqrt(Math.max(0, 1 - ((y - 36) / 21) ** 2)), k.hair)
    px(CX - 20, 31, 4, 13, k.hair); px(CX + 16, 31, 4, 13, k.hairShade)
    for (let x = -18; x < 18; x++) {
      const tooth = (x + 36) % 9
      px(CX + x, 32, 1, 3 + (tooth < 5 ? tooth : 9 - tooth) + (x < 0 ? 1 : 0), tooth === 0 ? k.hairShade : k.hair)
    }
    for (const [x, y] of [[-15, 17], [-6, 13], [5, 14], [13, 18]]) for (let i = 0; i < 6; i++) px(CX + x + (i >> 1), y + i, 6 - (i >> 1), 1, k.hair)
    for (let x = -12; x < 3; x++) px(CX + x, 22 + Math.round(Math.abs(x + 5) / 4), 1, 2, k.hairLight)
  }

  // Face
  for (const side of [-1, 1]) {
    const ex = CX + side * 8 - 3
    if (face.eyes === 'open') {
      px(ex, 44, 6, 2, INK); px(side < 0 ? ex - 1 : ex + 6, 45, 1, 2, INK)
      px(ex + 1, 46, 4, 6, k.iris); px(ex + 2, 47, 2, 4, INK); px(ex + 1, 46, 2, 2, '#ffffff'); px(ex + 1, 52, 4, 1, k.skinShade)
    } else if (face.eyes === 'blink') px(ex - 1, 49, 8, 2, INK)
    else { px(ex, 47, 6, 1, INK); px(ex - 1, 48, 2, 2, INK); px(ex + 5, 48, 2, 2, INK); px(ex, 46, 6, 1, INK) }
    const browY = 40
    if (face.brows === 'calm') px(ex, browY, 6, 1, k.hairShade)
    else for (let i = 0; i < 6; i++) px(ex + i, browY + Math.round((side < 0 ? 5 - i : i) / 2.5) - 1, 1, 2, k.hairShade)
    px(CX + side * 12 - 2, 54, 4, 2, k.blush)
  }
  px(CX, 52, 1, 2, k.skinShade)
  if (face.mouth === 'open') { px(CX - 3, 57, 6, 4, '#8c2f3c'); px(CX - 2, 60, 4, 1, '#ef7a76'); px(CX - 2, 56, 4, 1, INK) }
  else if (face.mouth === 'smile') { px(CX - 4, 57, 1, 1, INK); px(CX - 3, 58, 6, 1, INK); px(CX + 3, 57, 1, 1, INK) }
  else if (face.mouth === 'wobbly') { px(CX - 3, 59, 2, 1, INK); px(CX - 1, 58, 2, 1, INK); px(CX + 1, 59, 2, 1, INK) }
  else px(CX - 2, 58, 4, 1, INK)

  if (k.cut === 'parted') { // round glasses
    for (const side of [-1, 1]) { const x = CX + side * 8 - 6; px(x + 1, 42, 10, 1, '#7a4a2a'); px(x + 1, 54, 10, 1, '#7a4a2a'); px(x, 43, 1, 11, '#7a4a2a'); px(x + 11, 43, 1, 11, '#7a4a2a') }
    px(CX - 2, 46, 4, 1, '#7a4a2a')
  }

  // One-pixel ink outline around the silhouette
  const img = ctx.getImageData(0, 0, CLERK_W, CLERK_H)
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < CLERK_W && y < CLERK_H && img.data[(y * CLERK_W + x) * 4 + 3] > 0
  for (let y = 0; y < CLERK_H; y++) for (let x = 0; x < CLERK_W; x++)
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) px(x, y, 1, 1, INK)
}
