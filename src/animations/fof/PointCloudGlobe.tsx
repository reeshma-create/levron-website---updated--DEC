import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { assetUrl } from '@/utils/assets'

/**
 * Levron palette globe — FoF green #031610, emerald #3d9b6a, gold #d4b06a.
 * Sharp small dots, soft rim, no mirror chrome.
 */

const CORE = '#031610'
const EMERALD = new THREE.Color('#3d9b6a')
const EMERALD_DEEP = new THREE.Color('#2a6b52')
const EMERALD_SOFT = new THREE.Color('#6fc895')
const GOLD = new THREE.Color('#d4b06a')

function buildLandDots(img: HTMLImageElement, radius: number, step: number) {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  if (!w || !h) return null
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  let data: Uint8ClampedArray
  try {
    ctx.drawImage(img, 0, 0)
    data = ctx.getImageData(0, 0, w, h).data
  } catch (err) {
    console.error('[PointCloudGlobe] topology sample failed', err)
    return null
  }

  const pos: number[] = []
  const col: number[] = []
  const siz: number[] = []
  const tmp = new THREE.Vector3()
  const c = new THREE.Color()

  for (let lat = -85; lat <= 85; lat += step) {
    const latRad = (lat * Math.PI) / 180
    const lonStep = step / Math.max(0.25, Math.cos(latRad))
    for (let lon = -180; lon < 180; lon += lonStep) {
      const u = (lon + 180) / 360
      const v = 1 - (lat + 90) / 180
      const px = Math.min(w - 1, Math.max(0, (u * w) | 0))
      const py = Math.min(h - 1, Math.max(0, (v * h) | 0))
      const elev = data[(py * w + px) * 4] / 255
      if (elev <= 0.17) continue

      const phi = (90 - lat) * (Math.PI / 180)
      const theta = (lon + 180) * (Math.PI / 180)
      tmp.set(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta),
      )
      pos.push(tmp.x, tmp.y, tmp.z)

      // Brand blend: deep emerald → soft emerald → quiet gold on peaks
      if (elev > 0.58) {
        c.copy(EMERALD_SOFT).lerp(GOLD, (elev - 0.58) * 1.4)
      } else {
        c.copy(EMERALD_DEEP).lerp(EMERALD, elev * 1.2).lerp(EMERALD_SOFT, elev * 0.45)
      }
      col.push(c.r, c.g, c.b)
      siz.push(0.52 + elev * 0.26)
    }
  }

  if (!pos.length) return null
  return {
    positions: new Float32Array(pos),
    colors: new Float32Array(col),
    sizes: new Float32Array(siz),
  }
}

const pointVert = /* glsl */ `
  attribute float aSize;
  uniform float uPointScale;
  varying vec3 vColor;
  varying float vNDotV;
  void main() {
    vColor = color;
    vec3 viewN = normalize(normalMatrix * normalize(position));
    vNDotV = abs(viewN.z);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (uPointScale / max(14.0, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`

const pointFrag = /* glsl */ `
  varying vec3 vColor;
  varying float vNDotV;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.42) discard;
    float a = 1.0 - smoothstep(0.2, 0.42, d);
    a *= mix(0.4, 1.0, smoothstep(0.05, 0.85, vNDotV));
    gl_FragColor = vec4(vColor, a);
  }
`

const rimVert = /* glsl */ `
  varying float vRim;
  void main() {
    vec3 n = normalize(normalMatrix * normal);
    vec3 v = normalize(-(modelViewMatrix * vec4(position, 1.0)).xyz);
    vRim = pow(1.0 - max(0.0, dot(n, v)), 2.6);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const rimFrag = /* glsl */ `
  varying float vRim;
  void main() {
    // Emerald → soft gold rim (brand gradient, not chrome)
    vec3 emerald = vec3(0.239, 0.608, 0.416);
    vec3 gold = vec3(0.831, 0.690, 0.416);
    vec3 c = mix(emerald, gold, vRim * 0.55);
    gl_FragColor = vec4(c, vRim * 0.42);
  }
