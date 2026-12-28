import { useMemo } from 'react'
import * as THREE from 'three'
import type { StaffId, World } from '../game/types.ts'
import { Box, COUNTER, Round, Sign, Smoke, type At } from './parts.tsx'
import * as signs from './signs.ts'

type Spot = { wall: [string, string, string]; floor: string; table: [string, string, string]; front: string; sky: [string, string]; light: string; sign: [string, string, string] }
const SPOTS: Record<string, Spot> = {
  kota: { wall: ['#7fa6a0', '#6b928c', '#94b8b2'], floor: '#8a6a4a', table: ['#d2a56c', '#b0844e', '#e4bf8c'], front: '#8f6540', sky: ['#9fd3f0', '#e9f7ff'], light: '#fff6e0', sign: ['ゲストハウス', '#fff8e7', '#0f746f'] },
  aoi: { wall: ['#e8d3bd', '#d6bda3', '#f4e4d2'], floor: '#a87a54', table: ['#f1e6d4', '#d9c9b0', '#fffaf0'], front: '#b98a68', sky: ['#cfe8d2', '#fbfff2'], light: '#fff8ea', sign: ['喫茶 まちかど', '#5a3a35', '#ffe3c4'] },
  yumi: { wall: ['#5a3a44', '#472d36', '#6d4752'], floor: '#3a2a30', table: ['#b5784a', '#8f5a34', '#cf9566'], front: '#6b2f38', sky: ['#1d2340', '#4a3a6e'], light: '#ffd6b0', sign: ['立ち飲み', '#b3273a', '#ffe9b8'] },
  master: { wall: ['#3d4a44', '#2f3a36', '#4d5c55'], floor: '#2a2422', table: ['#6b4230', '#523023', '#875a42'], front: '#3a231c', sky: ['#141a30', '#2a3358'], light: '#ffd9a0', sign: ['BAR くろさわ', '#1f2a2a', '#ffd166'] },
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const Mug = ({ at, color, inside }: { at: At; color: string; inside: string }) => <group position={at}><Round at={[0, 0.05, 0]} r={0.05} r2={0.045} h={0.1} color={color} /><Round at={[0, 0.099, 0]} r={0.041} h={0.006} color={inside} /><Box at={[0.062, 0.05, 0]} size={[0.02, 0.055, 0.014]} color={color} /></group>
const Glass = ({ at, drink, ice }: { at: At; drink: string; ice?: boolean }) => <group position={at}><Round at={[0, 0.08, 0]} r={0.042} r2={0.036} h={0.15} color={drink} /><Round at={[0, 0.162, 0]} r={0.044} r2={0.042} h={0.016} color="#e4f1f5" />{ice && <Box at={[0.008, 0.168, 0]} size={[0.034, 0.024, 0.034]} color="#f3fbff" />}</group>
const Plant = ({ at }: { at: At }) => <group position={at}><Round at={[0, 0.12, 0]} r={0.12} r2={0.09} h={0.24} color="#c8744a" />{range(9).map((i) => <group key={i} position={[0, 0.3, 0]} rotation={[0.5 + (i % 3) * 0.2, i * 0.7, 0]}><Box at={[0, 0.16, 0]} size={[0.07, 0.34, 0.012]} color={i % 2 ? '#4f8a4a' : '#6fae5a'} /></group>)}</group>
const Bottles = ({ at, n }: { at: At; n: number }) => <group position={at}><Box at={[(n - 1) * 0.085, -0.02, 0]} size={[n * 0.17 + 0.1, 0.04, 0.24]} color="#8a5230" />{range(n).map((i) => <group key={i} position={[i * 0.17, 0, 0]}><Round at={[0, 0.12, 0]} r={0.05} h={0.24} color={['#3d6b4a', '#8a4a22', '#2f4a86', '#c98a35', '#7a2b3a'][i % 5]} /><Round at={[0, 0.28, 0]} r={0.018} h={0.08} color="#e2c25a" /><Box at={[0, 0.11, 0.05]} size={[0.06, 0.09, 0.006]} color="#fff8e7" /></group>)}</group>
const Cat = ({ at }: { at: At }) => <group position={at} rotation-y={-0.4}>
  <mesh position={[0, 0.09, 0]} scale={[1.35, 0.8, 0.9]} castShadow><sphereGeometry args={[0.12, 10, 8]} /><meshLambertMaterial color="#e9a04c" /></mesh><mesh position={[-0.15, 0.16, 0.03]} castShadow><sphereGeometry args={[0.075, 9, 7]} /><meshLambertMaterial color="#f0ad5c" /></mesh>
  {[-0.04, 0.04].map((z) => <mesh key={z} position={[-0.155, 0.235, 0.03 + z]}><coneGeometry args={[0.024, 0.05, 4]} /><meshLambertMaterial color="#d98a35" /></mesh>)}{[0.0, 0.055].map((z) => <Box key={z} at={[-0.217, 0.168, 0.0 + z]} size={[0.008, 0.006, 0.02]} color="#2b1c22" />)}
  {[-0.05, 0.02, 0.09].map((x) => <Box key={x} at={[x, 0.182, 0]} size={[0.022, 0.01, 0.12]} color="#b86a24" />)}<group position={[0.17, 0.05, 0.05]} rotation-y={0.8}><Box at={[0, 0, 0]} size={[0.18, 0.035, 0.035]} color="#d98a35" /></group></group>

/** One small table for two, dressed differently for each person. */
export function MeetRoom({ who, world }: { who: StaffId; world: World }) {
  const s = SPOTS[who] ?? SPOTS.kota
  const t = useMemo(() => {
    const wall = signs.wood(...s.wall), table = signs.wood(...s.table)
    for (const m of [wall, table]) m.wrapS = m.wrapT = THREE.RepeatWrapping
    wall.repeat.set(5, 4); table.repeat.set(4, 1)
    return { wall, table, sign: signs.nameSign(...s.sign), view: signs.view(...s.sky, who === 'yumi' || who === 'master') }
  }, [s, who])
  const night = who === 'yumi' || who === 'master', up = world.cheers ? 0.09 : 0
  return (
    <>
      <hemisphereLight args={[s.light, '#80685a', night ? 1.7 : 2]} />
      <directionalLight position={[-1.8, 4.2, 2.6]} intensity={1.8} color={s.light} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.002} />
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color={s.floor} /></mesh>
      <mesh position={[0, 1.6, -2.1]} receiveShadow><planeGeometry args={[14, 3.2]} /><meshLambertMaterial map={t.wall} /></mesh>
      <mesh position={[0, 2.8, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color={s.wall[1]} /></mesh>
      <Box at={[0, 2.4, -2.02]} size={[1.9, 0.38, 0.06]} color={s.sign[1]} /><Sign at={[0, 2.4, -1.985]} size={[1.8, 0.3]} map={t.sign} />
      {/* Window */}
      <Box at={[-1.65, 1.72, -2.07]} size={[1.42, 1.12, 0.05]} color="#fff8e7" /><Sign at={[-1.65, 1.72, -2.04]} size={[1.3, 1.0]} map={t.view} /><Box at={[-1.65, 1.72, -2.02]} size={[0.04, 1.0, 0.03]} color="#fff8e7" /><Box at={[-1.65, 1.72, -2.02]} size={[1.3, 0.04, 0.03]} color="#fff8e7" />
      <Box at={[0, 0.42, -1.85]} size={[7, 0.84, 0.44]} color={s.front} /><Box at={[0, 0.86, -1.85]} size={[7.1, 0.05, 0.5]} color={s.table[0]} />

      {who === 'kota' && <>
        <Plant at={[-2.55, 0.88, -1.8]} />
        {['#c8372d', '#ffd166', '#3465b8', '#5f7f5a', '#e98f5a', '#8f5f74', '#17938c'].map((c, i) => <Box key={c} at={[1.05 + i * 0.09, 1.0 + (i % 3) * 0.01, -1.8]} size={[0.07, 0.24 + (i % 3) * 0.03, 0.2]} color={c} />)}
        <group position={[2.15, 0.9, -1.75]}><Box at={[0, 0.25, 0]} size={[0.42, 0.5, 0.24]} color="#d9693a" /><Box at={[0, 0.16, 0.13]} size={[0.3, 0.2, 0.06]} color="#b5502a" /><Box at={[0, 0.54, 0]} size={[0.14, 0.05, 0.05]} color="#5e2f1b" /></group>
        {[1.2, 1.55, 1.9].map((x, i) => <Box key={x} at={[x, 1.85 - (i % 2) * 0.1, -2.05]} size={[0.26, 0.34, 0.02]} color={['#fff8e7', '#ffd9a0', '#cfe6f5'][i]} />)}
        <Mug at={[0.34, COUNTER, 0.05]} color="#fff8e7" inside="#9db04a" /><Mug at={[-0.36, COUNTER, -0.1]} color="#3465b8" inside="#9db04a" />
        <group position={[-0.72, COUNTER + 0.008, 0.08]} rotation-y={0.3}><Box at={[0, 0, 0]} size={[0.34, 0.012, 0.24]} color="#f3ead6" /><Box at={[-0.05, 0.008, 0]} size={[0.012, 0.004, 0.2]} color="#c8372d" /><Box at={[0.06, 0.008, 0.02]} size={[0.14, 0.004, 0.012]} color="#17938c" /></group></>}
      {who === 'aoi' && <>
        {[0.95, 1.4].map((y) => <group key={y} position={[1.75, y, -1.86]}><Box at={[0, -0.02, 0]} size={[1.5, 0.04, 0.3]} color="#a87a54" />{range(5).map((i) => <Round key={i} at={[-0.6 + i * 0.3, 0.09, 0]} r={0.08} h={0.18} color={['#fff8e7', '#d9a441', '#b98a68'][(i + (y > 1 ? 1 : 0)) % 3]} />)}</group>)}
        <Plant at={[-2.6, 0.88, -1.8]} />
        <group position={[-0.72, COUNTER, 0.04]} rotation-y={0.35}><Box at={[0, 0.016, 0]} size={[0.2, 0.032, 0.28]} color="#33528f" /><Box at={[0.005, 0.02, 0]} size={[0.196, 0.022, 0.27]} color="#fff8e7" /><Box at={[0, 0.036, 0]} size={[0.2, 0.006, 0.28]} color="#33528f" /></group>
        <Mug at={[0.34, COUNTER, 0.05]} color="#fff8e7" inside="#5a3420" /><Mug at={[-0.36, COUNTER, -0.1]} color="#f0b8b0" inside="#c99a6a" />
        <group position={[0.7, COUNTER, 0.02]}><Round at={[0, 0.008, 0]} r={0.12} r2={0.09} h={0.016} color="#fffdf6" /><Box at={[0, 0.05, 0]} size={[0.13, 0.07, 0.09]} color="#fbe9b8" /><Box at={[0, 0.088, 0]} size={[0.13, 0.012, 0.09]} color="#fff8f0" /><Round at={[0, 0.11, 0]} r={0.018} h={0.034} color="#d13a3a" /></group></>}
      {who === 'yumi' && <>
        <Bottles at={[1.05, 0.91, -1.82]} n={8} /><Bottles at={[1.05, 1.42, -1.86]} n={8} />
        {[-2.3, -1.4, 1.4, 2.3].map((x, i) => <group key={x} position={[x, 2.42, -0.95]}><Round at={[0, 0, 0]} r={0.12} h={0.24} color={i % 2 ? '#ffd166' : '#e2442f'} />{[-0.13, 0.13].map((y) => <Round key={y} at={[0, y, 0]} r={0.09} h={0.03} color="#2b1c22" />)}</group>)}
        <Glass at={[0.34, COUNTER + up, 0.03]} drink="#f2a51f" ice /><Glass at={[-0.36, COUNTER + up, -0.1]} drink="#e8e2a0" ice />
        <group position={[0.74, COUNTER, 0.04]}><Round at={[0, 0.012, 0]} r={0.12} r2={0.08} h={0.024} color="#33426b" />{range(9).map((i) => <Box key={i} at={[Math.cos(i * 2.4) * 0.06, 0.035 + (i % 3) * 0.01, Math.sin(i * 2.4) * 0.05]} size={[0.05, 0.02, 0.018]} color={i % 2 ? '#7cb04a' : '#8fc25a'} />)}</group></>}
      {who === 'master' && <>
        <Bottles at={[1.05, 0.91, -1.82]} n={9} /><Bottles at={[1.05, 1.42, -1.86]} n={9} /><Cat at={[1.2, COUNTER, -0.12]} />
        {[-0.95, 0.95].map((x) => <group key={x} position={[x, 2.35, -0.9]}><Box at={[0, 0.2, 0]} size={[0.012, 0.4, 0.012]} color="#1f1a18" /><Round at={[0, -0.02, 0]} r={0.05} r2={0.15} h={0.12} color="#2f6b58" /><Box at={[0, -0.085, 0]} size={[0.12, 0.014, 0.12]} color="#ffe0a0" glow /></group>)}
        <Glass at={[0.34, COUNTER + up, 0.03]} drink="#c9812f" ice /><Glass at={[-0.32, COUNTER + up, -0.12]} drink="#c9812f" ice />
        <group position={[0.74, COUNTER, 0.03]}><Round at={[0, 0.03, 0]} r={0.09} r2={0.05} h={0.06} color="#5b3426" />{range(8).map((i) => <Box key={i} at={[Math.cos(i * 2.4) * 0.045, 0.066, Math.sin(i * 2.4) * 0.045]} size={[0.026, 0.018, 0.02]} color={i % 2 ? '#d9a45c' : '#c08a42'} />)}</group></>}
      {!night && <Smoke at={[0.34, COUNTER + 0.14, 0.05]} size={0.22} />}
      <Box at={[0, COUNTER / 2 - 0.03, 0.02]} size={[night ? 7 : 2.6, COUNTER - 0.06, 0.5]} color={s.front} /><Box at={[0, COUNTER - 0.025, 0.06]} size={[night ? 7 : 2.8, 0.05, 0.72]} map={t.table} />
    </>
  )
}
