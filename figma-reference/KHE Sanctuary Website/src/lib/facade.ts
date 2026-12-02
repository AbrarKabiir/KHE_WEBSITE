/* Front elevation of a KHE building as drawing primitives.
   Bays left → right: [even | stair | odd] [even | stair | odd], five floors. */

export const FACADE = { W: 840, H: 340, parapet: 20, floorH: 64, margin: 20, bay: 180, stair: 40 }

export const bayX = (bay: number) => {
  const { margin, bay: bw, stair } = FACADE
  return [margin, margin + bw + stair, margin + 2 * bw + stair, margin + 3 * bw + 2 * stair][bay]
}
export const stairX = (i: number) => FACADE.margin + FACADE.bay + i * (2 * FACADE.bay + FACADE.stair)
export const floorY = (floor: number) => FACADE.parapet + (5 - floor) * FACADE.floorH

type Rect = { x: number; y: number; w: number; h: number; fill: string }

export function facadeRects(night = false, seed = 7): Rect[] {
  const { W, H, parapet, floorH, bay, stair } = FACADE
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const r: Rect[] = []
  r.push({ x: 0, y: 0, w: W, h: H, fill: night ? '#6a6458' : '#efe3cf' })
  r.push({ x: 0, y: 0, w: W, h: parapet, fill: night ? '#5b3a2e' : '#c26a4c' })
  for (let f = 1; f <= 5; f++) {
    const y = floorY(f)
    r.push({ x: 0, y: y + floorH - 3, w: W, h: 3, fill: night ? '#2e2e29' : '#dccbb0' })
    for (let b = 0; b < 4; b++) {
      const x = bayX(b)
      for (const wx of [22, 104]) {
        const lit = night && rnd() > 0.38
        r.push({ x: x + wx - 3, y: y + 13, w: 60, h: 36, fill: night ? '#7a7366' : '#f9f3e7' })
        r.push({ x: x + wx, y: y + 16, w: 54, h: 30, fill: lit ? (rnd() > 0.5 ? '#f4cf86' : '#eab866') : night ? '#1f2a26' : '#43554d' })
        r.push({ x: x + wx + 26, y: y + 16, w: 2, h: 30, fill: night ? '#3a3a33' : '#f9f3e7' })
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    const x = stairX(i)
    r.push({ x, y: parapet, w: stair, h: H - parapet, fill: night ? '#7d5e50' : '#e9bfa8' })
    for (let f = 1; f <= 5; f++) {
      const lit = night && rnd() > 0.2
      r.push({ x: x + 16, y: floorY(f) + 26, w: 8, h: 30, fill: lit ? '#f0d79c' : night ? '#1f2a26' : '#56655e' })
    }
    r.push({ x: x + 10, y: H - 38, w: 20, h: 38, fill: night ? '#e9c27a' : '#3b2a22' })
  }
  r.push({ x: 2 * bay + stair + FACADE.margin - 1, y: parapet, w: 2, h: H - parapet, fill: night ? '#2e2e29' : '#d8c6a8' })
  return r
}

export function facadeDataURI(night = false) {
  const { W, H } = FACADE
  const body = facadeRects(night)
    .map((q) => `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${q.fill}"/>`)
    .join('')
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${body}</svg>`)}")`
}

export function facadeCanvas(night = false, scale = 2) {
  const { W, H } = FACADE
  const c = document.createElement('canvas')
  c.width = W * scale
  c.height = H * scale
  const g = c.getContext('2d')!
  g.scale(scale, scale)
  for (const q of facadeRects(night)) {
    g.fillStyle = q.fill
    g.fillRect(q.x, q.y, q.w, q.h)
  }
  return c
}