`

type Props = {
  radius?: number
  lite?: boolean
  progress?: MutableRefObject<number>
}

export function PointCloudGlobe({ radius = 0.5, lite = false, progress }: Props) {
  const root = useRef<THREE.Group>(null)
  const lastT = useRef(0)
  const topo = useLoader(THREE.TextureLoader, assetUrl('/fof/earth-topology.png'))

  const cloud = useMemo(() => {
    const img = topo.image as HTMLImageElement | undefined
    if (!img?.width) return null
    // Fewer dots on phones: the globe is smaller and the GPU slower.
    return buildLandDots(img, radius * 0.86, lite ? 1.4 : 0.95)
  }, [topo, radius, lite])

  const geo = useMemo(() => {
    if (!cloud) return null
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(cloud.positions, 3))
    g.setAttribute('color', new THREE.BufferAttribute(cloud.colors, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(cloud.sizes, 1))
    return g
  }, [cloud])

  const pointMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pointVert,
        fragmentShader: pointFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        vertexColors: true,
        toneMapped: false,
        uniforms: {
          uPointScale: { value: lite ? 115 : 175 },
        },
      }),
    [lite],
  )

  const rimMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: rimVert,
        fragmentShader: rimFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
      }),
    [],
  )

  useEffect(
    () => () => {
      geo?.dispose()
      pointMat.dispose()
      rimMat.dispose()
    },
    [geo, pointMat, rimMat],
  )

  useFrame((_, delta) => {
    if (!root.current) return
    const t = progress?.current ?? 0
    const dT = t - lastT.current
    lastT.current = t
    root.current.rotation.y += delta * 0.12 + dT * 1.6
  })

  const segs = lite ? 36 : 80
  const r = radius

  return (
    <group>
      <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -r * 1.015, 0]}>
          <ringGeometry args={[r * 0.52, r * 0.78, 96]} />
          <meshBasicMaterial
            color="#3d9b6a"
            transparent
            opacity={lite ? 0.12 : 0.15}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -r * 1.012, 0]}>
          <ringGeometry args={[r * 0.62, r * 0.68, 96]} />
          <meshBasicMaterial
            color="#d4b06a"
            transparent
            opacity={lite ? 0.11 : 0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[1.08, 0.32, 0.1]}>
          <torusGeometry args={[r * 1.05, 0.002, 8, 160]} />
          <meshBasicMaterial color="#3d9b6a" transparent opacity={lite ? 0.28 : 0.34} depthWrite={false} />
        </mesh>
        <mesh rotation={[0.48, -0.7, 0.75]}>
          <torusGeometry args={[r * 1.1, 0.0016, 6, 120]} />
          <meshBasicMaterial color="#d4b06a" transparent opacity={lite ? 0.18 : 0.22} depthWrite={false} />
        </mesh>
      </>

      <group ref={root} rotation={[0.22, -0.35, 0]}>
        <mesh>
          <sphereGeometry args={[r * 0.83, segs, Math.floor(segs * 0.6)]} />
          <meshBasicMaterial color={lite ? '#0a2a1c' : CORE} />
        </mesh>
        <mesh>
          <sphereGeometry args={[r * (lite ? 0.87 : 0.855), lite ? 28 : 40, lite ? 20 : 28]} />
          <meshBasicMaterial color="#1a4d35" transparent opacity={lite ? 0.35 : 0.2} depthWrite={false} />
        </mesh>
        {geo ? <points geometry={geo} material={pointMat} /> : null}
      </group>

      <mesh material={rimMat}>
        <sphereGeometry args={[r * (lite ? 0.98 : 0.995), segs, Math.floor(segs * 0.6)]} />
      </mesh>

      <mesh>
        <sphereGeometry args={[r, segs, Math.floor(segs * 0.6)]} />
        <meshBasicMaterial color={CORE} transparent opacity={lite ? 0.1 : 0.14} depthWrite={false} />
      </mesh>
    </group>
  )
}
