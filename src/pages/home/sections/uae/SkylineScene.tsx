import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Original, procedurally drawn Emirates skyline for the UAE banner: towers,
 * a tiered spire, a sail tower, a twisting tower and a lattice dome over water,
 * backlit by a tangerine sunset. The camera flies in and the sun sinks as the page scrolls.
 */

const GOLD = '#ecd08f'
const TANGERINE = '#ff8a3d'
const SUN_Z = -34

/** Seeded so the city is the same on every visit. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const towerVert = /* glsl */ `
  uniform float uRise;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
    #endif
    vec4 w = m * vec4(position, 1.0);
    w.y *= uRise;
    vWorld = w.xyz;
    vNormalW = normalize(mat3(m) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

const towerFrag = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec3 n = normalize(vNormalW);
    float side = 1.0 - step(0.6, abs(n.y));
    vec2 uv = vec2((vWorld.x * abs(n.z) + vWorld.z * abs(n.x)) * 4.2, vWorld.y * 5.0);
    vec2 cell = floor(uv);
    vec2 f = fract(uv);
    float pane = step(0.22, f.x) * step(f.x, 0.78) * step(0.3, f.y) * step(f.y, 0.72);
    float seed = hash(cell);
    float lit = step(0.74, seed) * (0.65 + 0.35 * sin(uTime * 0.6 + seed * 40.0));
    vec3 tangerine = vec3(1.0, 0.54, 0.24);
    // Backlit by the sun: dusky plum glass that warms towards the top.
    vec3 glass = mix(vec3(0.05, 0.03, 0.05), vec3(0.24, 0.11, 0.08), clamp(vWorld.y / 11.0, 0.0, 1.0));
    vec3 col = glass * (0.7 + 0.3 * max(0.0, n.y));
    vec3 viewDir = normalize(cameraPosition - vWorld);
    float rim = pow(1.0 - abs(dot(n, viewDir)), 3.0) * side;
    col += tangerine * rim * 0.75;
    col += tangerine * max(0.0, dot(n, vec3(0.0, 0.2, -1.0))) * 0.5;
    vec3 warm = mix(vec3(1.0, 0.7, 0.36), vec3(1.0, 0.88, 0.62), hash(cell + 7.0));
    col += warm * pane * lit * side * 0.8;
    col += vec3(1.0, 0.62, 0.32) * (1.0 - smoothstep(0.0, 0.5, vWorld.y)) * 0.3;
    float fog = smoothstep(26.0, 60.0, distance(vWorld, cameraPosition));
    gl_FragColor = vec4(mix(col, vec3(0.62, 0.3, 0.15), fog), 1.0);
  }
`

const waterVert = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

const waterFrag = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    float r = length(vWorld.xz);
    float wave = sin(vWorld.z * 5.0 + sin(vWorld.x * 1.3 + uTime * 0.7) * 2.0 - uTime * 1.4);
    float streak = smoothstep(0.86, 1.0, wave) * smoothstep(0.0, 1.0, sin(vWorld.x * 2.3 + uTime * 0.3));
    // Sun path: a glittering column on the water, widest near the horizon.
    float path = 1.0 - smoothstep(0.4, 3.2 + max(0.0, -vWorld.z) * 0.12, abs(vWorld.x));
    vec3 col = mix(vec3(0.07, 0.035, 0.04), vec3(0.38, 0.16, 0.08), smoothstep(4.0, 24.0, -vWorld.z + 8.0));
    col += vec3(1.0, 0.56, 0.24) * streak * (0.35 + 1.2 * path);
    col += vec3(1.0, 0.5, 0.2) * path * 0.12;
    float alpha = 1.0 - smoothstep(16.0, 30.0, r);
    gl_FragColor = vec4(col, alpha);
  }
`

const sunFrag = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float disc = 1.0 - smoothstep(0.30, 0.33, d);
    float glow = pow(max(0.0, 1.0 - d), 2.4);
    vec3 core = mix(vec3(1.0, 0.62, 0.28), vec3(1.0, 0.86, 0.6), 1.0 - smoothstep(0.0, 0.3, d));
    vec3 col = core * disc + vec3(1.0, 0.48, 0.18) * glow * 0.9;
    gl_FragColor = vec4(col, max(disc, glow * 0.85));
  }
`

const sunVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

