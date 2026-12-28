import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { CORNERS } from '../game/ramen.ts'
import type { World } from '../game/types.ts'
import { Box, COUNTER, Round, Sign, Smoke } from './parts.tsx'
import * as signs from './signs.ts'

const SOUP_COLOUR: Record<string, string> = { shouyu: '#8a4a1c', miso: '#c9812f', tonkotsu: '#f0dcae', shio: '#e8c768', paitan: '#f7e9b4', gyokai: '#b98a58', niboshi: '#a88a4e' }
const bits = (n: number, spread: number, seed: number) => Array.from({ length: n }, (_, i) => {
  const a = i * 2.4 + seed, r = spread * Math.sqrt((i + 0.5) / n)
  return [Math.cos(a) * r, Math.sin(a) * r] as const
})
const Noodles = ({ y, r }: { y: number; r: number }) => <>{[0, 1, 2, 3, 4].map((i) => (
  <mesh key={i} position={[(i - 2) * r * 0.22, y, (i % 2) * r * 0.24]} rotation={[-Math.PI / 2, 0, i]}><torusGeometry args={[r * (0.34 + (i % 3) * 0.12), 0.006, 5, 14, 4.4]} /><meshLambertMaterial color={i % 2 ? '#f7dc8b' : '#efc965'} /></mesh>
))}</>

