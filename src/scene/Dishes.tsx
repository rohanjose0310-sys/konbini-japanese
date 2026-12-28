import { Box, COUNTER, Round, type At } from './parts.tsx'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const Ball = ({ at, r, color, squash = 1 }: { at: At; r: number; color: string; squash?: number }) => (
  <mesh position={at} scale={[1, squash, 1]} castShadow><sphereGeometry args={[r, 9, 7]} /><meshLambertMaterial color={color} /></mesh>
)
type Look = { shape: 'cube' | 'ball' | 'fold' | 'strip' | 'wing'; colours: string[]; n: number }
/** How each skewer looks: the shape of its pieces and their colours in order. */
const SKEWERS: Record<string, Look> = {
  momo: { shape: 'cube', colours: ['#c98142', '#b56c33'], n: 4 }, negima: { shape: 'cube', colours: ['#c98142', '#a9cf6e'], n: 5 },
  tsukune: { shape: 'ball', colours: ['#8f4a22', '#a3582a'], n: 3 }, kawa: { shape: 'fold', colours: ['#e0a94e', '#c98a35'], n: 7 },
  sunagimo: { shape: 'ball', colours: ['#7d4a52', '#8d5860'], n: 4 }, hatsu: { shape: 'ball', colours: ['#8c3530', '#7a2b2a'], n: 5 },
  reba: { shape: 'cube', colours: ['#5e2f2b', '#6d3833'], n: 4 }, bonjiri: { shape: 'ball', colours: ['#ecc067', '#d9a24a'], n: 4 },
  seseri: { shape: 'strip', colours: ['#d9a070', '#c98a5a'], n: 4 }, nankotsu: { shape: 'ball', colours: ['#f3ead8', '#e2cfae'], n: 5 },
  tebasaki: { shape: 'wing', colours: ['#c67a2e', '#a85f22'], n: 2 }, sasami: { shape: 'strip', colours: ['#f0ddc2', '#e4caa6'], n: 3 },
}
function Skewer({ look: { shape, colours, n }, z }: { look: Look; z: number }) {
  const step = 0.23 / n
  return (
    <group position={[0, 0.045, z]}>
      <Box at={[0.03, 0, 0]} size={[0.35, 0.006, 0.006]} color="#e6c48c" />
      {range(n).map((i) => {
        const x = -0.115 + step * (i + 0.5), c = colours[i % colours.length]
        if (shape === 'ball') return <Ball key={i} at={[x, 0, 0]} r={Math.min(0.026, step * 0.52)} color={c} squash={0.85} />
        if (shape === 'fold') return <Box key={i} at={[x, (i % 2) * 0.008, 0]} size={[step * 0.7, 0.03, 0.042]} color={c} />
        if (shape === 'strip') return <group key={i} position={[x, 0, 0]} rotation-y={0.35}><Box at={[0, 0, 0]} size={[step * 0.85, 0.022, 0.05]} color={c} /><Box at={[0, 0.012, 0]} size={[step * 0.3, 0.003, 0.045]} color="#8a5a34" /></group>
        if (shape === 'wing') return <group key={i} position={[x, 0, 0]} rotation-y={i ? 0.5 : -0.5}><Box at={[0, 0, 0]} size={[step * 0.95, 0.032, 0.045]} color={c} /><Ball at={[step * 0.45, 0, 0]} r={0.02} color={colours[1]} /></group>
        const leek = c === '#a9cf6e'
        return <group key={i} position={[x, 0, 0]}><Box at={[0, 0, 0]} size={[step * (leek ? 0.55 : 0.85), leek ? 0.028 : 0.036, leek ? 0.03 : 0.044]} color={c} />{!leek && <Box at={[0, 0.0185, 0]} size={[step * 0.25, 0.002, 0.04]} color="#5b2f1a" />}</group>
      })}
    </group>
  )
}
const Sticks = ({ id, qty }: { id: string; qty: number }) => (
  <>
    <Box at={[0, 0.012, 0]} size={[0.38, 0.024, 0.21]} color="#39536b" /><Box at={[0, 0.026, 0]} size={[0.34, 0.004, 0.17]} color="#547590" />
    {range(qty).map((i) => <Skewer key={i} look={SKEWERS[id]} z={(i - (qty - 1) / 2) * 0.058} />)}
  </>
)
/** Slices of grilled meat, each with the look of its cut. */
const Slices = ({ meat, fat, round }: { meat: string; fat: string; round?: boolean }) => (
  <>
    <Round at={[0, 0.008, 0]} r={0.16} r2={0.11} h={0.016} color="#2f3440" /><Round at={[0, 0.017, 0]} r={0.135} h={0.003} color="#454c5c" />
    {range(5).map((i) => <group key={i} position={[-0.085 + i * 0.042, 0.034, (i % 2) * 0.018 - 0.01]} rotation={[0, 0.25, 0.45]}>
      {round ? <><Round at={[0, 0, 0]} r={0.048} h={0.012} color={meat} sides={12} /><Round at={[0, 0.007, 0]} r={0.034} h={0.002} color={fat} sides={10} /></>
        : <><Box at={[0, 0, 0]} size={[0.066, 0.014, 0.1]} color={meat} />{[-0.028, 0.004, 0.032].map((z) => <Box key={z} at={[0, 0.008, z]} size={[0.064, 0.003, 0.011]} color={fat} />)}</>}
    </group>)}
    <mesh position={[0.1, 0.03, 0.07]} rotation={[0.3, 0.6, 0]}><cylinderGeometry args={[0.028, 0.028, 0.03, 3]} /><meshLambertMaterial color="#f5de4f" /></mesh>
    <Box at={[-0.1, 0.026, 0.075]} size={[0.05, 0.014, 0.03]} color="#6fae4a" />
  </>
)
const Stew = () => (
  <>
    <Round at={[0, 0.045, 0]} r={0.12} r2={0.07} h={0.09} color="#5b3426" sides={16} /><Round at={[0, 0.089, 0]} r={0.108} h={0.006} color="#a8662f" sides={16} />
    {range(9).map((i) => { const a = i * 2.4, r = 0.08 * Math.sqrt((i + 0.5) / 9); return <Box key={i} at={[Math.cos(a) * r, 0.098, Math.sin(a) * r]} size={[0.03, 0.016, 0.022]} color={['#d9b18c', '#c98f68', '#f08a3c', '#efe3cf'][i % 4]} /> })}
    {range(6).map((i) => <Box key={i} at={[Math.cos(i) * 0.03, 0.11, Math.sin(i * 1.7) * 0.03]} size={[0.012, 0.008, 0.012]} color="#7cc04f" />)}
  </>
)
const Omelette = () => (
  <>
    <Round at={[0, 0.008, 0]} r={0.16} r2={0.11} h={0.016} color="#4c6b5a" />
    {[-0.082, -0.027, 0.028, 0.083].map((x) => <group key={x} position={[x, 0.05, 0]}>
      <Box at={[0, 0, 0]} size={[0.048, 0.062, 0.1]} color="#f7cf4a" /><Box at={[0, 0.032, 0]} size={[0.048, 0.004, 0.1]} color="#e0a02c" />
      <Box at={[0, 0.002, 0.051]} size={[0.03, 0.03, 0.002]} color="#fbe38c" /><Box at={[0, 0.002, 0.052]} size={[0.014, 0.012, 0.002]} color="#dd9d2a" /></group>)}
    <Round at={[0.09, 0.035, 0.085]} r={0.018} r2={0.026} h={0.035} color="#fffdf4" sides={8} />
  </>
)
const Takoyaki = () => (
  <>
    <Box at={[0, 0.014, 0]} size={[0.32, 0.028, 0.19]} color="#d9b47c" />
    {range(6).map((i) => <group key={i} position={[-0.1 + (i % 3) * 0.1, 0.062, i < 3 ? -0.045 : 0.045]}>
      <Ball at={[0, 0, 0]} r={0.044} color="#c97a35" />
      <mesh position-y={0.006} scale={[1, 0.95, 1]}><sphereGeometry args={[0.045, 10, 6, 0, Math.PI * 2, 0, 1]} /><meshLambertMaterial color="#6b2f1c" /></mesh>
      <Box at={[0.004, 0.047, 0.004]} size={[0.045, 0.006, 0.008]} color="#fff3d6" /><Box at={[-0.012, 0.046, -0.014]} size={[0.012, 0.007, 0.012]} color="#3f7d3a" />
    </group>)}
  </>
)
const PLATES: Record<string, React.ReactNode> = {
  gyuutan: <Slices meat="#b5625a" fat="#d99a8e" round />, harami: <Slices meat="#7a3a2c" fat="#9c5642" />, karubi: <Slices meat="#a3483a" fat="#f1ddc9" />,
  butabara: <Slices meat="#dba083" fat="#fbeede" />, motsu: <Stew />, tamago: <Omelette />, takoyaki: <Takoyaki />,
}
/** Where the first, second and third dish land. The last goes on the raised ledge. */
const SLOTS: [at: At, turn: number][] = [[[0, COUNTER, -0.02], -0.1], [[-0.65, COUNTER, -0.12], 0.12], [[-0.32, COUNTER + 0.12, -0.31], 0]]

export function Served({ dish }: { dish: string }) {
  const [, slot, id, qty] = dish.split('-'), [at, turn] = SLOTS[Number(slot)]
  return <group position={at} rotation-y={turn}>{SKEWERS[id] ? <Sticks id={id} qty={Number(qty)} /> : PLATES[id]}</group>
}
export const DRAWN = new Set([...Object.keys(SKEWERS), ...Object.keys(PLATES)])
