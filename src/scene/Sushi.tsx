import { useMemo } from 'react'
import * as THREE from 'three'
import type { World } from '../game/types.ts'
import { Box, COUNTER, Round, Sign, type At } from './parts.tsx'
import * as signs from './signs.ts'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** Each topping: its main colour, its fat lines, and anything on top. */
type Look = { fish: string; line: string; lines?: number; top?: string; band?: boolean; boat?: 'ikura' | 'uni'; thick?: number }
const LOOKS: Record<string, Look> = {
  akami: { fish: '#a3202c', line: '#8a1822', lines: 2 }, chuutoro: { fish: '#d9606a', line: '#f3b3b0', lines: 4 }, ootoro: { fish: '#f0a3a2', line: '#fff0ec', lines: 6 },
  engawa: { fish: '#f4ece0', line: '#d9c8b4', lines: 7 }, hamachi: { fish: '#f1d3c4', line: '#d98a7c', lines: 2 }, buri: { fish: '#e3a898', line: '#b5504a', lines: 3 },
  aburi: { fish: '#f29a5c', line: '#6b3a1e', lines: 4 }, aji: { fish: '#b9a9b4', line: '#7a8ea8', lines: 2, top: '#8fc25a' }, shimesaba: { fish: '#a9bccb', line: '#3f5a78', lines: 3 },
  anago: { fish: '#8a5a34', line: '#4a2a18', lines: 2, band: true, thick: 0.02 }, hotate: { fish: '#fbf3df', line: '#e8d9b8', lines: 2, thick: 0.03 },
  ikura: { fish: '#f0662a', line: '#ffb070', boat: 'ikura' }, uni: { fish: '#e8a42c', line: '#c97f1a', boat: 'uni' },
}
function Nigiri({ id, x }: { id: string; x: number }) {
  const k = LOOKS[id], thick = k.thick ?? 0.018
  if (k.boat) return (
    <group position={[x, 0.05, 0]}>
      <Box at={[0, 0.026, 0]} size={[0.062, 0.052, 0.112]} color="#1f3327" /><Box at={[0, 0.05, 0]} size={[0.05, 0.008, 0.1]} color="#fffdf6" />
      {range(k.boat === 'ikura' ? 14 : 8).map((i) => { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 14); return k.boat === 'ikura'
        ? <mesh key={i} position={[Math.cos(a) * r * 0.026, 0.062 + (i % 2) * 0.006, Math.sin(a) * r * 0.05]}><sphereGeometry args={[0.0115, 7, 5]} /><meshLambertMaterial color={i % 4 ? k.fish : k.line} /></mesh>
        : <Box key={i} at={[(i % 2 ? 1 : -1) * 0.011, 0.06, -0.04 + i * 0.0115]} size={[0.026, 0.014, 0.014]} color={i % 3 ? k.fish : k.line} /> })}
    </group>)
  return (
    <group position={[x, 0.05, 0]}>
      <Box at={[0, 0.018, 0]} size={[0.052, 0.036, 0.112]} color="#fffdf6" /><Box at={[0, 0.036 + thick / 2, 0]} size={[0.066, thick, 0.146]} color={k.fish} />
      <Box at={[0, 0.032, 0.071]} size={[0.064, 0.02, 0.012]} color={k.fish} />
      {range(k.lines ?? 0).map((i) => <group key={i} position={[0, 0.037 + thick, -0.058 + (i + 0.5) * (0.116 / k.lines!)]} rotation-y={0.4}><Box at={[0, 0, 0]} size={[0.062, 0.002, 0.007]} color={k.line} /></group>)}
      {k.top && <><Box at={[-0.008, 0.044 + thick, 0]} size={[0.02, 0.012, 0.02]} color={k.top} /><Box at={[0.01, 0.043 + thick, 0.006]} size={[0.014, 0.01, 0.014]} color="#f3dc9a" /></>}
      {k.band && <Box at={[0, 0.034, 0]} size={[0.07, 0.05, 0.018]} color="#1f3327" />}
    </group>
  )
}
/** Wooden stands, filled in the order you ask. */
const SLOTS: [At, number][] = [[[-0.03, COUNTER, 0.02], 0], [[-0.4, COUNTER, 0.02], 0.08], [[0.33, COUNTER, 0.02], -0.08], [[-0.77, COUNTER, 0], 0.14]]
function Stand({ dish }: { dish: string }) {
  const [, slot, id, qty] = dish.split('-'), [at, turn] = SLOTS[Number(slot)]
  return (
    <group position={at} rotation-y={turn}>
      <Box at={[0, 0.04, 0]} size={[0.3, 0.018, 0.2]} color="#c98f5a" /><Box at={[0, 0.0495, 0]} size={[0.29, 0.002, 0.19]} color="#dba873" />
      {[-0.1, 0.1].map((x) => <Box key={x} at={[x, 0.016, 0]} size={[0.03, 0.032, 0.18]} color="#a8703f" />)}
      {range(Number(qty)).map((i) => <Nigiri key={i} id={id} x={(i - (Number(qty) - 1) / 2) * 0.1} />)}
      {[0, 1, 2].map((i) => <Box key={i} at={[0.115 + (i % 2) * 0.012, 0.056 + i * 0.004, -0.06 + i * 0.012]} size={[0.03, 0.006, 0.026]} color={i % 2 ? '#f5c6b8' : '#fbe0cf'} />)}
    </group>
  )
}
const Tea = ({ x }: { x: number }) => (
  <group position={[x, COUNTER, -0.06]}><Round at={[0, 0.065, 0]} r={0.05} r2={0.042} h={0.13} color="#3d5a4c" /><Round at={[0, 0.085, 0]} r={0.0505} h={0.02} color="#c9b98a" /><Round at={[0, 0.128, 0]} r={0.043} h={0.006} color="#9db04a" /></group>
)
/** Blocks of fish on ice, as they sit in the case. */
const CASE = ['#a3202c', '#d9606a', '#f0a3a2', '#f1d3c4', '#f29a5c', '#a9bccb', '#fbf3df', '#f0662a', '#e8a42c', '#e3a898']
const PLAQUES: [string, string][] = [['大トロ', '900'], ['中トロ', '600'], ['赤身', '300'], ['うに', '800'], ['いくら', '500'], ['ぶり', '400'], ['穴子', '450'], ['あじ', '300']]

