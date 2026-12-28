import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three'

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void
export function paint(w: number, h: number, draw: Draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const c = canvas.getContext('2d')!
  c.imageSmoothingEnabled = false
  draw(c, w, h)
  const t = new CanvasTexture(canvas)
  t.magFilter = NearestFilter; t.minFilter = NearestFilter; t.generateMipmaps = false; t.colorSpace = SRGBColorSpace
  return t
}
const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center') => {
  c.font = `${size}px DotGothic16`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y)
}

export const shopSign = () => paint(320, 40, (c, w, h) => {
  c.fillStyle = '#fff8e7'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#17938c'; c.fillRect(0, 0, w, 6); c.fillStyle = '#ff6b57'; c.fillRect(0, h - 6, w, 6); c.fillStyle = '#ffd166'; c.fillRect(0, h - 9, w, 3)
  text(c, 'まちかどマート', w / 2, h / 2 - 1, 24, '#1d2340')
})
export const menuBoard = () => paint(128, 72, (c, w, h) => {
  c.fillStyle = '#ff6b57'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.fillRect(0, 48, w, 24)
  text(c, 'あつあつ', w / 2, 14, 16, '#fff8e7'); text(c, '肉まん', w / 2, 34, 24, '#fff8e7'); text(c, '180円', w / 2, 60, 24, '#b3273a')
})
export const coffeeBoard = () => paint(128, 72, (c, w, h) => {
  c.fillStyle = '#5a3a35'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd9a0'; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, h - 8)
  text(c, 'ひきたて', w / 2, 18, 16, '#ffd9a0'); text(c, 'コーヒー', w / 2, 40, 24, '#fff8e7'); text(c, 'S 120円', w / 2, 60, 16, '#ffd9a0')
})
export const registerSign = () => paint(64, 32, (c, w, h) => {
  c.fillStyle = '#17938c'; c.fillRect(0, 0, w, h); text(c, 'レジ 1', w / 2, h / 2 + 1, 16, '#fff8e7')
})
export const screen = (label: string) => paint(48, 32, (c, w, h) => {
  c.fillStyle = '#173a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#7ff0d0'; c.fillRect(2, 2, w - 4, 1)
  text(c, label, w / 2, h / 2 + 2, 16, '#7ff0d0')
})
export const floorTiles = () => paint(32, 32, (c) => {
  c.fillStyle = '#dfe3e6'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#cdd4da'; c.fillRect(0, 0, 16, 16); c.fillRect(16, 16, 16, 16)
  c.fillStyle = '#b8c1cb'; c.fillRect(0, 0, 32, 1); c.fillRect(0, 16, 32, 1); c.fillRect(0, 0, 1, 32); c.fillRect(16, 0, 1, 32)
})
export const wallTiles = () => paint(32, 32, (c) => {
  c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#e0d4bb'; c.fillRect(0, 0, 32, 1); c.fillRect(0, 16, 32, 1); c.fillRect(8, 0, 1, 16); c.fillRect(24, 16, 1, 16)
})

