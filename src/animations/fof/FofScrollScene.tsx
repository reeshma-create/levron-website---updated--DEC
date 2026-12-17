import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { assetUrl } from '@/utils/assets'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { fofTimeline } from '@/animations/fof/fofTimeline'
import { PointCloudGlobe } from '@/animations/fof/PointCloudGlobe'

type KfMap = Record<string, readonly (readonly [number, number])[]>

type SceneNode = {
  id: string
  name: string
  type: string
  p: readonly [number, number, number]
  r: readonly [number, number, number]
  s: readonly [number, number, number]
  kf?: KfMap
  geo?: string
  radius?: number
  glb?: string
  children?: readonly SceneNode[]
}

const SCENE_BG = '#031610'
/** FoF clip ends ~0.5 — remap motion windows across the full page (peachweb style). */
const CLIP_END = 0.5
const PROGRESS_DAMP = 6.5
const MOTION_SPANS: readonly (readonly [number, number])[] = [
  [0, 0.142],
  [0.142, 0.16],
  [0.21, 0.38],
  [0.38, 0.43],
  [0.43, CLIP_END],
]

function sampleTrack(track: readonly (readonly [number, number])[] | undefined, t: number, fallback: number) {
  if (!track || track.length === 0) return fallback
  // FoF export: hold first key (incl. off-screen starts) until that time
  if (t <= track[0][0]) return track[0][1]
  const last = track[track.length - 1]
  if (t >= last[0]) return last[1]
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i]
    const b = track[i + 1]
    if (t >= a[0] && t <= b[0]) {
      const span = b[0] - a[0] || 1
      const u = (t - a[0]) / span
      const s = u * u * (3 - 2 * u)
      return a[1] + (b[1] - a[1]) * s
    }
  }
  return last[1]
}

function pageToTimeline(page: number) {
  const p = Math.min(1, Math.max(0, page))
  const lengths = MOTION_SPANS.map(([a, b]) => Math.max(0.0001, b - a))
  const total = lengths.reduce((sum, n) => sum + n, 0)
  let u = p * total
  for (let i = 0; i < MOTION_SPANS.length; i++) {
    const len = lengths[i]
    const [a, b] = MOTION_SPANS[i]
    if (u <= len) return a + (u / len) * (b - a)
    u -= len
  }
  return CLIP_END
}

function applyNodePose(g: THREE.Group, node: SceneNode, t: number) {
  const kf = node.kf
  if (kf) {
    g.position.set(
      sampleTrack(kf.x, t, node.p[0]),
      sampleTrack(kf.y, t, node.p[1]),
      sampleTrack(kf.z, t, node.p[2]),
    )
    g.rotation.set(
      sampleTrack(kf.rx, t, node.r[0]),
      sampleTrack(kf.ry, t, node.r[1]),
      sampleTrack(kf.rz, t, node.r[2]),
    )
    g.scale.set(
      sampleTrack(kf.sx, t, node.s[0]),
      sampleTrack(kf.sy, t, node.s[1]),
      sampleTrack(kf.sz, t, node.s[2]),
    )
  } else {
    g.position.set(node.p[0], node.p[1], node.p[2])
    g.rotation.set(node.r[0], node.r[1], node.r[2])
    g.scale.set(node.s[0], node.s[1], node.s[2])
  }
}

function readScrollTarget() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const y = window.__levronLenis?.scroll ?? window.scrollY ?? 0
  const page = Math.min(1, Math.max(0, y / max))
  return pageToTimeline(page)
}

function useScrollProgress(enabled: boolean) {
  const progress = useRef(0.02)
  const target = useRef(0)
  const intro = useRef(true)

  useFrame((_, delta) => {
    if (!enabled) return
    target.current = readScrollTarget()

    // Opening beat: gentle settle into rest, then scroll takes over
    if (intro.current) {
      progress.current = THREE.MathUtils.damp(progress.current, 0, 5.5, delta)
      if (progress.current < 0.003) {
        intro.current = false
        progress.current = target.current
      }
      return
    }

    progress.current = THREE.MathUtils.damp(progress.current, target.current, PROGRESS_DAMP, delta)
  }, -1)

  useEffect(() => {
    if (!enabled) return
    intro.current = true
    progress.current = 0.02
    const sync = () => {
      target.current = readScrollTarget()
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync, { passive: true })

    let lenis: NonNullable<typeof window.__levronLenis> | undefined
    let tries = 0
    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', sync)
        return
      }
      if (tries++ < 50) requestAnimationFrame(attachLenis)
    }
    attachLenis()

    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      lenis?.off('scroll', sync)
    }
  }, [enabled])

  return progress
}

function CoinModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => {
    const root = scene.clone(true)
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh
        mesh.castShadow = false
        mesh.receiveShadow = false
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#e8f0e4'),
          roughness: 0.28,
          metalness: 0.12,
          // No transmission: it renders the whole scene a second time each frame.
          transmission: 0,
          thickness: 0.45,
          ior: 1.45,
          clearcoat: 0.4,
          clearcoatRoughness: 0.28,
          sheen: 1,
          sheenRoughness: 0.28,
          sheenColor: new THREE.Color('#3d9b6a'),
          specularIntensity: 0.85,
          specularColor: new THREE.Color('#d4b06a'),
          attenuationColor: new THREE.Color('#1f6b45'),
          attenuationDistance: 0.95,
          envMapIntensity: 1.1,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        })
      }
    })
    return root
  }, [scene])
  return <primitive object={cloned} />
}

function SafeCoin({ url }: { url: string }) {
  return (
    <Suspense fallback={null}>
      <CoinModel url={url} />
    </Suspense>
  )
}

const _pos = new THREE.Vector3()
const _quat = new THREE.Quaternion()
const _scl = new THREE.Vector3()
const _euler = new THREE.Euler()
const _local = new THREE.Matrix4()
const _desired = new THREE.Matrix4()
const _invParent = new THREE.Matrix4()

/**
 * Pose the globe from the timeline, but force a perfectly uniform WORLD scale.
 * Parent coins use non-uniform scale + rotation during the drop/roll — that shears
 * a normal child into an oval. Rebuilding the matrix cancels that.
 */
function applyRoundGlobePose(g: THREE.Group, node: SceneNode, t: number, breatheY = 0) {
  const kf = node.kf
  const u = Math.max(node.s[0], node.s[1], node.s[2], 0.001)
  const x = sampleTrack(kf?.x, t, node.p[0])
  const y = sampleTrack(kf?.y, t, node.p[1]) + breatheY
  const z = sampleTrack(kf?.z, t, node.p[2])
  const rx = sampleTrack(kf?.rx, t, node.r[0])
  const ry = sampleTrack(kf?.ry, t, node.r[1])
  const rz = sampleTrack(kf?.rz, t, node.r[2])

  _local.compose(
    _pos.set(x, y, z),
    _quat.setFromEuler(_euler.set(rx, ry, rz, 'XYZ')),
    _scl.set(u, u, u),
  )

  const parent = g.parent
  if (!parent) {
    g.matrix.copy(_local)
    g.matrixAutoUpdate = false
    g.matrixWorldNeedsUpdate = true
    return
  }

  parent.updateWorldMatrix(true, false)
  _desired.multiplyMatrices(parent.matrixWorld, _local)
  _desired.decompose(_pos, _quat, _scl)

  // Keep size, kill stretch — always a circle in world space
  const worldU = (Math.abs(_scl.x) + Math.abs(_scl.y) + Math.abs(_scl.z)) / 3
  _desired.compose(_pos, _quat, _scl.set(worldU, worldU, worldU))

  _invParent.copy(parent.matrixWorld).invert()
  g.matrix.multiplyMatrices(_invParent, _desired)
  g.matrixAutoUpdate = false
  g.updateMatrixWorld(true)
}

function AnimatedNode({
  node,
  progress,
  lite,
}: {
  node: SceneNode
  progress: React.MutableRefObject<number>
  lite: boolean
}) {
  const ref = useRef<THREE.Group>(null)
  const isBg = node.name === 'Background' || node.geo === 'PLANE'
  const isSphere = node.geo === 'SPHERE'
  const isGroup = node.name.startsWith('Coin Group')
  const glb = node.glb ? assetUrl(`/fof/${node.glb}`) : null

  useFrame((state) => {
    const g = ref.current
    if (!g) return
    const t = progress.current

    const amp = 0.012
    const breathe = Math.sin(state.clock.elapsedTime * 0.45 + t * 3.2) * amp

    if (isSphere) {
      applyRoundGlobePose(g, node, t, breathe)
      return
    }

    applyNodePose(g, node, t)
    if (isGroup) {
      const turn = Math.sin(state.clock.elapsedTime * 0.28 + t * 2.1) * 0.035
      g.position.y += breathe
      g.rotation.y += turn
    }
  })

  return (
    <group
      ref={ref}
      name={node.name}
      position={[node.p[0], node.p[1], node.p[2]]}
      rotation={[node.r[0], node.r[1], node.r[2]]}
      scale={[node.s[0], node.s[1], node.s[2]]}
    >
      {isBg && (
        <mesh>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color={SCENE_BG} />
        </mesh>
      )}
      {isSphere && <PointCloudGlobe radius={node.radius ?? 0.5} lite={lite} progress={progress} />}
      {glb ? <SafeCoin url={glb} /> : null}
      {node.children?.map((child) => (
        <AnimatedNode key={child.id} node={child as SceneNode} progress={progress} lite={lite} />
      ))}
    </group>
  )
}

/** Zoom out on narrow screens so the desktop composition fits without cropping. */
function CameraTune() {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const fit = THREE.MathUtils.clamp((size.width / size.height) * 0.8, 0.34, 1)
    cam.fov = fofTimeline.camera.fov
    cam.zoom = 0.5 * fit
    cam.near = fofTimeline.camera.near
    cam.far = fofTimeline.camera.far
    cam.position.set(...(fofTimeline.camera.position as unknown as [number, number, number]))
    cam.updateProjectionMatrix()
  }, [camera, size])
  return null
}

