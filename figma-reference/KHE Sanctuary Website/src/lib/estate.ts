/* ------------------------------------------------------------------
   Estate geometry, traced from the society's own estate plaque map.
   Plan units: SVG viewBox 0 0 1100 560 (same orientation as the plaque:
   South at the top, North at the bottom, Kallyanpur Notun Bazar Road
   along the bottom edge, Darus Salam Road on the diagonal at right).
   ------------------------------------------------------------------ */

export const PLAN = { w: 1100, h: 560 }
export const BUILDING_W = 84
export const BUILDING_D = 22

export type Building = { id: number; code: string; x: number; y: number }

export const BUILDINGS: Building[] = [
  [1, 90, 273],
  [2, 178, 334],
  [3, 290, 333],
  [4, 320, 230],
  [5, 458, 228],
  [6, 458, 329],
  [7, 572, 328],
  [8, 570, 226],
  [9, 710, 326],
  [10, 710, 223],
  [11, 738, 121],
  [12, 860, 116],
].map(([id, x, y]) => ({ id, code: `B-${String(id).padStart(2, '0')}`, x, y }))

export const BOUNDARY: [number, number][] = [
  [30, 380],
  [30, 195],
  [250, 190],
  [250, 85],
  [440, 52],
  [600, 45],
  [1025, 30],
  [890, 378],
]

export const PLAYGROUND = { x: 450, y: 85, w: 150, h: 85 }
export const MOSQUE = { x: 830, y: 272, w: 44, h: 26 }
export const GATES = [
  { id: 1, label: 'Gate 1', x: 380, y: 379 },
  { id: 2, label: 'Gate 2', x: 640, y: 377 },
]
export const PUMPS = [
  { x: 806, y: 246 },
  { x: 258, y: 246 },
]

/** Internal estate roads as polylines (plan units). */
export const ROADS: [number, number][][] = [
  [[140, 281], [800, 281]],
  [[255, 188], [790, 188]],
  [[600, 86], [915, 86]],
  [[380, 378], [380, 188]],
  [[640, 376], [640, 86]],
  [[60, 224], [228, 224], [228, 281]],
  [[780, 86], [780, 281]],
]

/** Public roads outside the estate. */
export const OUTER_ROADS = {
  main: { label: 'Kallyanpur Notun Bazar Road', pts: [[0, 420], [918, 420]] as [number, number][] },
  darus: { label: 'Darus Salam Road', pts: [[905, 570], [928, 425], [1098, -10]] as [number, number][] },
}
export const COLLEGE = { label: 'Mirpur Bangla College', x: 1040, y: 230 }

/* --------------------------- flats ------------------------------ */

export type Flat = {
  building: number
  number: number
  floor: number
  portion: 'Left' | 'Right'
  side: 'Left' | 'Right' // side of its own staircase
  bay: number // 0..3, left → right on the front elevation
}

/** Front elevation: floor f → [left portion: 10+2f, 9+2f] [right portion: 2f, 2f−1]. */
export function floorFlats(f: number) {
  return [10 + 2 * f, 9 + 2 * f, 2 * f, 2 * f - 1]
}

export function flatInfo(building: number, number: number): Flat {
  const right = number <= 10
  const local = right ? number : number - 10
  const floor = Math.ceil(local / 2)
  const odd = number % 2 === 1
  const bay = (right ? 2 : 0) + (odd ? 1 : 0)
  return { building, number, floor, portion: right ? 'Right' : 'Left', side: odd ? 'Right' : 'Left', bay }
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
export const flatCode = (b: number, f: number) => `B-${pad2(b)} / ${pad2(f)}`

export const OFFICE = { building: 6, flat: 1 }
export const isOffice = (b: number, f: number) => b === OFFICE.building && f === OFFICE.flat

/* Sample, approved rental vacancies (clearly labeled in UI). */
export type Vacancy = {
  id: string
  building: number
  flat: number
  availableFrom: string
  rent: number
  approvedOn: string
  note: string
}
export const VACANCIES: Vacancy[] = [
  { id: 'V-0207', building: 2, flat: 7, availableFrom: '1st of next month', rent: 24000, approvedOn: 'Approved 6 days ago', note: 'Fourth floor, right portion. Faces the central green.' },
  { id: 'V-0514', building: 5, flat: 14, availableFrom: 'Available now', rent: 22000, approvedOn: 'Approved 2 weeks ago', note: 'Second floor, left portion. Near Gate 1.' },
  { id: 'V-0903', building: 9, flat: 3, availableFrom: 'In 3 weeks', rent: 21500, approvedOn: 'Approved 4 days ago', note: 'Second floor, right portion. Close to the mosque.' },
  { id: 'V-1118', building: 11, flat: 18, availableFrom: 'Available now', rent: 25000, approvedOn: 'Approved 9 days ago', note: 'Fourth floor, left portion. Overlooks the playground.' },
  { id: 'V-1205', building: 12, flat: 5, availableFrom: '1st of next month', rent: 23000, approvedOn: 'Approved yesterday', note: 'Third floor, right portion. Quiet corner of the estate.' },
]
export const vacancyAt = (b: number, f: number) => VACANCIES.find((v) => v.building === b && v.flat === f)

/* Sample: flats that already have an active primary account (registration blocked). */
export const REGISTERED = new Set(['3-4', '6-12', '6-2', '8-9', '10-15', '1-20'])

/* --------------------------- greenery --------------------------- */

function pointInPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
function distToSeg(px: number, py: number, [ax, ay]: [number, number], [bx, by]: [number, number]) {
  const dx = bx - ax,
    dy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

/** Deterministic tree placement inside the estate, away from roads and buildings. */
export const TREES: { x: number; y: number; r: number; tone: number }[] = (() => {
  let s = 1984
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const out: { x: number; y: number; r: number; tone: number }[] = []
  let guard = 0
  while (out.length < 240 && guard++ < 9000) {
    const x = 34 + rnd() * 990
    const y = 34 + rnd() * 344
    if (!pointInPoly(x, y, BOUNDARY)) continue
    const r = 5 + rnd() * 7
    if (BUILDINGS.some((b) => Math.abs(x - b.x) < BUILDING_W / 2 + r + 4 && Math.abs(y - b.y) < BUILDING_D / 2 + r + 4)) continue
    if (x > PLAYGROUND.x - 4 && x < PLAYGROUND.x + PLAYGROUND.w + 4 && y > PLAYGROUND.y - 4 && y < PLAYGROUND.y + PLAYGROUND.h + 4) continue
    if (Math.abs(x - MOSQUE.x) < 34 && Math.abs(y - MOSQUE.y) < 26) continue
    if (ROADS.some((rd) => rd.some((p, i) => i > 0 && distToSeg(x, y, rd[i - 1], p) < r + 9))) continue
    if (out.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + r) * 0.9)) continue
    out.push({ x, y, r, tone: Math.floor(rnd() * 3) })
  }
  return out
})()

export const ESTATE_FACTS = [
  { value: 12, label: 'Residential buildings', pad: 2 },
  { value: 240, label: 'Numbered flat units' },
  { value: 5, label: 'Floors per building' },
  { value: 2, label: 'Entrance gates' },
  { value: 1, label: 'Mosque' },
  { value: 1984, label: 'Established' },
]

export const SOCIETY = {
  name: 'Kallyanpur Estate Multipurpose Cooperative Society Ltd.',
  registration: '234/84',
  address: 'Kallyanpur Housing Estate, Darus Salam Road, Dhaka-1207',
  email: 'kallyanpurhousing1984@gmail.com',
  office: 'Building 06, Flat 01',
}