/** Red paper lantern skin: wraps once around, with the text facing out. */
export const lantern = (label: string) => paint(96, 48, (c, w, h) => {
  c.fillStyle = '#e2442f'; c.fillRect(0, 0, w, h)
  for (let y = 3; y < h; y += 6) { c.fillStyle = '#b92f27'; c.fillRect(0, y, w, 1); c.fillStyle = '#ff7a4d'; c.fillRect(0, y + 1, w, 1) }
  c.fillStyle = '#2b1c22'; c.fillRect(0, 0, w, 3); c.fillRect(0, h - 3, w, 3)
  for (const x of [24, 72]) [...label].forEach((ch, i) => text(c, ch, x, h / 2 + (i - (label.length - 1) / 2) * 12, 12, '#fff8e7'))
})
export const noren = () => paint(288, 72, (c, w, h) => {
  c.fillStyle = '#21346a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f4a86'; c.fillRect(0, 0, w, h - 6)
  for (let i = 1; i < 6; i++) { c.clearRect(i * 48 - 1, 14, 2, h) }
  ;[...'まちかど酒場'].forEach((ch, i) => text(c, ch, i * 48 + 24, 40, 32, '#fff8e7'))
})
/** Handwritten menu strips, as hung along izakaya walls. */
export const strip = (label: string, price: string, paper: string) => paint(24, 104, (c, w, h) => {
  c.fillStyle = paper; c.fillRect(0, 0, w, h); c.fillStyle = '#c43d3f'; c.fillRect(0, 0, w, 3)
  ;[...label].forEach((ch, i) => { // the long-vowel bar turns upright in vertical writing
    if (ch === 'ー') { c.fillStyle = '#2b1c22'; c.fillRect(11, 7 + i * 16, 2, 12) } else text(c, ch, w / 2, 14 + i * 16, 16, '#2b1c22')
  })
  text(c, price, w / 2, h - 9, 12, '#b3273a')
})
export const wood = (base: string, dark: string, light: string) => paint(64, 32, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 16) { c.fillStyle = dark; c.fillRect(0, y, w, 1); c.fillRect((y * 2 + 20) % w, y, 1, 16) }
  for (let i = 0; i < 16; i++) { c.fillStyle = i % 3 ? dark : light; c.globalAlpha = 0.45; c.fillRect((i * 23) % w, (i * 7 + 3) % h, 8 + (i * 5) % 14, 1) }
  c.globalAlpha = 1
})
export const smoke = () => paint(16, 16, (c) => {
  c.fillStyle = '#fff'
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 7.5, y - 7.5) < 7 && (x + y) % 2 === 0) c.fillRect(x, y, 1, 1)
})

export const ramenSign = () => paint(320, 44, (c, w, h) => {
  c.fillStyle = '#c8372d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.fillRect(0, 0, w, 3); c.fillRect(0, h - 3, w, 3)
  text(c, 'らーめん', 92, h / 2 + 1, 32, '#ffd166'); text(c, 'まちかど軒', 236, h / 2 + 1, 24, '#fff8e7')
})
export const kitchenTiles = () => paint(32, 32, (c) => {
  c.fillStyle = '#eef0ea'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#dadfd9'
  for (let i = 0; i < 32; i += 8) { c.fillRect(i, 0, 1, 32); c.fillRect(0, i, 32, 1) }
  c.fillStyle = '#dfe4df'; c.fillRect(9, 9, 7, 7); c.fillRect(25, 17, 7, 7)
})
const SOUP_PIXELS: Record<string, [colour: string, name: string]> = { shouyu: ['#8a4a1c', '醤油'], miso: ['#d08a34', '味噌'], tonkotsu: ['#f0dcae', '豚骨'], shio: ['#ecca6a', '塩'], paitan: ['#f7e9b4', '鶏白湯'], gyokai: ['#b98a58', '魚介'], niboshi: ['#a88a4e', '煮干'] }
/** The front of the ticket machine: big picture buttons in the corners, plain ones between. */
export const machineFront = (at: Record<string, string>, lit?: string) => paint(96, 120, (c, w, h) => {
  c.fillStyle = '#f3ead6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8372d'; c.fillRect(0, 0, w, 18)
  text(c, '食券', w / 2, 10, 16, '#ffd166')
  const button = (x: number, y: number, bw: number, bh: number, on: boolean) => {
    c.fillStyle = on ? '#ff6b2b' : '#4d4a55'; c.fillRect(x, y, bw, bh); c.fillStyle = on ? '#fff3b8' : '#fffdf4'; c.fillRect(x + 1, y + 1, bw - 2, bh - 2)
  }
  for (const [corner, broth] of Object.entries(at)) {
    const [soup, name] = SOUP_PIXELS[broth]
    const x = corner[1] === 'l' ? 4 : 52, y = corner[0] === 't' ? 22 : 82
    button(x, y, 40, 34, corner === lit)
    c.fillStyle = '#c8372d'; c.fillRect(x + 8, y + 5, 24, 9); c.fillRect(x + 11, y + 14, 18, 2)
    c.fillStyle = soup; c.fillRect(x + 10, y + 4, 20, 6); c.fillStyle = '#e79a8c'; c.fillRect(x + 13, y + 5, 5, 3); c.fillStyle = '#fff'; c.fillRect(x + 21, y + 5, 4, 3)
    text(c, name, x + 20, y + 25, 12, '#33261f')
  }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
    const x = 4 + i * 23, y = 59 + r * 11
    button(x, y, 19, 9, false); c.fillStyle = ['#ffd166', '#cfe6f5', '#ffd3cf', '#d9efc4'][(i + r) % 4]; c.fillRect(x + 1, y + 1, 17, 3)
    c.fillStyle = '#33261f'; c.fillRect(x + 4, y + 5, 10, 1)
  }
})

