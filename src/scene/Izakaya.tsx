import { useFBX, useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { World } from '../game/types.ts'
import { Box, COUNTER, Round, Sign, Smoke, url, type At } from './parts.tsx'
import * as signs from './signs.ts'

const PACK = url('snacks/izakaya.fbx'), COLOURS = url('snacks/izakaya.png')
useFBX.preload(PACK); useTexture.preload(COLOURS)

/** One dish from the pack. `size` is its longest side in metres. */
function Dish({ name, at, size, turn = 0 }: { name: string; at: [number, number, number]; size: number; turn?: number }) {
  const pack = useFBX(PACK), map = useTexture(COLOURS)
  const copy = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter
    const solid = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide })
    const clear = new THREE.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 0.28, depthWrite: false })
    const g = new THREE.Group(), found = pack.getObjectByName(name)
    if (!found) throw new Error(`No dish called ${name}`)
    const c = new THREE.Group(); c.add(found.clone(true))
    c.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const swap = (m: THREE.Material) => (/glass/i.test(m.name) ? clear : solid)
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); o.castShadow = true
    })
    const box = new THREE.Box3().setFromObject(c), dim = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3())
    const k = size / Math.max(dim.x, dim.y, dim.z)
    c.scale.multiplyScalar(k); c.position.set(-mid.x * k, -box.min.y * k, -mid.z * k)
    return g.add(c)
  }, [pack, map, name, size])
  return <primitive object={copy} position={at} rotation-y={turn} />
}
const Plate = ({ r = 0.13, color = '#e9e2d0' }: { r?: number; color?: string }) => <><Round at={[0, 0.008, 0]} r={r} r2={r * 0.7} h={0.016} color={color} /><Round at={[0, 0.017, 0]} r={r * 0.8} h={0.003} color="#cfc5ae" /></>

const Beer = ({ at }: { at: At }) => (
  <group position={at}>
    <Round at={[0, 0.085, 0]} r={0.05} r2={0.046} h={0.15} color="#f2a51f" /><Round at={[0, 0.02, 0]} r={0.053} h={0.03} color="#dfeaf0" />
    <Round at={[0, 0.18, 0]} r={0.055} r2={0.051} h={0.05} color="#fffdf4" /><Round at={[0.012, 0.212, 0.008]} r={0.036} h={0.02} color="#fffdf4" sides={9} />
    <mesh position={[0.066, 0.1, 0]} castShadow><torusGeometry args={[0.036, 0.009, 6, 12]} /><meshLambertMaterial color="#dfeaf0" /></mesh>
    <Box at={[-0.022, 0.09, 0.047]} size={[0.01, 0.11, 0.004]} color="#ffe08a" />
  </group>
)
const Tea = ({ at }: { at: At }) => (
  <group position={at}>
    <Round at={[0, 0.085, 0]} r={0.045} r2={0.038} h={0.15} color="#8a4a22" /><Round at={[0, 0.013, 0]} r={0.039} h={0.026} color="#dfeaf0" />
    <Round at={[0, 0.18, 0]} r={0.047} r2={0.046} h={0.04} color="#c9dfe6" />
    <Box at={[0.012, 0.205, 0.01]} size={[0.034, 0.03, 0.034]} color="#f3fbff" /><Box at={[-0.018, 0.2, -0.012]} size={[0.03, 0.03, 0.03]} color="#e2f3fa" />
    <Box at={[-0.018, 0.09, 0.039]} size={[0.009, 0.1, 0.004]} color="#c98548" />
  </group>
)
const Yakitori = ({ at }: { at: At }) => (
  <group position={at} rotation-y={-0.12}>
    <Box at={[0, 0.012, 0]} size={[0.36, 0.024, 0.22]} color="#39536b" /><Box at={[0, 0.026, 0]} size={[0.32, 0.004, 0.18]} color="#547590" />
    {[-0.055, 0, 0.055].map((z, i) => <Dish key={z} name="Kabobs001" at={[0.01 * i, 0.028, z]} size={0.33} turn={0.03 * i} />)}
  </group>
)
const Tamago = ({ at }: { at: At }) => (
  <group position={at} rotation-y={0.2}>
    <Plate r={0.16} color="#4c6b5a" />
    {[-0.082, -0.027, 0.028, 0.083].map((x) => <group key={x} position={[x, 0.05, 0]}>
      <Box at={[0, 0, 0]} size={[0.048, 0.062, 0.1]} color="#f7cf4a" /><Box at={[0, 0.032, 0]} size={[0.048, 0.004, 0.1]} color="#e0a02c" />
      <Box at={[0, 0.002, 0.051]} size={[0.03, 0.03, 0.002]} color="#fbe38c" /><Box at={[0, 0.002, 0.052]} size={[0.014, 0.012, 0.002]} color="#dd9d2a" /></group>)}
    <Round at={[0.09, 0.035, 0.085]} r={0.018} r2={0.026} h={0.035} color="#fffdf4" sides={8} />
  </group>
)
const Takoyaki = ({ at }: { at: At }) => (
  <group position={at} rotation-y={0.1}>
    <Box at={[0, 0.014, 0]} size={[0.32, 0.028, 0.19]} color="#d9b47c" />
    {[0, 1, 2, 3, 4, 5].map((i) => { const x = -0.1 + (i % 3) * 0.1, z = i < 3 ? -0.045 : 0.045; return (
      <group key={i} position={[x, 0.062, z]}>
        <mesh castShadow><sphereGeometry args={[0.044, 10, 8]} /><meshLambertMaterial color="#c97a35" /></mesh>
        <mesh position-y={0.006} scale={[1, 0.95, 1]}><sphereGeometry args={[0.045, 10, 6, 0, Math.PI * 2, 0, 1]} /><meshLambertMaterial color="#6b2f1c" /></mesh>
        <Box at={[0.004, 0.047, 0.004]} size={[0.045, 0.006, 0.008]} color="#fff3d6" /><Box at={[-0.012, 0.046, -0.014]} size={[0.012, 0.007, 0.012]} color="#3f7d3a" />
      </group>) })}
  </group>
)
/** Rolled towel, chopsticks on a rest and a small plate. */
const Setting = ({ x }: { x: number }) => (
  <group position={[x, COUNTER, 0.23]}>
    <Box at={[0, 0.006, 0]} size={[0.3, 0.012, 0.016]} color="#c98f4e" /><Box at={[0, 0.006, 0.022]} size={[0.3, 0.012, 0.012]} color="#a96f36" />
    <Box at={[-0.13, 0.004, 0.01]} size={[0.03, 0.014, 0.06]} color="#547590" />
  </group>
)