type Shared = { uTime: { value: number }; uRise: { value: number } }

function City({ material }: { material: THREE.ShaderMaterial }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), [])
  const towers = useMemo(() => {
    const rand = seeded(11)
    const list: { x: number; z: number; w: number; d: number; h: number }[] = []
    for (let gx = -12; gx <= 12; gx += 1) {
      for (let gz = -6; gz <= 3; gz += 1) {
        const x = gx * 1.15 + (rand() - 0.5) * 0.5
        const z = gz * 1.2 + (rand() - 0.5) * 0.5
        // Keep the landmarks and the water in front of them clear.
        const landmark = Math.abs(x) < 1.6 && Math.abs(z) < 1.8
        const nearSide = (Math.abs(x + 5) < 1.6 || Math.abs(x - 5) < 1.6) && z > -1.5
        if (landmark || nearSide || (z > 0.5 && Math.abs(x) < 8) || rand() < 0.3) continue
        const centre = Math.max(0, 1 - Math.abs(x) / 14)
        list.push({ x, z, w: 0.35 + rand() * 0.45, d: 0.35 + rand() * 0.45, h: 0.6 + rand() ** 2 * 4.6 * (0.4 + centre) })
      }
    }
    return list
  }, [])

  useLayoutEffect(() => {
    const m = new THREE.Object3D()
    towers.forEach((t, i) => {
      m.position.set(t.x, 0, t.z)
      m.scale.set(t.w, t.h, t.d)
      m.updateMatrix()
      mesh.current?.setMatrixAt(i, m.matrix)
    })
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
  }, [towers])

  return <instancedMesh ref={mesh} args={[box, material, towers.length]} frustumCulled={false} />
}

/** Tiered central spire. */
function Spire({ material }: { material: THREE.ShaderMaterial }) {
  const tiers = [
    [0.95, 2.4],
    [0.74, 2.1],
    [0.55, 1.9],
    [0.39, 1.7],
    [0.25, 1.5],
    [0.14, 1.3],
  ]
  let y = 0
  return (
    <group>
      {tiers.map(([r, h], i) => {
        const at = y + h / 2
        y += h
        return (
          <mesh key={r} position={[0, at, 0]} rotation={[0, i * 0.5, 0]} material={material}>
            <cylinderGeometry args={[r * 0.86, r, h, 6]} />
            <Edges color={GOLD} />
          </mesh>
        )
      })}
      <mesh position={[0, y + 0.9, 0]}>
        <cylinderGeometry args={[0.008, 0.045, 1.8, 8]} />
        <meshBasicMaterial color={GOLD} />
      </mesh>
    </group>
  )
}

/** Curved sail-shaped tower. */
function Sail({ material }: { material: THREE.ShaderMaterial }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(1.7, 0)
    shape.quadraticCurveTo(1.9, 3.4, 0, 6.2)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false, curveSegments: 24 }).translate(-0.85, 0, -0.25)
  }, [])
  return (
    <group position={[-5, 0, 0.2]} rotation={[0, 0.35, 0]}>
      <mesh geometry={geometry} material={material}>
        <Edges color={GOLD} threshold={20} />
      </mesh>
      <mesh position={[-0.9, 3.5, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 7, 8]} />
        <meshBasicMaterial color={GOLD} />
      </mesh>
    </group>
  )
}

/** Stack of rotating floor slabs. */
function Twist({ material }: { material: THREE.ShaderMaterial }) {
  return (
    <group position={[5, 0, 0.1]}>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} position={[0, 0.13 + i * 0.27, 0]} rotation={[0, i * 0.075, 0]} material={material}>
          <boxGeometry args={[0.95, 0.25, 0.95]} />
          <Edges color="#a88a4c" />
        </mesh>
      ))}
    </group>
  )
}

