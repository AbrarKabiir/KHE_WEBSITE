import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import * as THREE from 'three'
import { BOUNDARY, BUILDINGS, GATES, MOSQUE, OFFICE, OUTER_ROADS, PLAYGROUND, PUMPS, ROADS, TREES, VACANCIES, flatInfo, pad2 } from '@/lib/estate'
import { FACADE, bayX, facadeCanvas } from '@/lib/facade'

/* World units: 1 = 10 plan units. Plan (X, Y) → world (x, z). */
export const toWorld = (X: number, Y: number): [number, number] => [(X - 460) / 10, (Y - 220) / 10]
export const BW = 8.4
export const BD = 2.2
export const FLOOR_H = 0.66
export const BH = FLOOR_H * 5
export const floorCenterY = (f: number) => (f - 0.5) * FLOOR_H
/** World x-offset (from building centre) of a flat bay's centre. */
export const bayCenter = (bay: number) => -BW / 2 + ((bayX(bay) + FACADE.bay / 2) / FACADE.W) * BW

export type View = 'aerial' | 'iso' | 'ground'
export type Env = 'day' | 'evening'
export type Selection = { b: number | null; floor: number | null; flat: number | null }
export type Layers = { vacancies: boolean; office: boolean; labels: boolean }

export type EstateHandle = { zoom: (d: number) => void; rotate: (a: number) => void; reset: () => void }

const vacSet = new Set(VACANCIES.map((v) => v.building))

type Label = { key: string; pos: [number, number, number]; node: ReactNode }

