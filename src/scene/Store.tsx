import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { World } from '../game/types.ts'
import { Box, COUNTER, Kit, Round, Sign, type At } from './parts.tsx'
import * as signs from './signs.ts'

/** A folded garment, seen from the front of the counter. */
const Folded = ({ at, color, trim, w = 0.34 }: { at: At; color: string; trim: string; w?: number }) => (
  <group position={at}>
    <Box at={[0, 0.016, 0]} size={[w, 0.032, 0.26]} color={color} /><Box at={[0, 0.042, -0.005]} size={[w - 0.02, 0.022, 0.24]} color={color} />
    <Box at={[0, 0.055, -0.085]} size={[0.13, 0.008, 0.05]} color={trim} /><Box at={[0, 0.055, 0.03]} size={[0.012, 0.006, 0.17]} color={trim} />
  </group>
)
const Cup = ({ at, color }: { at: At; color: string }) => (
  <group position={at}><Round at={[0, 0.055, 0]} r={0.05} r2={0.042} h={0.11} color={color} /><Round at={[0, 0.075, 0]} r={0.0505} h={0.018} color="#fff8e7" /><Round at={[0, 0.108, 0]} r={0.042} h={0.006} color="#3c3a45" /></group>
)
/** A shirt on a hanger, side-on to the wall. */
const Hung = ({ at, color, trim }: { at: At; color: string; trim: string }) => (
  <group position={at}>
    <Box at={[0, 0.06, 0]} size={[0.012, 0.1, 0.012]} color="#8d959f" /><Box at={[0, -0.3, 0]} size={[0.3, 0.6, 0.05]} color={color} />
    {[-1, 1].map((s) => <group key={s} position={[s * 0.18, -0.12, 0]} rotation-z={s * 0.35}><Box at={[0, 0, 0]} size={[0.11, 0.26, 0.05]} color={color} /></group>)}
    <Box at={[0, -0.02, 0.027]} size={[0.11, 0.05, 0.004]} color={trim} /><Box at={[0, -0.32, 0.027]} size={[0.3, 0.035, 0.004]} color={trim} />
  </group>
)
const STACKS: [string, string][] = [['#27406e', '#fff8e7'], ['#d9a441', '#fff8e7'], ['#b5503c', '#ffe3c4'], ['#e8dcc4', '#8a6b4d'], ['#5f7f5a', '#fff8e7'], ['#8f5f74', '#ffe3c4']]