function RendererTune({ lite }: { lite: boolean }) {
  const { gl } = useThree()
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = lite ? 1.02 : 0.95
    gl.outputColorSpace = THREE.SRGBColorSpace
  }, [gl, lite])
  return null
}

function SceneRoot({ enabled, lite }: { enabled: boolean; lite: boolean }) {
  const progress = useScrollProgress(enabled)
  const light = fofTimeline.light
  const tree = fofTimeline.tree.filter((n) => n.name !== 'Camera Rig') as unknown as SceneNode[]

  return (
    <>
      <RendererTune lite={lite} />
      <CameraTune />
      <color attach="background" args={[SCENE_BG]} />
      <fog attach="fog" args={[SCENE_BG, 16, 55]} />
      <ambientLight intensity={lite ? 0.42 : 0.3} color="#1a4030" />
      <directionalLight
        position={[light.position[0], light.position[1], light.position[2]]}
        intensity={lite ? 1.15 : 1.75}
        color="#e0c48a"
      />
      <directionalLight
        position={[-2.5, 2.5, 3.2]}
        intensity={lite ? 0.55 : 0.75}
        color="#3d9b6a"
      />
      <pointLight position={[0.5, 1.2, 2.8]} intensity={lite ? 0.45 : 0.65} color="#6fc895" distance={12} />
      <pointLight position={[-0.8, 0.4, 2.2]} intensity={lite ? 0.25 : 0.35} color="#d4b06a" distance={10} />
      {tree.map((node) => (
        <AnimatedNode key={node.id} node={node} progress={progress} lite={lite} />
      ))}
    </>
  )
}

/** Solid sections that hide the whole scene while they fill the screen. */
const SOLID = '#about, #levron-products, #uae-advantage, #why-levron'

/** True while a solid section covers the screen, so drawing can stop. */
function useCovered() {
  const [covered, setCovered] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const next = [...document.querySelectorAll(SOLID)].some((el) => {
        const box = el.getBoundingClientRect()
        return box.top <= 0 && box.bottom >= window.innerHeight
      })
      setCovered(next)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    let lenis: NonNullable<typeof window.__levronLenis> | undefined
    let tries = 0
    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', onScroll)
        return
      }
      if (tries++ < 50) requestAnimationFrame(attachLenis)
    }
    attachLenis()

    return () => {
      window.removeEventListener('scroll', onScroll)
      lenis?.off('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return covered
}

export function FofScrollScene({ enabled = true }: { enabled?: boolean }) {
  const reduced = useReducedMotion()
  const [lite, setLite] = useState(false)
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )
  const hostRef = useRef<HTMLDivElement>(null)
  const covered = useCovered()

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1024px), (hover: none) and (pointer: coarse)')
    const apply = () => setLite(mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])

  useEffect(() => {
    const apply = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', apply)
    apply()
    return () => document.removeEventListener('visibilitychange', apply)
  }, [])

  // Async mount can leave the WebGL buffer at 300×150 — force a layout pass.
  useEffect(() => {
    const kick = () => window.dispatchEvent(new Event('resize'))
    kick()
    const raf = requestAnimationFrame(kick)
    const t = window.setTimeout(kick, 100)
    const host = hostRef.current
    const ro = host && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(kick) : null
    if (host) ro?.observe(host)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t)
      ro?.disconnect()
    }
  }, [lite])

  useEffect(() => {
    if (!enabled || reduced) return
    try {
      useGLTF.preload(assetUrl('/fof/coin-v2.glb'))
      useGLTF.preload(assetUrl('/fof/three-coin.glb'))
    } catch {
      /* ignore */
    }
  }, [enabled, reduced])

  if (!enabled || reduced) return null

  const cam = fofTimeline.camera

  return (
    <div className="fof-scene" aria-hidden ref={hostRef}>
      <Canvas
        dpr={lite ? [1, 1] : [1, 1.15]}
        // Keep rolling while the tab is open — IntersectionObserver frameloop=never froze the globe.
        frameloop={pageVisible && !covered ? 'always' : 'never'}
        style={{ width: '100%', height: '100%', display: 'block' }}
        gl={{
          antialias: !lite,
          alpha: false,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.95,
        }}
        camera={{
          fov: cam.fov,
          near: cam.near,
          far: cam.far,
          position: [cam.position[0], cam.position[1], cam.position[2]],
          zoom: 0.5,
        }}
        onCreated={({ gl, setSize }) => {
          gl.setClearColor(SCENE_BG, 1)
          const parent = gl.domElement.parentElement
          if (parent) {
            const w = parent.clientWidth || window.innerWidth
            const h = parent.clientHeight || window.innerHeight
            if (w > 0 && h > 0) setSize(w, h)
          }
        }}
      >
        <Suspense fallback={null}>
          <SceneRoot enabled={enabled && pageVisible} lite={lite} />
        </Suspense>
      </Canvas>
    </div>
  )
}