/** A bowl of ramen, with toppings that suit each soup. */
function Bowl({ soup, extra, garlic }: { soup: string; extra: World; garlic?: boolean }) {
  const top = 0.122
  return (
    <group position={[0, COUNTER, 0.02]}>
      <Round at={[0, 0.012, 0]} r={0.075} h={0.024} color="#fff8e7" sides={18} /><Round at={[0, 0.07, 0]} r={0.178} r2={0.09} h={0.1} color="#c8372d" sides={20} />
      <Round at={[0, 0.119, 0]} r={0.184} r2={0.178} h={0.012} color="#fff8e7" sides={20} /><Round at={[0, 0.121, 0]} r={0.166} h={0.012} color={SOUP_COLOUR[soup]} sides={20} />
      {Array.from({ length: 10 }, (_, i) => i * 0.63).map((a) => <group key={a} rotation-y={a}><Box at={[0, 0.1, 0.17]} size={[0.034, 0.008, 0.012]} color="#ffd166" /></group>)}
      <Noodles y={top + 0.008} r={0.13} />
      {/* Seaweed at the back, sliced pork at the front */}
      <group position={[0.085, top + 0.06, -0.1]} rotation={[-0.25, -0.4, 0]}><Box at={[0, 0, 0]} size={[0.1, 0.13, 0.005]} color="#1f3327" /></group>
      {[[-0.07, 0.045], [-0.015, 0.082]].map(([x, z], i) => <group key={i} position={[x, top + 0.016 + i * 0.008, z]} rotation={[0.14, i, 0.08]}>
        <Round at={[0, 0, 0]} r={0.053} h={0.012} color="#c47a63" sides={12} /><Round at={[0, 0.005, 0]} r={0.04} h={0.006} color="#eab8a2" sides={10} /><Round at={[0.008, 0.008, 0]} r={0.02} h={0.004} color="#c98270" sides={8} /></group>)}
      {/* Extra meat fans out along the right side of the bowl */}
      {[['bara', '#b8604c', '#f3cdbb'], ['katarosu', '#a8564a', '#dca393'], ['torichashu', '#ecd2b4', '#fbeedd']].map(([id, meat, fat]) => extra[id] && [0, 1, 2].map((i) => (
        <group key={id + i} position={[0.05 + i * 0.03, top + 0.022 + i * 0.007, 0.075 - i * 0.045]} rotation={[0.12, i * 0.5, -0.1]}>
          <Round at={[0, 0, 0]} r={0.05} h={0.012} color={meat} sides={id === 'bara' ? 5 : 11} /><Round at={[0, 0.007, 0]} r={id === 'bara' ? 0.034 : 0.026} h={0.003} color={fat} sides={id === 'bara' ? 5 : 9} />
        </group>)))}
      {extra.ajitama && [[0.075, 0.04], [0.105, -0.025]].map(([x, z], i) => <group key={i} position={[x, top + 0.02, z]}><Round at={[0, 0, 0]} r={0.034} r2={0.028} h={0.024} color="#f3e3c8" sides={12} /><Round at={[0, 0.012, 0]} r={0.02} h={0.005} color="#f08a24" sides={10} /></group>)}
      {bits(9, 0.05, 1).map(([x, z], i) => <Box key={i} at={[x - 0.05, top + 0.018, z - 0.055]} size={[0.012, 0.009, 0.012]} color={i % 3 ? '#6fae4a' : '#d8efb8'} />)}
      {soup === 'miso' && bits(12, 0.05, 4).map(([x, z], i) => <Box key={i} at={[x + 0.02, top + 0.018, z - 0.03]} size={[0.014, 0.014, 0.014]} color="#ffd23f" />)}
      {soup === 'tonkotsu' && bits(8, 0.055, 2).map(([x, z], i) => <Box key={i} at={[x + 0.02, top + 0.016, z - 0.03]} size={[0.035, 0.006, 0.007]} color="#33261f" />)}
      {soup === 'shouyu' && bits(5, 0.04, 3).map(([x, z], i) => <Box key={i} at={[x + 0.02, top + 0.016, z - 0.03]} size={[0.012, 0.012, 0.055]} color="#c08a3e" />)}
      {soup === 'gyokai' && <><Round at={[-0.03, top + 0.02, -0.04]} r={0.032} h={0.008} color="#fff8f0" sides={10} /><Round at={[-0.03, top + 0.025, -0.04]} r={0.014} h={0.004} color="#f08aa0" sides={8} /></>}
      {soup === 'niboshi' && [0, 1, 2].map((i) => <group key={i} position={[-0.02 + i * 0.03, top + 0.018, -0.04 + (i % 2) * 0.02]} rotation-y={0.5 + i * 0.4}><Box at={[0, 0, 0]} size={[0.055, 0.007, 0.012]} color="#7d8a99" /></group>)}
      {soup === 'paitan' && bits(7, 0.05, 5).map(([x, z], i) => <Box key={i} at={[x + 0.01, top + 0.016, z - 0.03]} size={[0.012, 0.006, 0.012]} color="#d9a441" />)}
      {soup === 'shio' && <Round at={[0.02, top + 0.02, -0.03]} r={0.03} h={0.008} color="#ffe24d" sides={10} />}
      {garlic && <><Round at={[-0.115, top + 0.018, -0.02]} r={0.012} r2={0.034} h={0.026} color="#fff6d8" sides={8} /><Box at={[-0.12, top + 0.03, -0.015]} size={[0.014, 0.01, 0.012]} color="#e9d79c" /></>}
      <Smoke at={[0, 0.16, -0.02]} size={0.42} />
    </group>
  )
}

