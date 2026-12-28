import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { Good } from '../game/konbini.ts'
import type { World } from '../game/types.ts'
import { Box, COUNTER, Kit, Sign, Snack } from './parts.tsx'
import * as signs from './signs.ts'

const SHELF = ['edamame', 'ramen-spicy', 'purin-sando', 'cup-curry', 'parfait', 'ramen-seafood', 'tiramisu']
const ON_COUNTER: Record<Good, (x: number) => React.ReactNode> = {
  bento: (x) => <Kit key="bento" name="food/styrofoam-dinner" at={[x, COUNTER + 0.045, 0.06]} size={0.3} turn={0.25} />,
  tea: (x) => <Kit key="tea" name="food/soda-bottle" at={[x, COUNTER, 0]} size={0.42} />,
  onigiri: (x) => <Snack key="onigiri" name="onigiri" at={[x, COUNTER, 0.05]} size={0.15} turn={0.2} />,
  ramen: (x) => <Snack key="ramen" name="ramen-seafood" at={[x, COUNTER, 0]} size={0.17} turn={-0.3} />,
  nikuman: (x) => <Snack key="nikuman" name="nikuman" at={[x, COUNTER, 0.02]} size={0.24} turn={0.1} tilt={1.1} />,
  beer: (x) => <Kit key="beer" name="food/soda-can" at={[x, COUNTER, 0]} size={0.46} />,
  tiramisu: (x) => <Snack key="tiramisu" name="tiramisu" at={[x, COUNTER, 0.03]} size={0.16} />,
}

/** Hot snacks come in a paper sleeve. */
const Sleeve = ({ color, children }: { color: string; children: React.ReactNode }) => <group position={[0, 0, 0]} rotation-y={0.25}>
  <Box at={[0, 0.045, 0]} size={[0.17, 0.09, 0.07]} color={color} /><Box at={[0, 0.045, 0.036]} size={[0.09, 0.04, 0.003]} color="#fff8e7" />{children}</group>
const Nugget = ({ at, r, color, flat = 1 }: { at: [number, number, number]; r: number; color: string; flat?: number }) => <mesh position={at} scale={[1, 1, flat]} castShadow><sphereGeometry args={[r, 8, 6]} /><meshLambertMaterial color={color} /></mesh>
const Rice = ({ wrap }: { wrap: string }) => <><Snack name="onigiri" at={[0, 0, 0]} size={0.16} turn={0.3} /><Box at={[0.02, 0.01, 0.075]} size={[0.07, 0.02, 0.006]} color={wrap} /></>
const EXTRAS: Record<string, React.ReactNode> = {
  karaage: <Sleeve color="#d13a3a">{[[-0.045, 0.1], [0.005, 0.118], [0.05, 0.1]].map(([x, y], i) => <Nugget key={i} at={[x, y, 0]} r={0.034} color={i % 2 ? '#c9803a' : '#b56a2a'} />)}</Sleeve>,
  korokke: <Sleeve color="#e8a33a"><Nugget at={[0, 0.1, 0]} r={0.066} color="#c98a3a" flat={0.45} /></Sleeve>,
  corndog: <Kit name="food/corn-dog" at={[0, 0.03, 0]} size={0.5} turn={0.5} />,
  anman: <Snack name="nikuman" at={[0, 0, 0]} size={0.2} turn={0.1} tilt={1.1} />,
  shake: <Rice wrap="#f08a6a" />, ume: <Rice wrap="#c8374a" />, mentaiko: <Rice wrap="#e2442f" />, konbu: <Rice wrap="#3f7d3a" />,
}