export const storeSign = () => paint(256, 32, (c, w, h) => {
  c.fillStyle = '#fff8e7'; c.fillRect(0, 0, w, h); c.fillStyle = '#27406e'; c.fillRect(3, 3, w - 6, 1); c.fillRect(3, h - 4, w - 6, 1)
  c.fillStyle = '#b5503c'; c.fillRect(18, 10, 12, 12); c.fillRect(w - 30, 10, 12, 12)
  text(c, 'まちかど雑貨店', w / 2, h / 2 + 1, 24, '#27406e')
})
export const fittingSign = () => paint(64, 16, (c, w, h) => {
  c.fillStyle = '#fff8e7'; c.fillRect(0, 0, w, h); text(c, '試着室', w / 2, h / 2 + 1, 12, '#5a3a24')
})
export const taxFreeSign = () => paint(64, 48, (c, w, h) => {
  c.fillStyle = '#fff8e7'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8372d'; c.fillRect(0, 0, w, 30)
  text(c, '免税', w / 2, 16, 24, '#fff8e7'); text(c, 'TAX FREE', w / 2, 40, 12, '#c8372d')
})

export const sushiNoren = () => paint(256, 72, (c, w, h) => {
  c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2d8c2'; c.fillRect(0, h - 5, w, 5); c.fillStyle = '#27406e'; c.fillRect(0, 0, w, 8)
  for (let i = 1; i < 4; i++) c.clearRect(i * 64 - 1, 16, 2, h)
  text(c, 'まち', 32, 40, 24, '#27406e'); text(c, 'かど', 96, 40, 24, '#27406e'); text(c, '寿', 160, 40, 48, '#b3273a'); text(c, '司', 224, 40, 48, '#b3273a')
})

export const nameSign = (label: string, paper: string, ink: string) => paint(192, 32, (c, w, h) => {
  c.fillStyle = paper; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.fillRect(3, 2, w - 6, 1); c.fillRect(3, h - 3, w - 6, 1); text(c, label, w / 2, h / 2 + 1, 24, ink)
})
/** The street outside, by day or by night. */
export const view = (high: string, low: string, night: boolean) => paint(80, 60, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, high); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, w, h)
  for (let i = 0; i < 7; i++) {
    const x = i * 12 - 2, top = 22 + ((i * 7) % 5) * 4
    c.fillStyle = night ? ['#22284a', '#2b2447'][i % 2] : ['#b8c4cc', '#d3c8bb'][i % 2]; c.fillRect(x, top, 13, h - top)
    for (let y = top + 4; y < h - 4; y += 7) for (let k = 2; k < 11; k += 5) { c.fillStyle = night ? ((i + y + k) % 3 ? '#ffd98a' : '#3a3f66') : '#8fa6b5'; c.fillRect(x + k, y, 3, 3) }
  }
  if (night) { c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(64, 11, 6, 0, 7); c.fill() } else { c.fillStyle = '#ffffff'; c.fillRect(10, 9, 18, 4); c.fillRect(14, 6, 10, 4); c.fillRect(50, 13, 16, 4) }
})
