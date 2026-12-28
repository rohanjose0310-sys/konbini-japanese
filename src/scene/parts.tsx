import { useFBX, useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import * as signs from './signs.ts'

export const COUNTER = 0.92
export const url = (p: string) => `${import.meta.env.BASE_URL}models/${p}`

// Fetch everything at once; otherwise each model waits for the one before it.
for (const n of ['food/styrofoam-dinner', 'food/soda-bottle', 'food/soda-can', 'food/corn-dog', 'food/dim-sum', 'food/bag',
  'shop/freezers-standing', 'shop/gacha-machine', 'shop/cash-register']) useGLTF.preload(url(`${n}.glb`))
for (const n of ['onigiri', 'nikuman', 'ramen-seafood', 'ramen-spicy', 'cup-curry', 'tiramisu', 'parfait', 'purin-sando', 'edamame'])
  useFBX.preload(url(`snacks/${n}.fbx`))
useTexture.preload(url('snacks/atlas.png'))
// The snack models still name their original texture file; point them at the edited one.
THREE.DefaultLoadingManager.setURLModifier((u) => (/Atlas.*Konbini\.png$/i.test(u) ? url('snacks/atlas.png') : u))

export type Place = { at: [number, number, number]; turn?: number; size?: number; tilt?: number }
export function Kit({ name, at, turn = 0, size = 1 }: Place & { name: string }) {
  const { scene } = useGLTF(url(`${name}.glb`))
  const copy = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.receiveShadow = true } })
    return c
  }, [scene])
  return <primitive object={copy} position={at} rotation-y={turn} scale={size} />
}

/** `size` is the longest side in metres; the snack models come in mixed units. */
export function Snack({ name, at, turn = 0, size = 0.1, tilt = 0 }: Place & { name: string }) {
  const fbx = useFBX(url(`snacks/${name}.fbx`))
  const map = useTexture(url('snacks/atlas.png'))
  const copy = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter
    const paper = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.3 })
    const clear = new THREE.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 0.25, depthWrite: false })
    const c = new THREE.Group(); c.add(fbx.clone(true)); c.rotation.x = tilt
    c.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const swap = (m: THREE.Material) => (/plastic|glass/i.test(m.name) ? clear : paper)
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); o.castShadow = true
    })
    const box = new THREE.Box3().setFromObject(c), dim = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3())
    const k = size / Math.max(dim.x, dim.y, dim.z)
    c.scale.multiplyScalar(k)
    c.position.set(-mid.x * k, -box.min.y * k, -mid.z * k)
    const g = new THREE.Group(); g.add(c)
    return g
  }, [fbx, map, size, tilt])
  return <primitive object={copy} position={at} rotation-y={turn} />
}

export const Box = ({ at, size, color, map, glow }: { at: [number, number, number]; size: [number, number, number]; color?: string; map?: THREE.Texture; glow?: boolean }) => (
  <mesh position={at} castShadow={!glow} receiveShadow>
    <boxGeometry args={size} />
    {glow ? <meshBasicMaterial color={color} map={map ?? null} /> : <meshLambertMaterial color={color ?? '#ffffff'} map={map ?? null} />}
  </mesh>
)
export const Sign = ({ at, size, map, turn = 0 }: { at: [number, number, number]; size: [number, number]; map: THREE.Texture; turn?: number }) => (
  <mesh position={at} rotation-y={turn}><planeGeometry args={size} /><meshBasicMaterial map={map} /></mesh>
)

export type At = [number, number, number]
export const Round = ({ at, r, r2 = r, h, color, sides = 14 }: { at: At; r: number; r2?: number; h: number; color: string; sides?: number }) => (
  <mesh position={at} castShadow receiveShadow><cylinderGeometry args={[r, r2, h, sides]} /><meshLambertMaterial color={color} /></mesh>
)

/** Rising puffs, for the grill, stock pots and hot bowls. */
export function Smoke({ at, size = 1 }: { at: At; size?: number }) {
  const map = useMemo(() => signs.smoke(), []), puffs = useRef<THREE.Group>(null)
  const moving = useMemo(() => !matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  useFrame(({ clock }) => puffs.current?.children.forEach((p, i) => {
    const age = ((moving ? clock.elapsedTime * 0.22 : 0) + i / 5) % 1
    p.position.set(Math.sin(i * 2.4 + age * 3) * 0.07 + (i - 2) * 0.07, age * 0.75, 0); p.scale.setScalar(0.12 + age * 0.26)
    ;((p as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.42 * (1 - age)
  }))
  return <group ref={puffs} position={at} scale={size}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i}><planeGeometry /><meshBasicMaterial map={map} transparent depthWrite={false} color="#ffe9d0" /></mesh>)}</group>
}

