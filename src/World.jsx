import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'

export const BACKDROPS = ['morning','mandapam','courtyard','morning','dusk','courtyard','night']
const GAP = 14
// per scene: [asset, side(-1..1), height, depth]
const PROPS = [
  [['gate',-1,3.4,0],['urn',1,1.5,1],['lamp',.75,2,0]],
  [['pillar',-1,3,0],['pillar',1,3,0],['couple',0,2.5,.6]],
  [['peacock',-.85,2.2,1],['lamp',.85,2.2,1]],
  [['banana',-1,3.6,0],['mango',1,3.4,-1],['jasmine',-.6,1,1.5],['swing',.6,2.2,0]],
  [['lamp',-.9,2.4,1],['lamp',.9,2.4,1],['urn',-.5,1.2,0]],
  [['arch',0,3.2,-.5],['car',.4,1.7,1]],
  [['palm',-1,4,0],['temple',.9,2.6,-1]],
  [['lamp',-.8,2.4,1],['peacock',.8,2.4,1],['lotus',0,.7,1.5]],
]
const TINT = ['#ffffff','#fff6e6','#ffdca8','#c99ac4','#7f89c0'].map(c => new THREE.Color(c))
const tintAt = (p, out) => { const x = p * (TINT.length - 1), i = Math.min(TINT.length - 2, Math.floor(x)); return out.lerpColors(TINT[i], TINT[i+1], x - i) }

function canvasTexture(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d'))
  return new THREE.CanvasTexture(c)
}
const radial = color => canvasTexture(g => { const r = g.createRadialGradient(64,64,0,64,64,64); r.addColorStop(0,color); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0,0,128,128) })
const feather = () => canvasTexture(g => { const l = g.createLinearGradient(0,0,128,0); [[0,'#000'],[.2,'#fff'],[.8,'#fff'],[1,'#000']].forEach(s => l.addColorStop(...s)); g.fillStyle = l; g.fillRect(0,0,128,128) })
const kolam = () => canvasTexture(g => { g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 2
  for (let i = 0; i < 8; i++) { g.save(); g.translate(64,64); g.rotate(i*Math.PI/4); g.beginPath(); g.ellipse(0,-32,11,28,0,0,7); g.stroke(); g.beginPath(); g.arc(0,-50,3,0,7); g.fill(); g.restore() } })

function useArt(name) {
  const t = useLoader(THREE.TextureLoader, `./assets/${name}`); t.colorSpace = THREE.SRGBColorSpace; return t
}
function Backdrop({ name, i, mask, progress }) {
  const map = useArt(name + '.jpg'), mat = useRef()
  useFrame(() => tintAt(progress.current, mat.current.color))
  return <mesh position={[i*GAP, 0, -6 - (i % 2)*.05]} renderOrder={i-20}>
    <planeGeometry args={[21.5, 12.6]} />
    <meshBasicMaterial ref={mat} map={map} alphaMap={i ? mask : null} transparent depthWrite={false} />
  </mesh>
}
function Prop({ spec: [name, side, h, z], x, glow }) {
  const map = useArt(name + '.png'), ref = useRef(), light = useRef()
  const { width, height } = useThree(s => s.viewport)
  const w = h * map.image.width / map.image.height
  const px = x + side * Math.max(0, Math.min(width, 8)/2 - w*.3)
  const sways = ['banana','palm','mango','jasmine'].includes(name), lit = ['lamp','peacock'].includes(name)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (sways) ref.current.rotation.z = Math.sin(t*.9 + x) * .018
    if (light.current) light.current.opacity = .5 + Math.sin(t*9 + x + side)*.12
  })
  return <group position={[px, -Math.min(height, 7)*.48, z]}>
    <group ref={ref}>
      <mesh position-y={h/2}><planeGeometry args={[w,h]} /><meshBasicMaterial map={map} transparent alphaTest={.1} /></mesh>
    </group>
    {lit && <sprite position={[0,h*.95,.1]} scale={1.3}><spriteMaterial ref={light} map={glow} transparent blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>}
  </group>
}
function Petals({ count = 60 }) {
  const mesh = useRef(), dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(() => Array.from({ length: count }, () => [Math.random(), Math.random(), Math.random()]), [count])
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    seeds.forEach(([a,b,c], i) => {
      dummy.position.set(camera.position.x + (a-.5)*9 + Math.sin(t+i)*.3, 5 - ((b*10 + t*(.3+c*.4)) % 10), c*3 - 1)
      dummy.rotation.set(t*a, t*b, t*c + i); dummy.updateMatrix(); mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
    <circleGeometry args={[.07, 6]} /><meshBasicMaterial color="#e8517a" side={THREE.DoubleSide} />
  </instancedMesh>
}
function Journey({ progress }) {
  const sun = useRef(), eased = useRef(0)
  const tex = useMemo(() => ({ mask: feather(), glow: radial('rgba(255,190,80,1)'), kolam: kolam() }), [])
  const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  useFrame(({ camera }, dt) => {
    eased.current = still ? progress.current : THREE.MathUtils.damp(eased.current, progress.current, 3.5, dt)
    const p = eased.current, x = p * GAP * (BACKDROPS.length - 1)
    camera.position.set(x, still ? 0 : Math.sin(p*Math.PI*9)*.15, 6 + (still ? 0 : Math.abs(Math.sin(p*Math.PI*9))*.9))
    sun.current.position.set(x + 1.8 - p*3, 4 - p*7, -5.5)
    sun.current.material.opacity = Math.max(0, 1 - p*1.3)
  })
  return <>
    {BACKDROPS.map((n,i) => <Backdrop key={i} name={n} i={i} mask={tex.mask} progress={progress} />)}
    <sprite ref={sun} scale={3.5}><spriteMaterial map={tex.glow} transparent blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
    {PROPS.map((list,i) => <Suspense key={i} fallback={null}>{list.map((s,j) => <Prop key={j} spec={s} x={i*GAP} glow={tex.glow} />)}</Suspense>)}
    <mesh position={[0,-2.9,1]} rotation-x={-1.15}><planeGeometry args={[2.4,2.4]} /><meshBasicMaterial map={tex.kolam} transparent depthWrite={false} /></mesh>
    <Petals />
  </>
}
export default function World({ progress }) {
  return <div className="world"><Canvas flat dpr={[1,1.5]} camera={{ fov: 50, position: [0,0,6] }} gl={{ antialias: false }}>
    <Suspense fallback={null}><Journey progress={progress} /></Suspense>
  </Canvas></div>
}