const Lantern = ({ at, map }: { at: At; map: THREE.Texture }) => (
  <group position={at}>
    <mesh rotation-y={Math.PI / 2 - at[0] * 0.33}><cylinderGeometry args={[0.15, 0.15, 0.32, 14, 1, true]} /><meshBasicMaterial map={map} /></mesh>
    <Round at={[0, 0.175, 0]} r={0.09} r2={0.13} h={0.035} color="#2b1c22" /><Round at={[0, -0.175, 0]} r={0.13} r2={0.09} h={0.035} color="#2b1c22" />
    <Box at={[0, 0.4, 0]} size={[0.01, 0.42, 0.01]} color="#2b1c22" />
  </group>
)

const STRIPS: [string, string, string][] = [
  ['生ビール', '550', '#fff3b8'], ['焼き鳥', '880', '#fff8e7'], ['卵焼き', '650', '#ffd9d2'], ['たこ焼き', '680', '#fff8e7'], ['枝豆', '380', '#d9efc4'],
  ['冷奴', '400', '#fff8e7'], ['唐揚げ', '720', '#fff3b8'], ['刺身', '980', '#ffd9d2'], ['お茶漬け', '580', '#fff8e7'],
]
const BOTTLES = ['#3d6b4a', '#6b3a22', '#2f4a86', '#e9e2d0', '#6b3a22', '#3d6b4a']