export function SushiRoom({ world }: { world: World }) {
  const t = useMemo(() => {
    const wall = signs.wood('#d8b483', '#c39a66', '#e8cb9f'), bar = signs.wood('#e8c793', '#d3ab72', '#f5ddb4')
    wall.wrapS = wall.wrapT = bar.wrapS = bar.wrapT = THREE.RepeatWrapping
    wall.repeat.set(5, 4); bar.repeat.set(3, 1)
    return { wall, bar, noren: signs.sushiNoren(), plaques: PLAQUES.map(([n, p]) => signs.strip(n, p, '#f7e6c4')) }
  }, [])
  return (
    <>
      <hemisphereLight args={['#fffaf0', '#b09070', 2]} />
      <directionalLight position={[-1.8, 4.2, 2.6]} intensity={1.8} color="#fff3dc" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.002} />
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#6f6a68" /></mesh>
      <mesh position={[0, 1.6, -2.1]} receiveShadow><planeGeometry args={[14, 3.2]} /><meshLambertMaterial map={t.wall} /></mesh>
      <mesh position={[0, 2.8, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#b89468" /></mesh>
      <Box at={[0, 2.66, -1.7]} size={[14, 0.1, 0.12]} color="#a87c4c" />
      {/* Noren over the kitchen door, plaques either side */}
      <Box at={[0, 1.25, -2.08]} size={[1.3, 2.3, 0.02]} color="#8a6238" /><Box at={[0, 1.2, -2.06]} size={[1.14, 2.1, 0.02]} color="#fff0cf" glow />
      <Box at={[0, 2.42, -2.0]} size={[1.6, 0.035, 0.035]} color="#8a6238" />
      <mesh position={[0, 2.2, -1.98]}><planeGeometry args={[1.5, 0.42]} /><meshBasicMaterial map={t.noren} alphaTest={0.5} /></mesh>
      {t.plaques.map((m, i) => <Sign key={i} at={[i < 4 ? -2.05 + i * 0.34 : 1.02 + (i - 4) * 0.34, 1.95, -2.06]} size={[0.2, 0.87]} map={m} />)}

      {/* Back shelf: stacked cups, a rice tub and a vase */}
      <Box at={[0, 0.45, -1.85]} size={[7, 0.9, 0.44]} color="#b98d5c" /><Box at={[0, 0.92, -1.85]} size={[7.1, 0.05, 0.5]} color="#e8c793" />
      {[-1.95, -1.72, -1.49, -1.26].map((x, i) => <group key={x} position={[x, 0.945, -1.82]}>{range(3).map((j) => <Round key={j} at={[0, 0.05 + j * 0.1, 0]} r={0.075} r2={0.062} h={0.095} color={['#3d5a4c', '#33426b', '#7a4a3a'][(i + j) % 3]} />)}</group>)}
      <group position={[1.3, 0.945, -1.8]}><Round at={[0, 0.11, 0]} r={0.27} r2={0.25} h={0.22} color="#dcb47c" sides={20} />{[0.05, 0.17].map((y) => <Round key={y} at={[0, y, 0]} r={0.275} r2={0.27} h={0.02} color="#c08a3a" sides={20} />)}<Round at={[0, 0.215, 0]} r={0.24} h={0.03} color="#fffdf6" sides={18} /><group position={[0.08, 0.25, 0.05]} rotation={[0, 0.6, 0.2]}><Box at={[0, 0, 0]} size={[0.3, 0.012, 0.06]} color="#c98f5a" /></group></group>
      <group position={[2.1, 0.945, -1.82]}><Round at={[0, 0.14, 0]} r={0.07} r2={0.1} h={0.28} color="#33426b" /><Box at={[0, 0.42, 0]} size={[0.012, 0.32, 0.012]} color="#6b4a2c" />{range(7).map((i) => <Box key={i} at={[Math.sin(i * 2) * 0.09, 0.4 + i * 0.035, Math.cos(i * 2) * 0.05]} size={[0.045, 0.04, 0.04]} color={i % 2 ? '#f5b8c4' : '#fbdbe2'} />)}</group>

      {/* The counter, with the fish case along the back of it */}
      <Box at={[0, COUNTER / 2 - 0.03, 0.02]} size={[7, COUNTER - 0.06, 0.6]} color="#b98d5c" />
      <Box at={[0, COUNTER - 0.025, 0.08]} size={[7, 0.05, 0.76]} map={t.bar} />
      {[-1.62, 1.62].map((cx) => <group key={cx} position={[cx, COUNTER, -0.24]}>
        <Box at={[0, 0.03, 0]} size={[1.75, 0.06, 0.28]} color="#8a6238" /><Box at={[0, 0.066, 0]} size={[1.68, 0.014, 0.23]} color="#e6f1f5" />
        {CASE.map((c, i) => <group key={i} position={[-0.74 + i * 0.164, 0.1, 0]}><Box at={[0, 0, 0]} size={[0.125, 0.06, 0.17]} color={c} />{[-0.045, 0, 0.045].map((z) => <Box key={z} at={[0, 0.031, z]} size={[0.12, 0.003, 0.01]} color="#fff1ea" />)}</group>)}
        <mesh position={[0, 0.15, 0.12]}><planeGeometry args={[1.75, 0.2]} /><meshBasicMaterial color="#dff4ff" transparent opacity={0.16} depthWrite={false} /></mesh>
        <Box at={[0, 0.255, 0]} size={[1.76, 0.012, 0.26]} color="#cfe3ea" />{[-0.87, 0.87].map((x) => <Box key={x} at={[x, 0.15, 0]} size={[0.014, 0.2, 0.26]} color="#cfe3ea" />)}
      </group>)}
      {/* Soy sauce and pickled ginger */}
      <group position={[0.92, COUNTER, 0.1]}><Round at={[0, 0.05, 0]} r={0.042} h={0.1} color="#2b1c1a" /><Round at={[0, 0.11, 0]} r={0.022} r2={0.04} h={0.03} color="#c43d3f" />
        <Round at={[0.16, 0.04, 0]} r={0.06} h={0.08} color="#7a4a2c" /><Round at={[0.16, 0.085, 0]} r={0.063} h={0.014} color="#a8703f" /></group>
      {(world.pair ? [-0.28, 0.3] : [-0.02]).map((x) => <group key={x} position={[x, COUNTER, 0.26]}><Box at={[0, 0.008, 0]} size={[0.3, 0.012, 0.012]} color="#b5503c" /><Box at={[0, 0.008, 0.02]} size={[0.3, 0.012, 0.012]} color="#8f3a2c" /><Box at={[-0.13, 0.004, 0.01]} size={[0.03, 0.014, 0.06]} color="#547590" /></group>)}

      {world.agari && (world.pair ? [0.58, 0.72] : [0.6]).map((x) => <Tea key={x} x={x} />)}
      {Object.keys(world).filter((k) => k.startsWith('dish-') && world[k]).map((k) => <Stand key={k} dish={k} />)}
      {world.slip && <group position={[0.68, COUNTER + 0.008, 0.24]} rotation-y={-0.2}><Box at={[0, 0, 0]} size={[0.26, 0.014, 0.18]} color="#2b1c22" /><Box at={[0, 0.009, 0]} size={[0.2, 0.004, 0.12]} color="#fbf6e3" /></group>}
    </>
  )
}
export const DRAWN_SUSHI = new Set(Object.keys(LOOKS))