const GIFTS: Record<string, React.ReactNode> = {
  tenugui: <><Box at={[0, 0.02, 0]} size={[0.2, 0.04, 0.14]} color="#dfe9ee" />{[-0.06, 0, 0.06].map((x) => <Box key={x} at={[x, 0.041, 0]} size={[0.024, 0.003, 0.14]} color="#3465b8" />)}<Box at={[0, 0.022, 0]} size={[0.204, 0.03, 0.03]} color="#fff8e7" /></>,
  furoshiki: <><Box at={[0, 0.05, 0]} size={[0.18, 0.1, 0.15]} color="#7a4a8a" />{[-1, 1].map((s) => <group key={s} position={[s * 0.035, 0.125, 0]} rotation-z={s * 0.7}><Box at={[0, 0, 0]} size={[0.09, 0.035, 0.045]} color="#8f5fa0" /></group>)}<Box at={[0, 0.108, 0]} size={[0.035, 0.03, 0.04]} color="#5f3570" />{[-0.05, 0.05].map((x) => <Box key={x} at={[x, 0.05, 0.076]} size={[0.025, 0.025, 0.003]} color="#f3dfb8" />)}</>,
  hashioki: <>{['#5f9c86', '#e98fa4', '#d9a441'].map((c, i) => <group key={c} position={[-0.07 + i * 0.07, 0, 0]}><Box at={[0, 0.012, 0]} size={[0.045, 0.024, 0.08]} color={c} /><Box at={[0, 0.026, 0]} size={[0.045, 0.006, 0.03]} color="#fff8e7" /></group>)}</>,
  fuurin: <><Box at={[0, 0.17, -0.02]} size={[0.012, 0.34, 0.012]} color="#8a5d39" /><Box at={[0, 0.01, -0.02]} size={[0.12, 0.02, 0.1]} color="#8a5d39" /><Box at={[0, 0.335, 0.015]} size={[0.012, 0.012, 0.08]} color="#8a5d39" /><mesh position={[0, 0.24, 0.045]}><sphereGeometry args={[0.055, 10, 7, 0, Math.PI * 2, 0, 1.9]} /><meshLambertMaterial color="#a9dbe8" /></mesh><Box at={[0.02, 0.25, 0.094]} size={[0.025, 0.02, 0.006]} color="#e2442f" /><Box at={[0, 0.1, 0.045]} size={[0.04, 0.12, 0.004]} color="#fff8e7" /></>,
  daruma: <><mesh position={[0, 0.085, 0]} scale={[1, 0.98, 0.95]} castShadow><sphereGeometry args={[0.088, 12, 9]} /><meshLambertMaterial color="#d12f2f" /></mesh><Box at={[0, 0.1, 0.066]} size={[0.1, 0.07, 0.03]} color="#ffe9d0" />{[-0.024, 0.024].map((x) => <Box key={x} at={[x, 0.108, 0.083]} size={[0.022, 0.022, 0.004]} color={x < 0 ? '#221c33' : '#ffffff'} />)}<Box at={[0, 0.132, 0.082]} size={[0.09, 0.01, 0.006]} color="#221c33" /><Box at={[0, 0.045, 0.08]} size={[0.03, 0.035, 0.012]} color="#ffd166" /></>,
  kokeshi: <><Round at={[0, 0.08, 0]} r={0.036} r2={0.045} h={0.16} color="#f1dcb4" /><Round at={[0, 0.07, 0]} r={0.0405} r2={0.044} h={0.05} color="#c8372d" /><mesh position={[0, 0.205, 0]} castShadow><sphereGeometry args={[0.056, 11, 8]} /><meshLambertMaterial color="#f6e4c2" /></mesh><mesh position={[0, 0.216, -0.004]}><sphereGeometry args={[0.057, 11, 5, 0, Math.PI * 2, 0, 1.15]} /><meshLambertMaterial color="#221c33" /></mesh>{[-0.018, 0.018].map((x) => <Box key={x} at={[x, 0.2, 0.053]} size={[0.014, 0.004, 0.006]} color="#221c33" />)}<Box at={[0, 0.184, 0.053]} size={[0.01, 0.005, 0.006]} color="#c8372d" /></>,
}

