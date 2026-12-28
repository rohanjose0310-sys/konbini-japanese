import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { ScenarioId, StaffId, World } from '../game/types.ts'
import { CLERK_H, CLERK_W, paintClerk, type Face } from './clerk.ts'
import { IzakayaRoom } from './Izakaya.tsx'
import { KonbiniRoom } from './Konbini.tsx'
import { MeetRoom } from './Meet.tsx'
import { RamenRoom } from './Ramen.tsx'
import { StoreRoom } from './Store.tsx'
import { SushiRoom } from './Sushi.tsx'
import { COUNTER } from './parts.tsx'

export type Mood = 'calm' | 'happy' | 'confused'
export type SceneState = {
  place: ScenarioId; staff: StaffId; mood: Mood; talking: boolean; world: World
  /** What the till shows. Only the konbini and store have one. */
  display: string
  /** How far the picture moves up, as a share of its height, to clear the panel below. */
  lift: number
}

/** The scene is drawn this many pixels tall, then enlarged without smoothing. */
const LINES = 270
const FOV = 54
const CAM = new THREE.Vector3(0, 1.62, 1.75)
const LOOK = new THREE.Vector3(0, 1.22, -1)
const CLERK_AT = new THREE.Vector3(0, 0, -0.72)
/** Draws the scene small, then limits its colours with an ordered dither. */
function RetroOutput() {
  const { gl, scene, camera, size, viewport } = useThree()
  const w = Math.max(1, Math.floor(size.width * viewport.dpr)), h = Math.max(1, Math.floor(size.height * viewport.dpr))
  const target = useMemo(() => new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
  }), [])
  const quad = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      uniforms: { t: { value: target.texture } }, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D t; varying vec2 u;
        float bayer(vec2 p){ p = mod(floor(p), 4.); float x = p.x, y = p.y;
          float a = mod(x, 2.), b = mod(y, 2.), c = floor(x / 2.), d = floor(y / 2.);
          return (4. * mod(2. * a + 3. * b, 4.) + mod(2. * c + 3. * d, 4.)) / 16. - .47; }
        void main(){ vec3 c = clamp(texture2D(t, u).rgb, 0., 1.);
          c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
          float n = 18.; gl_FragColor = vec4(floor(c * n + .5 + bayer(gl_FragCoord.xy) * .75) / n, 1.); }`,
    })
    const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))
    return { scene: s, camera: new THREE.Camera(), material }
  }, [target])
  useEffect(() => target.setSize(w, h), [target, w, h])
  useEffect(() => () => { target.dispose(); quad.material.dispose() }, [target, quad])
  useFrame(() => {
    gl.setRenderTarget(target); gl.render(scene, camera)
    gl.setRenderTarget(null); gl.render(quad.scene, quad.camera)
  }, 1)
  return null
}

function Rig({ still, lift }: { still: boolean; lift: number }) {
  const { camera, size } = useThree()
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) camera.setViewOffset(size.width, size.height, 0, lift * size.height, size.width, size.height)
  }, [camera, size, lift])
  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime
    camera.position.set(CAM.x + (still ? 0 : pointer.x * 0.05), CAM.y + (still ? 0 : Math.sin(t * 0.9) * 0.006), CAM.z)
    camera.lookAt(LOOK)
  })
  return null
}

function Clerk({ who, mood, talking, still }: { who: StaffId; mood: Mood; talking: boolean; still: boolean }) {
  const mesh = useRef<THREE.Mesh>(null)
  const { ctx, texture } = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = CLERK_W; canvas.height = CLERK_H
    const t = new THREE.CanvasTexture(canvas)
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace
    return { ctx: canvas.getContext('2d', { willReadFrequently: true })!, texture: t }
  }, [])
  const shown = useRef('')
  // World size that maps one sprite pixel to one pixel of the low-resolution scene.
  const unit = (2 * CAM.distanceTo(new THREE.Vector3(0, 1.35, CLERK_AT.z)) * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / LINES
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const face: Face = {
      eyes: mood === 'happy' ? 'happy' : t % 3.7 < 0.13 ? 'blink' : 'open',
      mouth: talking && Math.floor(t * 8) % 2 === 0 ? 'open' : mood === 'happy' ? 'smile' : mood === 'confused' ? 'wobbly' : talking ? 'shut' : 'smile',
      brows: mood === 'confused' ? 'worried' : 'calm',
    }
    const id = who + JSON.stringify(face)
    if (id !== shown.current) { paintClerk(ctx, who, face); texture.needsUpdate = true; shown.current = id }
    if (mesh.current) {
      const breath = still ? 0 : Math.round(Math.sin(t * 1.8) * 0.5 + 0.5) * unit
      const nod = mood === 'happy' && !still ? 3 * unit : 0
      mesh.current.position.y = COUNTER - 0.36 + (CLERK_H / 2) * unit + breath - nod
    }
  })
  return (
    <mesh ref={mesh} position={[CLERK_AT.x, 1.3, CLERK_AT.z]}>
      <planeGeometry args={[CLERK_W * unit, CLERK_H * unit]} />
      <meshBasicMaterial map={texture} alphaTest={0.5} />
    </mesh>
  )
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Ready({ done }: { done: () => void }) { useEffect(done, [done]); return null }

export function Shop({ state, onReady }: { state: SceneState; onReady: () => void }) {
  const [height, setHeight] = useState(innerHeight)
  useEffect(() => { const f = () => setHeight(innerHeight); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return (
    <Canvas className="shop" dpr={LINES / height} flat shadows="basic" gl={{ antialias: false }} camera={{ fov: FOV, position: CAM.toArray(), near: 0.1, far: 20 }}
      aria-hidden>
      <color attach="background" args={['#1d2340']} />
      <Suspense fallback={null}>
        {state.place === 'konbini' ? <KonbiniRoom world={state.world} display={state.display} /> : state.place === 'izakaya' ? <IzakayaRoom world={state.world} /> : state.place === 'store' ? <StoreRoom world={state.world} display={state.display} /> : state.place === 'sushi' ? <SushiRoom world={state.world} /> : state.place === 'meet' ? <MeetRoom who={state.staff} world={state.world} /> : <RamenRoom world={state.world} />}
        <Clerk who={state.staff} mood={state.mood} talking={state.talking} still={still()} />
        <Ready done={onReady} />
      </Suspense>
      <Rig still={still()} lift={state.lift} />
      <RetroOutput />
    </Canvas>
  )
}