/** Gold lattice dome, a nod to Abu Dhabi's museum architecture. */
function Dome() {
  return (
    <group position={[8.6, 0.2, 2.2]}>
      {[0, 0.45].map((turn) => (
        <mesh key={turn} rotation={[0, turn, 0]} scale={[1, 0.42, 1]}>
          <sphereGeometry args={[2.1 - turn * 0.12, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/** Low sun behind the skyline; always faces the camera and sinks as the banner scrolls by. */
function Sun({ flight }: { flight: RefObject<number> }) {
  const ref = useRef<THREE.Mesh>(null)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: sunVert,
        fragmentShader: sunFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    [],
  )
  useFrame(({ camera }) => {
    const sun = ref.current
    if (!sun) return
    sun.position.set(0, 7.5 - flight.current * 5.5, SUN_Z)
    sun.quaternion.copy(camera.quaternion)
  })
  return (
    <mesh ref={ref} material={material} renderOrder={-1}>
      <planeGeometry args={[30, 30]} />
    </mesh>
  )
}

function Halo({ y, radius, speed, color }: { y: number; radius: number; speed: number; color: string }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * speed
  })
  return (
    <group ref={ref} position={[0, y, 0]}>
      <mesh rotation={[Math.PI / 2.15, 0, 0]}>
        <torusGeometry args={[radius, 0.012, 8, 160, Math.PI * 1.55]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} />
      </mesh>
    </group>
  )
}

/** Drifting gold dust. */
function Dust() {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const rand = seeded(5)
    const data = new Float32Array(500 * 3)
    for (let i = 0; i < 500; i += 1) data.set([(rand() - 0.5) * 28, rand() * 14, (rand() - 0.5) * 16], i * 3)
    return data
  }, [])
  useFrame((state) => {
    if (ref.current) ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.7
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={GOLD} size={0.05} transparent opacity={0.8} depthWrite={false} />
    </points>
  )
}

function Scene({ host, still }: { host: RefObject<HTMLDivElement | null>; still: boolean }) {
  const { camera, size } = useThree()
  const shared = useMemo<Shared>(() => ({ uTime: { value: 0 }, uRise: { value: 1 } }), [])
  const flight = useRef(still ? 0.6 : 0)
  const tower = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: towerVert, fragmentShader: towerFrag, uniforms: shared }),
    [shared],
  )
  const water = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: waterVert,
        fragmentShader: waterFrag,
        uniforms: shared,
        transparent: true,
        depthWrite: false,
      }),
    [shared],
  )

  useFrame((state) => {
    const t = still ? 0 : state.clock.elapsedTime
    shared.uTime.value = t
    shared.uRise.value = 1

    const rect = host.current?.getBoundingClientRect()
    const progress = rect ? THREE.MathUtils.clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1) : 0.5
    flight.current = still ? 0.6 : progress

    const narrow = Math.max(0, 1.3 - size.width / size.height)
    const angle = (flight.current - 0.55) * 0.9 + Math.sin(t * 0.12) * 0.08 + state.pointer.x * 0.05
    const distance = 37 - flight.current * 9 + narrow * 15
    camera.position.set(Math.sin(angle) * distance, 8 - flight.current * 4 + state.pointer.y * 0.5, Math.cos(angle) * distance)
    camera.lookAt(0, 4.4, 0)
  })

  // Shift the picture up so the skyline sits above the banner's text.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.setViewOffset(size.width, size.height, 0, size.height * 0.11, size.width, size.height)
    cam.updateProjectionMatrix()
  }, [camera, size])

  return (
    <>
      <Sun flight={flight} />
      <City material={tower} />
      <Spire material={tower} />
      <Sail material={tower} />
      <Twist material={tower} />
      <Dome />
      <Halo y={7.4} radius={1.7} speed={0.35} color={GOLD} />
      <Halo y={4.2} radius={2.5} speed={-0.22} color={TANGERINE} />
      <Dust />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={water}>
        <planeGeometry args={[70, 70]} />
      </mesh>
    </>
  )
}

export default function SkylineScene() {
  const reduced = useReducedMotion()
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [booted, setBooted] = useState(false)

  // Draw the skyline as soon as the page is up, while the reader is still on
  // the products above, so the banner is already complete when it scrolls in.
  useEffect(() => {
    const el = host.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '60% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={host} className="lv-uae__scene" role="img" aria-label="Animated 3D illustration of an Emirates skyline at sunset">
      <Canvas
        dpr={[1, 1.15]}
        frameloop={visible || !booted ? 'always' : 'never'}
        onCreated={() => {
          window.setTimeout(() => setBooted(true), 500)
        }}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        camera={{ fov: 38, near: 0.5, far: 120, position: [0, 8, 30] }}
      >
        <Scene host={host} still={reduced} />
      </Canvas>
    </div>
  )
}