/** Stands beside you by the door. Narrow screens get a smaller one, tucked by the staff. */
function TicketMachine({ world }: { world: World }) {
  const narrow = useThree((s) => s.size.width < s.size.height)
  const lit = Object.keys(CORNERS).find((c) => world[`lit-${c}`])
  const broths = Object.keys(world).filter((k) => k.startsWith('at-')).join()
  const front = useMemo(() => signs.machineFront(Object.fromEntries(broths.split(',').map((k) => k.split('-').slice(1))) as Record<string, string>, lit), [broths, lit])
  useEffect(() => () => front.dispose(), [front])
  return (
    <group position={narrow ? [0.2, 1.37, 0.45] : [0.7, 1.39, 0.35]} rotation-y={narrow ? -0.1 : -0.3} scale={narrow ? 0.31 : 0.75}>
      <Box at={[0, -0.12, -0.13]} size={[0.62, 1.16, 0.24]} color="#8f2820" /><Box at={[0, 0.48, -0.12]} size={[0.66, 0.05, 0.28]} color="#5e1a17" />
      <Sign at={[0, 0.09, -0.008]} size={[0.56, 0.7]} map={front} />
      <Box at={[0, -0.45, -0.005]} size={[0.56, 0.32, 0.012]} color="#c9d0da" />
      <Box at={[-0.15, -0.36, 0.004]} size={[0.18, 0.05, 0.014]} color="#2c3047" /><Box at={[-0.15, -0.345, 0.014]} size={[0.14, 0.012, 0.01]} color="#7ff0d0" glow />
      <Box at={[0.14, -0.36, 0.004]} size={[0.025, 0.06, 0.014]} color="#2c3047" /><Round at={[0.2, -0.36, 0.004]} r={0.016} h={0.02} color="#ffd166" />
      <Box at={[0, -0.51, 0.004]} size={[0.34, 0.12, 0.014]} color="#2c3047" />
      {world.tickets && [-0.07, 0.05].map((x, i) => <group key={x} position={[x, -0.52, 0.026]} rotation-z={i ? -0.15 : 0.1}><Box at={[0, 0, 0]} size={[0.1, 0.07, 0.006]} color={i ? '#ffc9c2' : '#ffe39a'} glow /><Box at={[0, 0.005, 0.004]} size={[0.06, 0.012, 0.002]} color="#33261f" glow /></group>)}
    </group>
  )
}