/** Projects world-space label anchors onto a plain DOM layer every frame (constant size, no extra React roots). */
function Projector({ labels, refs }: { labels: Label[]; refs: MutableRefObject<Record<string, HTMLDivElement | null>> }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    for (const l of labels) {
      const el = refs.current[l.key]
      if (!el) continue
      v.set(l.pos[0], l.pos[1], l.pos[2]).project(camera)
      if (v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) {
        el.style.visibility = 'hidden'
        continue
      }
      el.style.visibility = 'visible'
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) translate(-50%, -100%)`
    }
  })
  return null
}

function useFacadeTextures(night: boolean) {
  return useMemo(() => {
    const canvas = facadeCanvas(night, 2)
    const make = (offset: number, rep: number) => {
      const t = new THREE.CanvasTexture(canvas)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      t.repeat.set(1, rep)
      t.offset.set(0, offset)
      return t
    }
    const { H, parapet, floorH } = FACADE
    const floors = [1, 2, 3, 4, 5].map((f) => make((H - parapet - (6 - f) * floorH) / H, floorH / H))
    const parapetTex = make((H - parapet) / H, parapet / H)
    return { floors, parapet: parapetTex }
  }, [night])
}

function Building({ id, x, z, sel, layers, env, onSelect, hover, setHover }: { id: number; x: number; z: number; sel: Selection; layers: Layers; env: Env; onSelect: (s: Selection) => void; hover: number | null; setHover: (n: number | null) => void }) {
  const tex = useFacadeTextures(env === 'evening')
  const isSel = sel.b === id
  const anySel = sel.b !== null
  const faded = anySel && !isSel
  const floorMode = isSel && sel.floor !== null
  const side = useMemo(() => new THREE.MeshStandardMaterial({ color: env === 'evening' ? '#8a7f70' : '#e4d5bc', roughness: 0.95 }), [env])
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ color: env === 'evening' ? '#7a7062' : '#efe6d4', roughness: 1 }), [env])
  const floorMats = useMemo(
    () =>
      tex.floors.map((t) => {
        const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })
        if (env === 'evening') {
          m.emissiveMap = t
          m.emissive = new THREE.Color('#ffffff')
          m.emissiveIntensity = 0.55
        }
        return m
      }),
    [tex, env],
  )
  const parapetMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex.parapet, roughness: 0.9 }), [tex])
  useEffect(() => {
    const op = faded ? 0.28 : 1
    ;[side, roof, parapetMat, ...floorMats].forEach((m) => {
      m.transparent = op < 1
      m.opacity = op
      m.depthWrite = op === 1
    })
  }, [faded, side, roof, parapetMat, floorMats])

  const vac = VACANCIES.filter((v) => v.building === id)
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHover(id)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    setHover(null)
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (!isSel) onSelect({ b: id, floor: null, flat: null })
  }

  return (
    <group position={[x, 0, z]}>
      {[1, 2, 3, 4, 5].map((f) => {
        const hidden = floorMode && f > sel.floor!
        if (hidden) return null
        const mats = [side, side, roof, roof, floorMats[f - 1], floorMats[f - 1]]
        return (
          <mesh key={f} position={[0, floorCenterY(f), 0]} material={mats} castShadow receiveShadow onPointerOver={over} onPointerOut={out} onClick={click}>
            <boxGeometry args={[BW, FLOOR_H, BD]} />
          </mesh>
        )
      })}
      {!floorMode && (
        <mesh position={[0, BH + 0.1, 0]} material={[parapetMat, parapetMat, roof, roof, parapetMat, parapetMat]} castShadow onPointerOver={over} onPointerOut={out} onClick={click}>
          <boxGeometry args={[BW + 0.04, 0.2, BD + 0.04]} />
        </mesh>
      )}
      {(isSel || hover === id) && !floorMode && (
        <mesh position={[0, BH / 2 + 0.05, 0]}>
          <boxGeometry args={[BW + 0.3, BH + 0.5, BD + 0.3]} />
          <meshBasicMaterial color="#c5a46d" wireframe transparent opacity={isSel ? 0.9 : 0.45} />
        </mesh>
      )}
      {floorMode && <FloorFlats id={id} floor={sel.floor!} flat={sel.flat} onSelect={onSelect} />}
      {layers.vacancies &&
        !floorMode &&
        vac.map((v) => {
          const fi = flatInfo(id, v.flat)
          return (
            <mesh key={v.id} position={[bayCenter(fi.bay), floorCenterY(fi.floor), BD / 2 + 0.06]}>
              <boxGeometry args={[(FACADE.bay / FACADE.W) * BW * 0.92, FLOOR_H * 0.86, 0.08]} />
              <meshStandardMaterial color="#c5a46d" emissive="#c5a46d" emissiveIntensity={0.9} transparent opacity={0.85} />
            </mesh>
          )
        })}
      {layers.vacancies && vacSet.has(id) && !anySel && (
        <mesh position={[BW / 2 - 0.4, BH + 2.2, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 4, 8]} />
          <meshBasicMaterial color="#c5a46d" transparent opacity={0.7} />
        </mesh>
      )}
      {layers.office && id === OFFICE.building && <OfficeMarker floorMode={floorMode} />}
    </group>
  )
}

function OfficeMarker({ floorMode }: { floorMode: boolean }) {
  const fi = flatInfo(OFFICE.building, OFFICE.flat)
  const x = bayCenter(fi.bay)
  const y = floorMode ? floorCenterY(1) + 1.6 : BH + 1.6
  return (
    <group position={[x, 0, BD / 2 + 0.2]}>
      <mesh position={[0, y, 0]}>
        <sphereGeometry args={[0.32, 20, 20]} />
        <meshStandardMaterial color="#b5573b" emissive="#b5573b" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, (y + floorCenterY(1)) / 2, 0]}>
        <cylinderGeometry args={[0.03, 0.03, y - floorCenterY(1), 6]} />
        <meshBasicMaterial color="#b5573b" />
      </mesh>
    </group>
  )
}

function FloorFlats({ id, floor, flat, onSelect }: { id: number; floor: number; flat: number | null; onSelect: (s: Selection) => void }) {
  const nums = [10 + 2 * floor, 9 + 2 * floor, 2 * floor, 2 * floor - 1]
  const w = (FACADE.bay / FACADE.W) * BW
  const y = floorCenterY(floor) + FLOOR_H / 2 + 0.36
  return (
    <group>
      {nums.map((n, bay) => {
        const isSel = flat === n
        const office = id === OFFICE.building && n === OFFICE.flat
        const vac = VACANCIES.some((v) => v.building === id && v.flat === n)
        const color = isSel ? '#c5a46d' : office ? '#b5573b' : vac ? '#e3cf9f' : '#f5f2e9'
        return (
          <group key={n} position={[bayCenter(bay), y, 0]}>
            <mesh
              castShadow
              onClick={(e) => {
                e.stopPropagation()
                onSelect({ b: id, floor, flat: n })
              }}
              onPointerOver={(e) => {
                e.stopPropagation()
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => (document.body.style.cursor = '')}
            >
              <boxGeometry args={[w * 0.94, 0.7, BD * 0.92]} />
              <meshStandardMaterial color={color} transparent opacity={isSel ? 0.95 : 0.78} roughness={0.6} />
            </mesh>
          </group>
        )
      })}
      {[0, 1].map((i) => (
        <mesh key={i} position={[(bayCenter(i * 2) + bayCenter(i * 2 + 1)) / 2, y, 0]}>
          <boxGeometry args={[((FACADE.stair / FACADE.W) * BW) * 0.8, 0.9, BD * 0.6]} />
          <meshStandardMaterial color="#c26a4c" transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  )
}

function Ground({ env }: { env: Env }) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape()
    BOUNDARY.forEach(([X, Y], i) => {
      const [x, z] = toWorld(X, Y)
      if (i === 0) shape.moveTo(x, -z)
      else shape.lineTo(x, -z)
    })
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: false })
  }, [])
  const night = env === 'evening'
  return (
    <group>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
        <meshStandardMaterial attach="material-0" color={night ? '#46684a' : '#86a86b'} roughness={1} />
        <meshStandardMaterial attach="material-1" color={night ? '#1a221d' : '#3b4a40'} roughness={1} />
      </mesh>
      {/* table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.22, 0]} receiveShadow>
        <planeGeometry args={[400, 300]} />
        <meshStandardMaterial color={night ? '#141e1a' : '#c9cdbf'} roughness={1} />
      </mesh>
      {Object.values(OUTER_ROADS).map((r) =>
        r.pts.slice(1).map((p, i) => <RoadSeg key={r.label + i} a={r.pts[i]} b={p} w={3.4} y={-1.18} color={night ? '#3a423e' : '#9da397'} />),
      )}
      {ROADS.map((r, k) => r.slice(1).map((p, i) => <RoadSeg key={`${k}-${i}`} a={r[i]} b={p} w={1.5} y={0.012} color={night ? '#6b706a' : '#ddd6c6'} />))}
      {/* playground */}
      {(() => {
        const [x, z] = toWorld(PLAYGROUND.x + PLAYGROUND.w / 2, PLAYGROUND.y + PLAYGROUND.h / 2)
        const w = PLAYGROUND.w / 10
        const d = PLAYGROUND.h / 10
        return (
          <group position={[x, 0.02, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[w, d]} />
              <meshStandardMaterial color={night ? '#4f7a4f' : '#9cbf74'} roughness={1} />
            </mesh>
            <lineSegments rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <edgesGeometry args={[new THREE.PlaneGeometry(w - 0.6, d - 0.6)]} />
              <lineBasicMaterial color="#f5f2e9" transparent opacity={0.8} />
            </lineSegments>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
              <ringGeometry args={[1.3, 1.42, 40]} />
              <meshBasicMaterial color="#f5f2e9" transparent opacity={0.8} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
              <planeGeometry args={[0.12, d - 0.6]} />
              <meshBasicMaterial color="#f5f2e9" transparent opacity={0.8} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[(s * (w - 0.6)) / 2, 0.4, 0]}>
                <boxGeometry args={[0.08, 0.8, 2.2]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            ))}
          </group>
        )
      })()}
    </group>
  )
}

function RoadSeg({ a, b, w, y, color }: { a: [number, number]; b: [number, number]; w: number; y: number; color: string }) {
  const [ax, az] = toWorld(...a)
  const [bx, bz] = toWorld(...b)
  const len = Math.hypot(bx - ax, bz - az) + w
  const ang = Math.atan2(bz - az, bx - ax)
  return (
    <mesh position={[(ax + bx) / 2, y, (az + bz) / 2]} rotation={[-Math.PI / 2, 0, -ang]} receiveShadow>
      <planeGeometry args={[len, w]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
}

function Trees({ env, clear }: { env: Env; clear: [number, number] | null }) {
  const canopy = useRef<THREE.InstancedMesh>(null)
  const trunk = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const day = ['#4f7d45', '#62904f', '#3f6a3d']
    const night = ['#2f5638', '#3a6342', '#284a31']
    const c = new THREE.Color()
    TREES.forEach((t, i) => {
      const [x, z] = toWorld(t.x, t.y)
      const hide = clear && Math.abs(x - clear[0]) < 8.5 && Math.abs(z - clear[1]) < 6.5 && z > clear[1] - 1
      const r = hide ? 0.0001 : (t.r / 10) * 0.9
      const h = 0.9 + r * 2.1
      m.compose(new THREE.Vector3(x, h, z), q, new THREE.Vector3(r * 1.05, r * 0.95, r * 1.05))
      canopy.current!.setMatrixAt(i, m)
      canopy.current!.setColorAt(i, c.set((env === 'evening' ? night : day)[t.tone]))
      m.compose(new THREE.Vector3(x, h / 2, z), q, new THREE.Vector3(hide ? 0.0001 : 1, hide ? 0.0001 : h, hide ? 0.0001 : 1))
      trunk.current!.setMatrixAt(i, m)
    })
    canopy.current!.instanceMatrix.needsUpdate = true
    if (canopy.current!.instanceColor) canopy.current!.instanceColor.needsUpdate = true
    trunk.current!.instanceMatrix.needsUpdate = true
  }, [env, clear?.[0], clear?.[1]])
  return (
    <group>
      <instancedMesh ref={canopy} args={[undefined, undefined, TREES.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[undefined, undefined, TREES.length]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 1, 6]} />
        <meshStandardMaterial color="#5a4632" roughness={1} />
      </instancedMesh>
    </group>
  )
}

function Landmarks({ env, layers }: { env: Env; layers: Layers }) {
  const [mx, mz] = toWorld(MOSQUE.x, MOSQUE.y)
  const night = env === 'evening'
  return (
    <group>
      <group position={[mx, 0, mz]}>
        <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[MOSQUE.w / 10, 1.4, MOSQUE.h / 10]} />
          <meshStandardMaterial color={night ? '#9b978a' : '#f2eee4'} emissive={night ? '#ffd28a' : '#000'} emissiveIntensity={night ? 0.15 : 0} />
        </mesh>
        <mesh position={[0, 1.4 + 0.45, 0]} rotation={[0, Math.PI / 4, 0]} scale={[MOSQUE.w / 10 / 1.3, 1, MOSQUE.h / 10 / 1.3]} castShadow>
          <coneGeometry args={[1, 0.9, 4]} />
          <meshStandardMaterial color="#3f8a5e" roughness={0.6} />
        </mesh>
      </group>
      {GATES.map((g) => {
        const [gx, gz] = toWorld(g.x, g.y)
        return (
          <group key={g.id} position={[gx, 0, gz]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 1.0, 0.75, 0]} castShadow>
                <boxGeometry args={[0.35, 1.5, 0.35]} />
                <meshStandardMaterial color="#c5a46d" />
              </mesh>
            ))}
            <mesh position={[0, 1.55, 0]} castShadow>
              <boxGeometry args={[2.4, 0.16, 0.3]} />
              <meshStandardMaterial color="#102c21" />
            </mesh>
          </group>
        )
      })}
      {PUMPS.map((p, i) => {
        const [px, pz] = toWorld(p.x, p.y)
        return (
          <mesh key={i} position={[px, 0.3, pz]} castShadow>
            <boxGeometry args={[0.7, 0.6, 0.7]} />
            <meshStandardMaterial color="#b8b2a4" />
          </mesh>
        )
      })}
    </group>
  )
}

export type Focus = 'mosque' | 'playground' | 'gate1' | 'gate2' | null

export function cameraFor(view: View, sel: Selection, focus: Focus = null): [number, number, number, number, number, number] {
  if (!sel.b && focus) {
    const pt = focus === 'mosque' ? toWorld(MOSQUE.x, MOSQUE.y) : focus === 'playground' ? toWorld(PLAYGROUND.x + PLAYGROUND.w / 2, PLAYGROUND.y + PLAYGROUND.h / 2) : toWorld(GATES[focus === 'gate1' ? 0 : 1].x, GATES[focus === 'gate1' ? 0 : 1].y)
    return [pt[0] + 6, 9, pt[1] + 14, pt[0], 0.5, pt[1]]
  }
  if (sel.b) {
    const b = BUILDINGS.find((k) => k.id === sel.b)!
    const [x, z] = toWorld(b.x, b.y)
    if (sel.flat && sel.floor) {
      const fi = flatInfo(sel.b, sel.flat)
      const fx = x + bayCenter(fi.bay)
      const y = floorCenterY(sel.floor)
      return [fx + 2.5, y + 5, z + 8.5, fx, y, z]
    }
    if (sel.floor) {
      const y = floorCenterY(sel.floor)
      return [x + 2.5, y + 9, z + 13, x, y, z]
    }
    return [x + 10, 9.5, z + 19, x, 1.6, z]
  }
  if (view === 'aerial') return [6, 92, 22, 6, 0, -1]
  if (view === 'ground') {
    const [gx, gz] = toWorld(GATES[0].x, GATES[0].y)
    return [gx - 1.5, 1.7, gz + 9, gx + 2, 2.2, gz - 6]
  }
  return [-48, 44, 58, 6, 0, -2]
}

function Rig({ view, sel, focus, reduced, handle }: { view: View; sel: Selection; focus: Focus; reduced: boolean; handle: React.Ref<EstateHandle> }) {
  const ref = useRef<CameraControls>(null)
  const { size } = useThree()
  const mobile = size.width < 700
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const [px, py, pz, tx, ty, tz] = cameraFor(view, sel, focus)
    const k = mobile && !sel.b ? 1.35 : mobile ? 1.15 : 1
    c.setLookAt(tx + (px - tx) * k, ty + (py - ty) * k, tz + (pz - tz) * k, tx, ty, tz, !reduced)
  }, [view, sel.b, sel.floor, sel.flat, focus, reduced, mobile])
  useImperativeHandle(handle, () => ({
    zoom: (d) => ref.current?.dolly(d, !reduced),
    rotate: (a) => ref.current?.rotate(a, 0, !reduced),
    reset: () => {
      const [px, py, pz, tx, ty, tz] = cameraFor(view, sel, focus)
      ref.current?.setLookAt(px, py, pz, tx, ty, tz, !reduced)
    },
  }))
  return <CameraControls ref={ref} makeDefault smoothTime={0.6} minDistance={4} maxDistance={180} maxPolarAngle={Math.PI / 2 - 0.04} dollyToCursor />
}

type Props = { sel: Selection; onSelect: (s: Selection) => void; view: View; env: Env; layers: Layers; reduced: boolean; lowPower: boolean; focus?: Focus }

const Estate3D = forwardRef<EstateHandle, Props>(function Estate3D({ sel, onSelect, view, env, layers, reduced, lowPower, focus = null }, handle) {
  const [hover, setHover] = useState<number | null>(null)
  const night = env === 'evening'
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  const selB = sel.b ? BUILDINGS.find((k) => k.id === sel.b)! : null
  const clear = selB ? toWorld(selB.x, selB.y) : null
  const labels = useMemo(() => {
    const out: Label[] = []
    const chip = 'rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-medium tracking-wider whitespace-nowrap shadow-sm'
    BUILDINGS.forEach((b) => {
      const [x, z] = toWorld(b.x, b.y)
      const isSel = sel.b === b.id
      if (!layers.labels || (isSel && sel.floor)) return
      const faded = sel.b !== null && !isSel
      out.push({ key: `b${b.id}`, pos: [x, BH + (layers.vacancies && vacSet.has(b.id) && !sel.b ? 4.4 : 0.9), z], node: <div className={`${chip} ${isSel ? 'bg-gold text-forest-950' : faded ? 'bg-forest-950/40 text-ivory/60' : 'bg-forest-950/85 text-ivory'}`}>B-{pad2(b.id)}</div> })
    })
    if (layers.office) {
      const ob = BUILDINGS.find((k) => k.id === OFFICE.building)!
      const [x, z] = toWorld(ob.x, ob.y)
      const fi = flatInfo(OFFICE.building, OFFICE.flat)
      const floorMode = sel.b === OFFICE.building && sel.floor !== null
      out.push({ key: 'office', pos: [x + bayCenter(fi.bay), (floorMode ? floorCenterY(1) + 1.6 : BH + 1.6) + 0.5, z + BD / 2 + 0.2], node: <div className="rounded-[2px] bg-brick-ink px-2 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap text-white shadow">SOCIETY OFFICE · 01</div> })
    }
    if (sel.b && sel.floor) {
      const [x, z] = toWorld(selB!.x, selB!.y)
      const nums = [10 + 2 * sel.floor, 9 + 2 * sel.floor, 2 * sel.floor, 2 * sel.floor - 1]
      nums.forEach((n, bay) =>
        out.push({ key: `f${n}`, pos: [x + bayCenter(bay), floorCenterY(sel.floor!) + FLOOR_H / 2 + 0.95, z], node: <div className={`rounded-[2px] px-1.5 py-0.5 font-mono text-[12px] font-medium whitespace-nowrap shadow-sm ${sel.flat === n ? 'bg-forest-950 text-gold' : 'bg-white text-forest-950'}`}>{pad2(n)}</div> }),
      )
    }
    if (layers.labels) {
      const [mx, mz] = toWorld(MOSQUE.x, MOSQUE.y)
      out.push({ key: 'mosque', pos: [mx, 2.6, mz], node: <div className={`${chip} bg-botanical text-ivory`}>MOSQUE</div> })
      GATES.forEach((g) => {
        const [gx, gz] = toWorld(g.x, g.y)
        out.push({ key: `g${g.id}`, pos: [gx, 2.3, gz], node: <div className="rounded-full bg-gold px-2 py-0.5 font-mono text-[10.5px] font-medium tracking-wider whitespace-nowrap text-forest-950 shadow-sm">{g.label.toUpperCase()}</div> })
      })
      const [px, pz] = toWorld(PLAYGROUND.x + PLAYGROUND.w / 2, PLAYGROUND.y + PLAYGROUND.h / 2)
      out.push({ key: 'pg', pos: [px, 0.6, pz], node: <div className="font-mono text-[10.5px] tracking-[0.2em] whitespace-nowrap text-white [text-shadow:0_1px_4px_rgba(0,0,0,.5)]">PLAYGROUND</div> })
      const [cx2, cz2] = toWorld(1040, 240)
      out.push({ key: 'college', pos: [cx2, -1, cz2], node: <div className={`font-mono text-[10px] tracking-[0.16em] whitespace-nowrap ${night ? 'text-ivory/50' : 'text-forest-950/55'}`}>MIRPUR BANGLA COLLEGE</div> })
    }
    return out
  }, [sel.b, sel.floor, sel.flat, layers.labels, layers.office, layers.vacancies, night, selB])
  return (
    <div className="relative h-full w-full">
    <Canvas
      shadows={!lowPower}
      dpr={lowPower ? 1 : [1, 1.75]}
      camera={{ position: [-48, 44, 58], fov: 32, near: 0.5, far: 900 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
      onPointerMissed={() => setHover(null)}
      aria-label="Interactive 3D model of Kallyanpur Housing Estate"
    >
      <fog attach="fog" args={[night ? '#1b2533' : '#d7ddd3', 140, 360]} />
      <hemisphereLight args={[night ? '#7d8fb8' : '#e6eef2', night ? '#2c3b30' : '#6b7a58', night ? 1.0 : 1.1]} />
      <ambientLight intensity={night ? 0.3 : 0.15} />
      <directionalLight
        position={night ? [-60, 28, -30] : [55, 80, 40]}
        intensity={night ? 1.3 : 2.4}
        color={night ? '#ffb486' : '#fff1d8'}
        castShadow={!lowPower}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-camera-far={300}
        shadow-bias={-0.0004}
      />
      {night && (
        <>
          <pointLight position={[-10, 5, 8]} intensity={60} distance={45} color="#ffcf8a" />
          <pointLight position={[18, 5, 0]} intensity={60} distance={45} color="#ffcf8a" />
        </>
      )}
      <Ground env={env} />
      <Trees env={env} clear={clear} />
      <Landmarks env={env} layers={layers} />
      {BUILDINGS.map((b) => {
        const [x, z] = toWorld(b.x, b.y)
        return <Building key={b.id} id={b.id} x={x} z={z} sel={sel} layers={layers} env={env} onSelect={onSelect} hover={hover} setHover={setHover} />
      })}
      <Rig view={view} sel={sel} focus={focus} reduced={reduced} handle={handle} />
      <Projector labels={labels} refs={refs} />
    </Canvas>
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {labels.map((l) => (
        <div key={l.key} ref={(el) => { refs.current[l.key] = el }} className="absolute top-0 left-0 will-change-transform" style={{ visibility: 'hidden' }}>
          {l.node}
        </div>
      ))}
    </div>
    </div>
  )
})

export default Estate3D