export function IzakayaRoom({ world }: { world: World }) {
  const t = useMemo(() => {
    const wall = signs.wood('#7a4a30', '#5c3423', '#96613f'), bar = signs.wood('#c08048', '#9a6034', '#dba066')
    wall.wrapS = wall.wrapT = bar.wrapS = bar.wrapT = THREE.RepeatWrapping
    wall.repeat.set(7, 6); bar.repeat.set(5, 1.5)
    return { wall, bar, noren: signs.noren(), strips: STRIPS.map((s) => signs.strip(...s)), lamps: ['やきとり', '居酒屋'].map(signs.lantern) }
  }, [])
  const drinks = world.twoDrinks ? [-0.26, 0.46] : [0.36]
  return (
    <>
      <hemisphereLight args={['#ffe2bd', '#6b3f3a', 1.75]} />
      <directionalLight position={[1.8, 4, 2.6]} intensity={1.9} color="#ffd9a0" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-3} shadow-bias={-0.002} />
      <pointLight position={[-1.35, 1.35, -1.3]} intensity={2.2} distance={2.6} color="#ff8a3c" />

      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#4a2d24" /></mesh>
      <mesh position={[0, 1.6, -2.1]} receiveShadow><planeGeometry args={[14, 3.2]} /><meshLambertMaterial map={t.wall} /></mesh>
      <Box at={[0, 2.72, -1.4]} size={[14, 0.12, 0.16]} color="#3a231c" />
      <mesh position={[0, 2.85, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[14, 10]} /><meshLambertMaterial color="#4a2d24" /></mesh>

      {/* Kitchen doorway with its split curtain, straight behind the staff */}
      <Box at={[0, 1.25, -2.08]} size={[1.34, 2.3, 0.02]} color="#2b1c22" /><Box at={[0, 1.2, -2.06]} size={[1.18, 2.1, 0.02]} color="#ffcf7d" glow />
      <Box at={[0, 2.35, -2.0]} size={[1.44, 0.04, 0.04]} color="#c08048" />
      <mesh position={[0, 2.16, -1.98]}><planeGeometry args={[1.36, 0.34]} /><meshBasicMaterial map={t.noren} alphaTest={0.5} /></mesh>

      {/* Menu strips on both sides */}
      {t.strips.map((m, i) => <Sign key={i} at={[i < 4 ? -2.05 + i * 0.36 : 0.98 + (i - 4) * 0.36, 1.98, -2.06]} size={[0.2, 0.87]} map={m} />)}
      <Lantern at={[-2.02, 2.18, -0.95]} map={t.lamps[0]} /><Lantern at={[2.02, 2.18, -0.95]} map={t.lamps[1]} />

      {/* Back counter: charcoal grill on the left, bottles on the right */}
      <Box at={[0, 0.45, -1.82]} size={[7, 0.9, 0.5]} color="#5c3423" /><Box at={[0, 0.92, -1.82]} size={[7.1, 0.05, 0.56]} color="#9a6034" />
      <group position={[-1.35, 0.945, -1.7]}>
        <Box at={[0, 0.09, 0]} size={[0.95, 0.18, 0.3]} color="#3d4048" /><Box at={[0, 0.182, 0]} size={[0.87, 0.01, 0.22]} color="#ff6a2b" glow />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Box key={i} at={[-0.4 + i * 0.115, 0.187, (i % 3 - 1) * 0.05]} size={[0.06, 0.01, 0.06]} color={i % 2 ? '#ffb347' : '#b3371f'} glow />)}
        {[-0.34, -0.2, -0.06, 0.08, 0.22, 0.36].map((x) => <Dish key={x} name="Kabobs001" at={[x, 0.2, 0.02]} size={0.36} turn={Math.PI / 2 - 0.05} />)}
      </group>
      <Smoke at={[-1.35, 1.25, -1.6]} />
      {[0.95, 1.4].map((y, row) => (
        <group key={y} position={[1.75, y, -1.85]}>
          {row > 0 && <Box at={[0, -0.02, 0]} size={[1.7, 0.04, 0.3]} color="#9a6034" />}
          {row === 0 ? BOTTLES.map((c, i) => <group key={i} position={[-0.7 + i * 0.27, 0, 0]}>
            <Round at={[0, 0.13, 0]} r={0.055} h={0.26} color={c} /><Round at={[0, 0.3, 0]} r={0.02} r2={0.05} h={0.08} color={c} /><Round at={[0, 0.365, 0]} r={0.02} h={0.05} color="#e2c25a" />
            <Box at={[0, 0.13, 0.054]} size={[0.07, 0.12, 0.01]} color={i % 2 ? '#fff8e7' : '#ffd9d2'} /></group>)
            : [0, 1, 2, 3, 4].map((i) => <group key={i} position={[-0.66 + i * 0.33, 0, 0]}>{[0, 1, 2].map((k) => <Round key={k} at={[0, 0.02 + k * 0.032, 0]} r={0.1} r2={0.06} h={0.03} color={['#e9e2d0', '#547590', '#b3573f'][(i + k) % 3]} />)}</group>)}
        </group>
      ))}

      {/* The bar you sit at, with a raised ledge between you and the kitchen */}
      <Box at={[0, COUNTER / 2 - 0.03, 0.02]} size={[7, COUNTER - 0.06, 0.6]} color="#5c3423" />
      <Box at={[0, COUNTER - 0.025, 0.08]} size={[7, 0.05, 0.72]} map={t.bar} />
      <Box at={[0, COUNTER + 0.05, -0.33]} size={[7, 0.1, 0.18]} color="#8a5230" /><Box at={[0, COUNTER + 0.11, -0.33]} size={[7.1, 0.02, 0.22]} color="#dba066" />
      {/* Soy sauce, spice and a jar of chopsticks */}
      <group position={[0.98, COUNTER, -0.08]}>
        <Box at={[0, 0.01, 0]} size={[0.36, 0.02, 0.18]} color="#3a231c" />
        <Round at={[-0.1, 0.075, 0]} r={0.035} h={0.11} color="#3a1c16" /><Round at={[-0.1, 0.145, 0]} r={0.02} r2={0.035} h={0.035} color="#c43d3f" />
        <Round at={[0, 0.06, 0]} r={0.028} h={0.08} color="#e2442f" /><Round at={[0, 0.108, 0]} r={0.028} h={0.02} color="#ffd166" />
        <Round at={[0.11, 0.075, 0]} r={0.045} h={0.13} color="#547590" />{[-0.02, 0, 0.018].map((x, i) => <Box key={x} at={[0.11 + x, 0.17, i * 0.012 - 0.01]} size={[0.008, 0.12, 0.008]} color="#e3b778" />)}
      </group>
      <Box at={[-1.0, COUNTER + 0.004, 0.02]} size={[0.3, 0.012, 0.4]} color="#b3273a" /><Box at={[-1.0, COUNTER + 0.011, 0.02]} size={[0.24, 0.004, 0.33]} color="#fff8e7" />
      {[0, 1, 2, 3, 4].map((i) => <Box key={i} at={[-1.02 + (i % 2) * 0.02, COUNTER + 0.015, -0.1 + i * 0.06]} size={[0.15, 0.003, 0.016]} color="#4a2d24" />)}

      {/* What you have been served so far */}
      <Setting x={world.pair ? -0.26 : 0.02} />{world.pair && <Setting x={0.3} />}
      {world.otoshi && (world.pair ? [-0.34, 0.3] : [-0.34]).map((x) => <group key={x} position={[x, COUNTER, 0.11]}><Round at={[0, 0.03, 0]} r={0.07} r2={0.04} h={0.06} color="#547590" /><Dish name="Chilled_Tofu" at={[0, 0.045, 0]} size={0.13} /></group>)}
      {world.yakitori && <Yakitori at={[0, COUNTER, 0]} />}
      {world.tamago && <Tamago at={world.yakitori || world.takoyaki ? [-0.62, COUNTER, -0.06] : [0, COUNTER, 0]} />}
      {world.takoyaki && <Takoyaki at={world.yakitori ? [-0.62, COUNTER, -0.06] : [0, COUNTER, 0]} />}
      {drinks.map((x) => (world.beer ? <Beer key={x} at={[x, COUNTER, world.twoDrinks && x < 0 ? -0.15 : 0.02]} /> : world.tea ? <Tea key={x} at={[x, COUNTER, world.twoDrinks && x < 0 ? -0.15 : 0.02]} /> : null))}
      {world.refill && <Beer at={[0.56, COUNTER, -0.06]} />}
      {/* The bill arrives face down, as it does in Japan */}
      {world.slip && <group position={[0.7, COUNTER + 0.008, 0.2]} rotation-y={-0.25}><Box at={[0, 0, 0]} size={[0.17, 0.012, 0.27]} color="#2b1c22" /><Box at={[0, 0.008, 0.005]} size={[0.14, 0.004, 0.23]} color="#fbf6e3" /><Box at={[0, 0.012, -0.11]} size={[0.07, 0.012, 0.03]} color="#c9d0da" /></group>}
    </>
  )
}