export function RamenRoom({ world }: { world: World }) {
  const t = useMemo(() => {
    const tiles = signs.kitchenTiles()
    tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(16, 4)
    const menu: [string, string, string][] = [['醤油', '850', '#ffe39a'], ['味噌', '950', '#fff8e7'], ['とんこつ', '900', '#ffe39a'], ['塩', '850', '#fff8e7'], ['餃子', '400', '#ffc9c2'], ['味玉', '120', '#fff8e7']]
    return { tiles, sign: signs.ramenSign(), menu: menu.map((m) => signs.strip(...m)) }
  }, [])
  const soup = Object.keys(SOUP_COLOUR).find((s) => world[s])
  return (
    <>
      <hemisphereLight args={['#fffaf0', '#a07a6a', 1.95]} />
      <directionalLight position={[-1.8, 4.2, 2.6]} intensity={1.9} color="#fff1d6" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.002} />
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#6b5a58" /></mesh>
      <mesh position={[0, 1.6, -2.1]} receiveShadow><planeGeometry args={[14, 3.2]} /><meshLambertMaterial map={t.tiles} /></mesh>
      <Box at={[0, 1.2, -2.08]} size={[14, 0.09, 0.02]} color="#c8372d" />
      <mesh position={[0, 2.85, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#8d8583" /></mesh>

      {/* Sign, then the steel hood over the stoves */}
      <Box at={[0, 2.46, -1.72]} size={[3.1, 0.42, 0.08]} color="#8f2820" /><Sign at={[0, 2.46, -1.67]} size={[3.0, 0.4125]} map={t.sign} />
      <Box at={[-1.5, 2.1, -1.8]} size={[1.9, 0.16, 0.6]} color="#b9c0c8" /><Box at={[-1.5, 2.01, -1.79]} size={[1.96, 0.04, 0.64]} color="#8d959f" />
      {[-2.1, -1.85, -1.6].map((x, i) => <group key={x} position={[x + 0.3, 1.99, -1.5]}><Box at={[0, -0.12, 0]} size={[0.014, 0.24, 0.014]} color="#8d959f" /><Round at={[0, -0.26, 0]} r={0.05} r2={0.03} h={0.05} color={i === 1 ? '#c9973f' : '#aab2bc'} sides={10} /></group>)}
      {t.menu.map((m, i) => <Sign key={i} at={[0.72 + i * 0.3, 1.78, -2.06]} size={[0.19, 0.82]} map={m} />)}

      {/* Stoves: two stock pots and the noodle boiler */}
      <Box at={[0, 0.45, -1.82]} size={[7, 0.9, 0.5]} color="#9aa2ac" /><Box at={[0, 0.92, -1.82]} size={[7.1, 0.05, 0.56]} color="#d5dbe0" />
      {[-1.95, -1.4].map((x, i) => <group key={x} position={[x, 0.945, -1.78]}>
        <Round at={[0, 0.02, 0]} r={0.17} h={0.03} color="#2c3047" /><Round at={[0, 0.22, 0]} r={0.22} h={0.38} color="#b9c0c8" sides={18} /><Round at={[0, 0.415, 0]} r={0.232} h={0.03} color="#e2e7ea" sides={18} />
        <Round at={[0, 0.424, 0]} r={0.2} h={0.02} color={i ? '#e9d3a0' : '#9a5a26'} sides={18} />
        {[-1, 1].map((s) => <Box key={s} at={[s * 0.24, 0.31, 0]} size={[0.05, 0.03, 0.1]} color="#8d959f" />)}
        <Smoke at={[0, 0.5, 0]} size={0.9} /></group>)}
      <group position={[-0.72, 0.945, -1.75]}>
        <Box at={[0, 0.13, 0]} size={[0.5, 0.26, 0.34]} color="#c5ccd2" /><Box at={[0, 0.262, 0]} size={[0.44, 0.01, 0.28]} color="#f3e8c8" />
        {[-0.13, 0.02, 0.17].map((x) => <group key={x} position={[x, 0.28, 0.02]} rotation-x={0.5}><Round at={[0, 0, 0]} r={0.055} r2={0.045} h={0.06} color="#8d959f" sides={10} /><Box at={[0, 0.06, 0.12]} size={[0.018, 0.018, 0.2]} color="#33261f" /></group>)}
      </group>
      {/* Stacked bowls and trays of fresh noodles */}
      {[0.85, 1.2, 1.55].map((x, i) => <group key={x} position={[x, 0.945, -1.8]}>{Array.from({ length: 4 + (i % 2) }, (_, k) => <group key={k} position={[0, 0.03 + k * 0.05, 0]}><Round at={[0, 0, 0]} r={0.15} r2={0.09} h={0.045} color={i === 1 ? '#33426b' : '#c8372d'} /><Round at={[0, 0.024, 0]} r={0.153} h={0.008} color="#fff8e7" /></group>)}</group>)}
      {[0, 1, 2].map((k) => <group key={k} position={[2.15, 0.98 + k * 0.11, -1.8]}><Box at={[0, 0, 0]} size={[0.62, 0.09, 0.36]} color={k % 2 ? '#e0b04a' : '#d39c35'} />{k === 2 && [-0.2, 0, 0.2].map((x) => <Round key={x} at={[x, 0.06, 0]} r={0.08} h={0.05} color="#f7dc8b" sides={9} />)}</group>)}

      {/* The counter, with a steel ledge where bowls are passed over */}
      <Box at={[0, COUNTER / 2 - 0.03, 0.02]} size={[7, COUNTER - 0.06, 0.6]} color="#5e1a17" />
      <Box at={[0, COUNTER - 0.025, 0.08]} size={[7, 0.05, 0.72]} color="#d9473a" /><Box at={[0, COUNTER - 0.025, 0.442]} size={[7, 0.052, 0.01]} color="#e2e7ea" />
      <Box at={[0, COUNTER + 0.05, -0.33]} size={[7, 0.1, 0.18]} color="#a8b0b9" /><Box at={[0, COUNTER + 0.11, -0.33]} size={[7.1, 0.02, 0.24]} color="#e2e7ea" />
      {/* Garlic, chilli oil, pepper and chopsticks */}
      <group position={[-1.0, COUNTER, -0.08]}>
        <Round at={[-0.16, 0.05, 0]} r={0.055} h={0.1} color="#fff6d8" /><Round at={[-0.16, 0.11, 0]} r={0.058} h={0.024} color="#c8372d" />
        <Round at={[-0.02, 0.055, 0.02]} r={0.034} h={0.11} color="#b3271a" /><Round at={[-0.02, 0.125, 0.02]} r={0.02} h={0.03} color="#33261f" />
        <Round at={[0.08, 0.045, 0.01]} r={0.03} h={0.09} color="#fffdf4" /><Round at={[0.08, 0.097, 0.01]} r={0.031} h={0.018} color="#4d4a55" />
        <Box at={[0.24, 0.035, 0]} size={[0.13, 0.07, 0.26]} color="#33261f" />{[-0.035, -0.01, 0.015, 0.04].map((x) => <Box key={x} at={[0.24 + x, 0.075, 0]} size={[0.01, 0.012, 0.23]} color="#e3b778" />)}
      </group>
      <group position={[1.02, COUNTER, -0.08]}>
        <Round at={[0, 0.12, 0]} r={0.075} r2={0.065} h={0.24} color="#a9d3e2" /><Round at={[0, 0.25, 0]} r={0.078} h={0.025} color="#4d6f94" /><Box at={[0.095, 0.14, 0]} size={[0.02, 0.15, 0.03]} color="#4d6f94" />
        {[0.24, 0.35].map((x) => <group key={x}>{[0, 1, 2].map((k) => <Round key={k} at={[x, 0.03 + k * 0.045, 0]} r={0.04} r2={0.034} h={0.04} color={k % 2 ? '#c4dfe8' : '#dcecf1'} sides={10} />)}</group>)}
      </group>

      {/* What is in front of you */}
      {world.water && <group position={[0.42, COUNTER, 0.0]}><Round at={[0, 0.055, 0]} r={0.042} r2={0.035} h={0.11} color="#bfe0ec" /><Round at={[0, 0.108, 0]} r={0.036} h={0.008} color="#eefaff" /></group>}
      {!world.machine && world.tickets && [-0.12, 0.05].map((x, i) => <group key={x} position={[x, COUNTER + 0.124, -0.3]} rotation-y={i ? -0.2 : 0.15}><Box at={[0, 0, 0]} size={[0.14, 0.006, 0.09]} color={i ? '#ffc9c2' : '#ffe39a'} /><Box at={[0, 0.004, 0]} size={[0.08, 0.003, 0.014]} color="#33261f" /></group>)}
      {!world.machine && <group position={[0, COUNTER, 0.3]}><Box at={[0, 0.006, 0]} size={[0.3, 0.012, 0.012]} color="#e3b778" /><Box at={[0, 0.006, 0.018]} size={[0.3, 0.012, 0.012]} color="#c99655" /></group>}
      {soup && <Bowl soup={soup} extra={world} garlic={world.garlic} />}
      {world.rice && <group position={[-0.36, COUNTER, 0.1]}><Round at={[0, 0.03, 0]} r={0.078} r2={0.045} h={0.06} color="#33426b" /><mesh position={[0, 0.055, 0]} scale={[1, 0.55, 1]} castShadow><sphereGeometry args={[0.068, 12, 8]} /><meshLambertMaterial color="#fffdf6" /></mesh></group>}
      {world.bib && <group position={[-0.62, COUNTER + 0.006, 0.14]} rotation-y={0.2}><Box at={[0, 0, 0]} size={[0.17, 0.012, 0.13]} color="#fffdf6" /><Box at={[0, 0.008, 0]} size={[0.06, 0.003, 0.05]} color="#d9473a" /></group>}
      {world.kaedama && <group position={[0.34, COUNTER, 0.16]}><Round at={[0, 0.012, 0]} r={0.1} r2={0.06} h={0.024} color="#fff8e7" sides={16} /><Round at={[0, 0.036, 0]} r={0.06} r2={0.075} h={0.03} color="#f3d27a" sides={11} /><Noodles y={0.054} r={0.075} /></group>}
      {world.machine && <TicketMachine world={world} />}
    </>
  )
}