export function StoreRoom({ world, display }: { world: World; display: string }) {
  const t = useMemo(() => {
    const floor = signs.wood('#b98a5c', '#8f6540', '#dbb283'), shelf = signs.wood('#a87648', '#7d5332', '#c9986a')
    for (const m of [floor, shelf]) m.wrapS = m.wrapT = THREE.RepeatWrapping
    floor.repeat.set(9, 12); shelf.repeat.set(5, 1)
    return { floor, shelf, sign: signs.storeSign(), room: signs.fittingSign(), tax: signs.taxFreeSign() }
  }, [])
  const screen = useMemo(() => signs.screen(display), [display])
  useEffect(() => () => screen.dispose(), [screen])
  const ribbon = world.red ? '#d13a3a' : world.blue ? '#3465b8' : undefined
  return (
    <>
      <hemisphereLight args={['#fff8ea', '#a0846a', 1.95]} />
      <directionalLight position={[-2, 4.2, 2.6]} intensity={1.9} color="#fff0d2" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.002} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[14, 10]} /><meshLambertMaterial map={t.floor} /></mesh>
      <mesh position={[0, 1.6, -2.1]} receiveShadow><planeGeometry args={[14, 3.2]} /><meshLambertMaterial color="#e9e0cc" /></mesh>
      <mesh position={[0, 2.8, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#cdbfa6" /></mesh>
      {[-1.9, 0, 1.9].map((x) => <group key={x} position={[x, 2.62, -0.95]}><Box at={[0, 0.1, 0]} size={[0.015, 0.2, 0.015]} color="#3c3a45" /><Round at={[0, -0.04, 0]} r={0.05} r2={0.14} h={0.1} color="#27406e" /><Box at={[0, -0.095, 0]} size={[0.1, 0.015, 0.1]} color="#fff3c4" glow /></group>)}
      <Box at={[0, 2.38, -2.0]} size={[2.5, 0.36, 0.08]} color="#27406e" /><Sign at={[0, 2.38, -1.95]} size={[2.4, 0.3]} map={t.sign} />

      {/* Fitting room, curtain half drawn */}
      <group position={[-2.35, 0, -1.75]}>
        <Box at={[0, 1.0, -0.2]} size={[1.0, 2.0, 0.04]} color="#c9b48e" /><Box at={[0.12, 1.08, -0.17]} size={[0.4, 1.4, 0.02]} color="#bcd7de" />
        {[-0.53, 0.53].map((x) => <Box key={x} at={[x, 1.05, 0]} size={[0.07, 2.1, 0.46]} color="#8a5d39" />)}<Box at={[0, 2.08, 0.14]} size={[1.14, 0.1, 0.2]} color="#8a5d39" />
        {Array.from({ length: 6 }, (_, i) => <Box key={i} at={[-0.46 + i * 0.085, 1.05, 0.18 + (i % 2) * 0.03]} size={[0.085, 1.9, 0.04]} color={i % 2 ? '#b5503c' : '#9c4030'} />)}
        <Sign at={[0, 2.08, 0.245]} size={[0.62, 0.155]} map={t.room} />
      </group>
      {/* Clothes rail */}
      <Box at={[-1.08, 1.98, -1.85]} size={[1.3, 0.025, 0.025]} color="#6d6a73" />
      {STACKS.slice(0, 3).map(([c, trim], i) => <Hung key={c} at={[-1.46 + i * 0.42, 1.88, -1.83]} color={c} trim={trim} />)}
      {/* Shelves of folded clothes and cups */}
      <Box at={[1.95, 1.05, -2.06]} size={[2.5, 2.0, 0.03]} color="#d9c7a3" />
      {[0.98, 1.4, 1.82].map((y, row) => <group key={y} position={[1.95, y, -1.88]}>
        <Box at={[0, -0.02, 0]} size={[2.5, 0.04, 0.36]} map={t.shelf} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = -1.0 + i * 0.4, [c, trim] = STACKS[(i + row * 2) % 6]
          return row === 1 && i % 2 ? <group key={i}><Cup at={[x - 0.07, 0, 0.05]} color={c} /><Cup at={[x + 0.07, 0, 0.03]} color={trim} /></group>
            : <group key={i}>{[0, 1, 2].map((k) => <Box key={k} at={[x, 0.03 + k * 0.055, 0.03]} size={[0.3, 0.05, 0.24]} color={k === 1 ? trim : c} />)}</group>
        })}
      </group>)}
      <Box at={[0, 0.45, -1.88]} size={[7, 0.9, 0.4]} color="#8a5d39" />

      {/* Counter */}
      <Box at={[0, COUNTER / 2 - 0.02, 0]} size={[4.8, COUNTER - 0.04, 0.62]} color="#8a5d39" />
      <Box at={[0, COUNTER - 0.02, 0]} size={[4.9, 0.04, 0.74]} map={t.shelf} />
      <Box at={[0.02, COUNTER + 0.004, 0.08]} size={[1.0, 0.01, 0.42]} color="#27406e" />
      <Kit name="shop/cash-register" at={[1.12, COUNTER, -0.12]} size={0.62} turn={Math.PI} />
      <Box at={[0.72, COUNTER + 0.13, -0.02]} size={[0.03, 0.2, 0.03]} color="#3c3a45" /><Box at={[0.72, COUNTER + 0.27, -0.02]} size={[0.3, 0.2, 0.03]} color="#2c3047" />
      <Sign at={[0.72, COUNTER + 0.27, 0]} size={[0.26, 0.165]} map={screen} />
      {/* Tax-free sign, ribbon reels and a pot of pens */}
      <group position={[-1.22, COUNTER, -0.02]} rotation-y={0.25}><Box at={[0, 0.15, 0]} size={[0.38, 0.3, 0.02]} color="#8a5d39" /><Sign at={[0, 0.15, 0.012]} size={[0.34, 0.255]} map={t.tax} /></group>
      {['#d13a3a', '#3465b8'].map((c, i) => <group key={c} position={[-0.8 + i * 0.13, COUNTER + 0.055, -0.14]} rotation-x={Math.PI / 2}><Round at={[0, 0, 0]} r={0.055} h={0.05} color={c} /><Round at={[0, 0.026, 0]} r={0.02} h={0.006} color="#fff8e7" /></group>)}

      {/* What you are buying, or the box it was wrapped in */}
      {world.gift ? <group position={[-0.12, COUNTER + 0.01, 0.08]} rotation-y={0.12}>
        <Box at={[0, 0.07, 0]} size={[0.36, 0.14, 0.26]} color="#fff3dc" /><Box at={[0, 0.135, 0]} size={[0.375, 0.04, 0.275]} color="#f3dfb8" />
        {ribbon && <><Box at={[0, 0.079, 0]} size={[0.045, 0.16, 0.282]} color={ribbon} /><Box at={[0, 0.079, 0]} size={[0.382, 0.16, 0.04]} color={ribbon} />
          {[-1, 1].map((s) => <group key={s} position={[s * 0.05, 0.185, 0]} rotation-z={s * 0.5}><Box at={[0, 0, 0]} size={[0.1, 0.05, 0.045]} color={ribbon} /></group>)}<Box at={[0, 0.175, 0]} size={[0.035, 0.04, 0.05]} color="#fff8e7" /></>}
      </group> : <>
        {world.shirt && <><Folded at={[-0.16, COUNTER + 0.01, 0.08]} color="#fff8e7" trim="#c8372d" /><Folded at={[0.2, COUNTER + 0.01, 0.12]} color="#d9a441" trim="#27406e" w={0.13} /></>}
        {world.knit && <><Folded at={[-0.16, COUNTER + 0.01, 0.08]} color="#b5503c" trim="#ffe3c4" /><Folded at={[0.2, COUNTER + 0.01, 0.12]} color="#dfe9ee" trim="#3465b8" w={0.16} /></>}
        {world.yukata && <><Folded at={[-0.16, COUNTER + 0.01, 0.08]} color="#2f4a86" trim="#e98fa4" />
          {[-2, -1, 0, 1, 2].map((i) => <group key={i} position={[0.22, COUNTER + 0.02 + (i + 2) * 0.002, 0.2]} rotation-y={-i * 0.3}><Box at={[0, 0, -0.1]} size={[0.055, 0.008, 0.18]} color={i % 2 ? '#fff8e7' : '#e98fa4'} /></group>)}</>}
        {world.cups && <><Cup at={[-0.24, COUNTER + 0.01, 0.06]} color="#4f7fa8" /><Cup at={[-0.1, COUNTER + 0.01, 0.09]} color="#c06a52" />
          <group position={[0.14, COUNTER + 0.02, 0.1]} rotation-y={1.2}><Box at={[0, 0, 0]} size={[0.3, 0.02, 0.05]} color="#fff3dc" />{[-0.01, 0.012].map((z) => <Box key={z} at={[0, 0.014, z]} size={[0.26, 0.01, 0.01]} color="#8f2820" />)}</group></>}
      </>}
      {Object.keys(GIFTS).filter((id) => world[`buy-${id}`]).map((id) => <group key={id} position={[-0.8, COUNTER, 0.17]} rotation-y={0.15}>{GIFTS[id]}</group>)}
      {world.passport && <group position={[-0.5, COUNTER + 0.02, 0.18]} rotation-y={-0.2}><Box at={[0, 0, 0]} size={[0.13, 0.016, 0.17]} color="#1f3a5f" /><Box at={[0, 0.009, -0.01]} size={[0.045, 0.003, 0.045]} color="#ffd166" /><Box at={[0, 0.009, 0.05]} size={[0.07, 0.003, 0.012]} color="#ffd166" /></group>}
      {world.bag && <group position={[0.44, COUNTER + 0.01, 0.08]} rotation-y={-0.25}><Box at={[0, 0.16, 0]} size={[0.26, 0.32, 0.12]} color="#d8b182" /><Box at={[0, 0.17, 0.062]} size={[0.12, 0.09, 0.003]} color="#27406e" />
        {[-0.05, 0.05].map((x) => <Box key={x} at={[x, 0.36, 0.04]} size={[0.012, 0.09, 0.012]} color="#8a5d39" />)}<Box at={[0, 0.405, 0.04]} size={[0.112, 0.012, 0.012]} color="#8a5d39" /></group>}
      {world.cash && <group position={[-0.5, COUNTER + 0.015, 0.2]}><Box at={[0, 0, 0]} size={[0.26, 0.02, 0.17]} color="#17938c" /><Box at={[0, 0.013, 0]} size={[0.18, 0.004, 0.08]} color="#dfe3c8" /></group>}
      {world.card && <group position={[-0.5, COUNTER + 0.03, 0.18]} rotation-y={0.2}><Box at={[0, 0, 0]} size={[0.14, 0.06, 0.22]} color="#2c3047" /><Box at={[0, 0.033, -0.05]} size={[0.1, 0.008, 0.07]} color="#7ff0d0" glow /><Box at={[0, 0.02, 0.13]} size={[0.09, 0.008, 0.09]} color="#ffd166" /></group>}
    </>
  )
}