export function KonbiniRoom({ world, display }: { world: World; display: string }) {
  const items = (Object.keys(ON_COUNTER) as Good[]).filter((i) => world[i])
  const t = useMemo(() => {
    const floor = signs.floorTiles(), wall = signs.wallTiles()
    floor.wrapS = floor.wrapT = wall.wrapS = wall.wrapT = THREE.RepeatWrapping
    floor.repeat.set(8, 6); wall.repeat.set(10, 3)
    return { floor, wall, shop: signs.shopSign(), menu: signs.menuBoard(), coffee: signs.coffeeBoard(), reg: signs.registerSign() }
  }, [])
  const screen = useMemo(() => signs.screen(display), [display])
  useEffect(() => () => screen.dispose(), [screen])
  const slots = items.length === 3 ? [-0.36, 0, 0.3] : [-0.2, 0.2]
  return (
    <>
      <hemisphereLight args={['#fffaf0', '#8e93b0', 1.9]} />
      <directionalLight position={[-2.2, 4.2, 2.6]} intensity={2.1} color="#fff3dc" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.002} />

      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[14, 10]} /><meshLambertMaterial map={t.floor} /></mesh>
      <mesh position={[0, 1.6, -2.1]} receiveShadow><planeGeometry args={[14, 3.2]} /><meshLambertMaterial map={t.wall} /></mesh>
      <mesh position={[0, 2.75, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#d9dce6" /></mesh>
      {[-2.4, 0, 2.4].map((x) => <Box key={x} at={[x, 2.72, -0.9]} size={[1.5, 0.05, 0.22]} color="#ffffff" glow />)}

      {/* Behind the counter */}
      <Box at={[0, 2.4, -1.98]} size={[3.0, 0.38, 0.14]} color="#fff8e7" />
      <Sign at={[0, 2.4, -1.9]} size={[3.0, 0.375]} map={t.shop} />
      <Box at={[0.4, 0.45, -1.82]} size={[4.6, 0.9, 0.5]} color="#7a869c" />
      <Box at={[0.4, 0.92, -1.82]} size={[4.7, 0.05, 0.56]} color="#c9d0da" />
      <Sign at={[-1.12, 1.74, -2.06]} size={[0.92, 0.52]} map={t.menu} />
      <Sign at={[1.12, 1.74, -2.06]} size={[0.92, 0.52]} map={t.coffee} />
      {/* Microwave */}
      <Box at={[-1.0, 1.14, -1.82]} size={[0.62, 0.38, 0.4]} color="#3d4560" />
      <Box at={[-1.07, 1.14, -1.61]} size={[0.4, 0.26, 0.02]} color={world.heating ? '#ffb347' : '#1a2036'} glow />
      <Box at={[-0.78, 1.2, -1.61]} size={[0.08, 0.05, 0.02]} color={world.heating ? '#ff6b57' : '#7ff0d0'} glow />
      {/* Coffee machine */}
      <Box at={[1.15, 1.2, -1.82]} size={[0.42, 0.5, 0.36]} color="#2c3047" /><Box at={[1.15, 1.32, -1.63]} size={[0.26, 0.14, 0.02]} color="#ffd166" glow />
      <Box at={[1.15, 1.04, -1.62]} size={[0.1, 0.12, 0.08]} color="#fff8e7" />
      {[0, 1, 2, 3].map((i) => <Box key={i} at={[1.6 + (i % 2) * 0.13, 1.0 + Math.floor(i / 2) * 0.1, -1.75]} size={[0.11, 0.1, 0.11]} color={i % 3 ? '#fff8e7' : '#ff6b57'} />)}

      {/* Drinks fridges on the left, snack shelves on the right */}
      {[-2.75, -3.65, -4.55].map((x) => <Kit key={x} name="shop/freezers-standing" at={[x, 0, -1.15]} size={1.85} />)}
      <Kit name="shop/gacha-machine" at={[-2.15, 0, -1.6]} size={1.45} turn={0.3} />
      {[0.5, 0.95, 1.4].map((y, row) => (
        <group key={y} position={[2.75, y, -1.85]}>
          <Box at={[0, -0.02, 0]} size={[1.7, 0.04, 0.42]} color="#c9d0da" /><Box at={[0, -0.02, 0.215]} size={[1.7, 0.07, 0.01]} color={['#ffd166', '#ff6b57', '#17938c'][row]} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <Snack key={i} name={SHELF[(i + row * 2) % SHELF.length]} at={[-0.72 + i * 0.24, 0, 0.05]} size={0.25} turn={(i % 3 - 1) * 0.12} />)}
        </group>
      ))}
      <Box at={[2.75, 0.9, -2.07]} size={[1.78, 1.75, 0.03]} color="#7a869c" />

      {/* Counter */}
      <Box at={[0.35, COUNTER / 2 - 0.02, 0]} size={[4.1, COUNTER - 0.04, 0.62]} color="#17938c" />
      <Box at={[0.35, COUNTER * 0.62, 0.312]} size={[4.1, 0.1, 0.01]} color="#fff8e7" />
      <Box at={[0.35, COUNTER - 0.02, 0]} size={[4.2, 0.04, 0.72]} color="#f3ead6" />
      {/* Hot snack case */}
      <group position={[-1.2, COUNTER, -0.05]}>
        <Box at={[0, 0.03, 0]} size={[0.66, 0.06, 0.4]} color="#ff6b57" /><Box at={[0, 0.5, 0]} size={[0.66, 0.05, 0.4]} color="#ff6b57" />
        <Box at={[0, 0.27, -0.18]} size={[0.62, 0.42, 0.02]} color="#ffe3a8" glow /><Box at={[0, 0.27, 0]} size={[0.62, 0.015, 0.34]} color="#c9d0da" />
        {[-0.31, 0.31].map((x) => <Box key={x} at={[x, 0.27, 0.18]} size={[0.03, 0.44, 0.03]} color="#e8ecf2" />)}
        {[-0.18, 0, 0.18].map((x) => <Kit key={x} name="food/corn-dog" at={[x, 0.29, 0.02]} size={0.42} turn={Math.PI / 2} />)}
        {[-0.2, -0.07, 0.07, 0.2].map((x) => <Kit key={x} name="food/dim-sum" at={[x, 0.06, 0.04]} size={0.85} />)}
      </group>
      {/* Register, customer display and card reader */}
      <Kit name="shop/cash-register" at={[0.98, COUNTER, -0.12]} size={0.62} turn={Math.PI} />
      <Sign at={[1.5, COUNTER * 0.45, 0.33]} size={[0.44, 0.22]} map={t.reg} />
      <Box at={[0.62, COUNTER + 0.13, -0.02]} size={[0.03, 0.2, 0.03]} color="#3d4560" />
      <Box at={[0.62, COUNTER + 0.27, -0.02]} size={[0.3, 0.2, 0.03]} color="#2c3047" />
      <Sign at={[0.62, COUNTER + 0.27, 0.0]} size={[0.26, 0.165]} map={screen} />
      <Box at={[1.42, COUNTER + 0.03, 0.12]} size={[0.16, 0.06, 0.22]} color="#2c3047" /><Box at={[1.42, COUNTER + 0.062, 0.09]} size={[0.11, 0.01, 0.1]} color="#7ff0d0" glow />

      <Box at={[0.02, COUNTER + 0.005, 0.08]} size={[0.98, 0.012, 0.34]} color="#4d5877" />
      {items.map((id, i) => ON_COUNTER[id](slots[i]))}
      {Object.keys(EXTRAS).filter((id) => world[`buy-${id}`]).map((id) => <group key={id} position={[-0.66, COUNTER, 0.17]}>{EXTRAS[id]}</group>)}
      {world.bag && <Kit name="food/bag" at={[0.47, COUNTER, 0.1]} size={0.44} turn={0.5} />}
      {world.chopsticks && <group position={[0.0, COUNTER + 0.025, 0.17]} rotation-y={1.35}>
        <Box at={[-0.012, 0, 0]} size={[0.014, 0.014, 0.34]} color="#e3b778" /><Box at={[0.012, 0, 0]} size={[0.014, 0.014, 0.34]} color="#c99655" />
        <Box at={[0, 0, 0.05]} size={[0.05, 0.022, 0.17]} color="#fff8e7" /></group>}
    </>
  )
}
