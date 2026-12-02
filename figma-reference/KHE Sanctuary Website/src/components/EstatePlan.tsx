import type { CSSProperties, ReactNode } from 'react'
import { BOUNDARY, BUILDINGS, BUILDING_D, BUILDING_W, COLLEGE, GATES, MOSQUE, OUTER_ROADS, PLAN, PLAYGROUND, PUMPS, ROADS, TREES, VACANCIES } from '@/lib/estate'
import { cx } from './ui'

type Theme = 'blueprint' | 'paper' | 'color' | 'night'

const THEMES: Record<Theme, { line: string; ground: string; road: string; roadLine: string; bldg: string; bldgStroke: string; tree: string[]; label: string; field: string; outer: string }> = {
  blueprint: { line: '#f5f2e9', ground: 'transparent', road: '#102c21', roadLine: 'rgba(245,242,233,.55)', bldg: 'rgba(245,242,233,.06)', bldgStroke: '#f5f2e9', tree: ['rgba(164,184,154,.35)', 'rgba(164,184,154,.25)', 'rgba(164,184,154,.18)'], label: '#f5f2e9', field: 'rgba(197,164,109,.08)', outer: 'rgba(245,242,233,.12)' },
  paper: { line: '#102c21', ground: '#e4ddc8', road: '#f5f2e9', roadLine: 'rgba(16,44,33,.35)', bldg: '#f5f2e9', bldgStroke: '#102c21', tree: ['#a4b89a', '#8fa886', '#b6c6ab'], label: '#102c21', field: '#d8d0b4', outer: 'rgba(16,44,33,.16)' },
  color: { line: '#214a36', ground: '#b9cfa2', road: '#ece8dc', roadLine: 'rgba(16,44,33,.22)', bldg: '#f2e6d4', bldgStroke: '#9a4630', tree: ['#426b45', '#5e8a5a', '#6f9a5e'], label: '#102c21', field: '#cfe0b4', outer: '#d3cfc3' },
  night: { line: '#a4b89a', ground: '#14301f', road: '#21402e', roadLine: 'rgba(164,184,154,.35)', bldg: '#2a4a37', bldgStroke: '#a4b89a', tree: ['#214a36', '#2b5a40', '#1b3d2b'], label: '#f5f2e9', field: '#1c3a28', outer: '#1d3529' },
}

const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ')
const bPath = (x: number, y: number) => `M${x - BUILDING_W / 2},${y - BUILDING_D / 2} h${BUILDING_W} v${BUILDING_D} h${-BUILDING_W} Z`

export type PlanProps = {
  theme?: Theme
  draw?: number | string
  className?: string
  selected?: number | null
  highlight?: number[]
  dim?: boolean
  onSelect?: (id: number) => void
  disabledBuildings?: number[]
  showTrees?: boolean
  showOuter?: boolean
  showLabels?: boolean
  showVacancies?: boolean
  showOffice?: boolean
  showCompass?: boolean
  showFacilities?: boolean
  style?: CSSProperties
  children?: ReactNode
  title?: string
}

export default function EstatePlan({
  theme = 'paper',
  draw,
  className,
  selected,
  highlight = [],
  dim,
  onSelect,
  disabledBuildings = [],
  showTrees = true,
  showOuter = true,
  showLabels = true,
  showVacancies = false,
  showOffice = false,
  showCompass = true,
  showFacilities = true,
  style,
  children,
  title = 'Plan of Kallyanpur Housing Estate',
}: PlanProps) {
  const t = THEMES[theme]
  const drawn = draw !== undefined
  const dc = drawn ? 'draw' : undefined
  const pl = drawn ? 1 : undefined
  const dark = theme === 'blueprint' || theme === 'night'
  const vacB = new Set(VACANCIES.map((v) => v.building))
  const fadeIn = (k = 2, off = 0.8): CSSProperties | undefined => (drawn ? { opacity: `calc(var(--draw) * ${k} - ${off})` } : undefined)
  return (
    <svg
      viewBox={`0 -20 ${PLAN.w} ${PLAN.h + 20}`}
      className={cx('h-auto w-full', className)}
      style={{ ...style, ...(drawn ? ({ '--draw': draw } as CSSProperties) : {}) }}
      role="img"
      aria-label={title}
    >
      <defs>
        <pattern id={`hatch-${theme}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={t.line} strokeOpacity=".3" strokeWidth="1" />
        </pattern>
      </defs>

      {showOuter && (
        <g style={fadeIn(1.6, 0.2)}>
          {Object.values(OUTER_ROADS).map((r) => (
            <path key={r.label} d={poly(r.pts)} fill="none" stroke={t.outer} strokeWidth={34} strokeLinejoin="round" />
          ))}
          {Object.values(OUTER_ROADS).map((r) => (
            <path key={r.label + 'c'} d={poly(r.pts)} fill="none" stroke={dark ? 'rgba(245,242,233,.3)' : '#fff'} strokeWidth={1.2} strokeDasharray="14 12" />
          ))}
          <text x="330" y="446" fill={t.label} opacity=".6" fontSize="11" letterSpacing="3" fontFamily="Geist Mono">
            KALLYANPUR NOTUN BAZAR ROAD
          </text>
          <text fill={t.label} opacity=".6" fontSize="11" letterSpacing="3" fontFamily="Geist Mono" transform="translate(992 262) rotate(-71)">
            DARUS SALAM ROAD
          </text>
          <text x={COLLEGE.x} y={COLLEGE.y} fill={t.label} opacity=".45" fontSize="9.5" letterSpacing="1.5" fontFamily="Geist Mono" textAnchor="middle">
            <tspan x={COLLEGE.x}>MIRPUR</tspan>
            <tspan x={COLLEGE.x} dy="13">BANGLA</tspan>
            <tspan x={COLLEGE.x} dy="13">COLLEGE</tspan>
          </text>
        </g>
      )}

      <path d={poly(BOUNDARY) + ' Z'} fill={t.ground} style={fadeIn(1.5, 0.3)} />
      <path d={poly(BOUNDARY) + ' Z'} fill="none" stroke={t.line} strokeWidth={1.5} pathLength={pl} className={dc} />

      <g>
        {ROADS.map((r, i) => (
          <path key={`rc${i}`} d={poly(r)} fill="none" stroke={t.roadLine} strokeWidth={16} strokeLinecap="butt" strokeLinejoin="miter" pathLength={pl} className={dc} />
        ))}
        {ROADS.map((r, i) => (
          <path key={`rf${i}`} d={poly(r)} fill="none" stroke={t.road} strokeWidth={13.5} strokeLinecap="square" strokeLinejoin="miter" />
        ))}
      </g>

      <g>
        <rect x={PLAYGROUND.x} y={PLAYGROUND.y} width={PLAYGROUND.w} height={PLAYGROUND.h} fill={t.field} style={fadeIn()} />
        <path d={`M${PLAYGROUND.x},${PLAYGROUND.y} h${PLAYGROUND.w} v${PLAYGROUND.h} h${-PLAYGROUND.w} Z`} fill="none" stroke={t.line} strokeWidth={1.2} pathLength={pl} className={dc} />
        <path d={`M${PLAYGROUND.x + PLAYGROUND.w / 2},${PLAYGROUND.y} v${PLAYGROUND.h}`} stroke={t.line} strokeOpacity=".6" strokeWidth={1} pathLength={pl} className={dc} />
        <circle cx={PLAYGROUND.x + PLAYGROUND.w / 2} cy={PLAYGROUND.y + PLAYGROUND.h / 2} r={14} fill="none" stroke={t.line} strokeOpacity=".6" strokeWidth={1} pathLength={pl} className={dc} />
        {showLabels && (
          <text x={PLAYGROUND.x + PLAYGROUND.w / 2} y={PLAYGROUND.y + PLAYGROUND.h + 15} textAnchor="middle" fill={t.label} fontSize="10" letterSpacing="2.5" fontFamily="Geist Mono" opacity=".8" style={fadeIn()}>
            PLAYGROUND
          </text>
        )}
      </g>

      {showTrees && (
        <g style={fadeIn(1.4, 0.3)}>
          {TREES.map((tr, i) =>
            theme === 'blueprint' ? (
              <circle key={i} cx={tr.x} cy={tr.y} r={tr.r * 0.8} fill="none" stroke={t.tree[tr.tone]} strokeWidth={1} />
            ) : (
              <circle key={i} cx={tr.x} cy={tr.y} r={tr.r} fill={t.tree[tr.tone]} opacity={theme === 'paper' ? 0.85 : 1} />
            ),
          )}
        </g>
      )}

      <g>
        <path
          d={`M${MOSQUE.x - MOSQUE.w / 2},${MOSQUE.y - MOSQUE.h / 2} h${MOSQUE.w} v${MOSQUE.h} h${-MOSQUE.w} Z`}
          fill={theme === 'blueprint' ? `url(#hatch-${theme})` : theme === 'color' ? '#5e9e6e' : t.bldg}
          stroke={t.bldgStroke}
          strokeWidth={1.3}
          pathLength={pl}
          className={dc}
        />
        <circle cx={MOSQUE.x} cy={MOSQUE.y} r={6} fill="none" stroke={t.bldgStroke} strokeWidth={1.2} />
        {showLabels && (
          <text x={MOSQUE.x} y={MOSQUE.y + 30} textAnchor="middle" fill={t.label} fontSize="10" letterSpacing="2.5" fontFamily="Geist Mono" opacity=".8" style={fadeIn()}>
            MOSQUE
          </text>
        )}
      </g>

      {showFacilities &&
        PUMPS.map((p, i) => (
          <g key={i} opacity=".7" style={fadeIn()}>
            <rect x={p.x - 4} y={p.y - 4} width={8} height={8} fill="none" stroke={t.line} strokeWidth={1} />
            {showLabels && (
              <text x={p.x} y={p.y - 9} textAnchor="middle" fill={t.label} fontSize="7.5" letterSpacing="1.2" fontFamily="Geist Mono">
                WATER PUMP
              </text>
            )}
          </g>
        ))}

      {GATES.map((g) => (
        <g key={g.id} style={fadeIn(2, 0.6)}>
          <path d={`M${g.x - 12},${g.y} h24`} stroke={dark ? '#c5a46d' : '#7d5f2c'} strokeWidth={4} />
          {showLabels && (
            <g>
              <rect x={g.x - 27} y={g.y + 8} width={54} height={17} rx={8.5} fill={dark ? '#c5a46d' : '#102c21'} />
              <text x={g.x} y={g.y + 20} textAnchor="middle" fill={dark ? '#0a1c14' : '#f5f2e9'} fontSize="9.5" letterSpacing="1.5" fontFamily="Geist Mono" fontWeight="500">
                {g.label.toUpperCase()}
              </text>
            </g>
          )}
        </g>
      ))}

      <g>
        {BUILDINGS.map((b) => {
          const isSel = selected === b.id
          const isHi = highlight.includes(b.id)
          const disabled = disabledBuildings.includes(b.id)
          const faded = dim && !isSel && !isHi
          const fill = isSel ? '#c5a46d' : isHi ? (dark ? 'rgba(197,164,109,.45)' : '#e3cf9f') : t.bldg
          const content = (
            <>
              <path d={bPath(b.x, b.y)} fill={fill} stroke={isSel ? '#7d5f2c' : t.bldgStroke} strokeWidth={isSel ? 2 : 1.4} pathLength={pl} className={dc} />
              <path
                d={`M${b.x - BUILDING_W / 4},${b.y - BUILDING_D / 2} v${BUILDING_D} M${b.x + BUILDING_W / 4},${b.y - BUILDING_D / 2} v${BUILDING_D}`}
                stroke={isSel ? '#7d5f2c' : t.bldgStroke}
                strokeOpacity=".45"
                strokeWidth={1}
                pathLength={pl}
                className={dc}
              />
              {showLabels && (
                <text x={b.x} y={b.y + 3.8} textAnchor="middle" fill={isSel ? '#0a1c14' : t.label} fontSize="11" letterSpacing="1" fontFamily="Geist Mono" fontWeight="500" style={fadeIn()}>
                  {b.code}
                </text>
              )}
              {showVacancies && vacB.has(b.id) && (
                <g pointerEvents="none">
                  <circle cx={b.x + BUILDING_W / 2 - 2} cy={b.y - BUILDING_D / 2 - 2} r={9} fill="#c5a46d" opacity=".3">
                    <animate attributeName="r" values="6;14;6" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={b.x + BUILDING_W / 2 - 2} cy={b.y - BUILDING_D / 2 - 2} r={5} fill="#c5a46d" stroke="#0a1c14" strokeWidth="1" />
                </g>
              )}
              {showOffice && b.id === 6 && <circle cx={b.x + BUILDING_W / 2 - 8} cy={b.y + BUILDING_D / 2 + 1} r={6} fill="#9a4630" stroke="#f5f2e9" strokeWidth="1.5" pointerEvents="none" />}
            </>
          )
          return onSelect ? (
            <g
              key={b.id}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-label={`Building ${b.id}${isSel ? ', selected' : ''}${disabled ? ', unavailable' : ''}`}
              aria-pressed={isSel}
              onClick={() => !disabled && onSelect(b.id)}
              onKeyDown={(e) => {
                if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  onSelect(b.id)
                }
              }}
              className={cx('cursor-pointer outline-none transition-opacity duration-300 [&:focus-visible>path:first-child]:stroke-[#c5a46d] [&:focus-visible>path:first-child]:stroke-[3px] [&:hover>path:first-child]:stroke-[2.4px]', disabled && 'cursor-not-allowed')}
              style={{ opacity: disabled ? 0.35 : faded ? 0.4 : undefined }}
            >
              {content}
            </g>
          ) : (
            <g key={b.id} style={{ opacity: faded ? 0.4 : undefined }}>
              {content}
            </g>
          )
        })}
      </g>

      {showCompass && (
        <g transform="translate(60 488)" opacity=".85" style={fadeIn()}>
          <circle r="26" fill="none" stroke={t.line} strokeOpacity=".4" />
          <path d="M0,-18 L5,0 L0,18 L-5,0 Z" fill="none" stroke={t.line} strokeOpacity=".6" />
          <path d="M0,18 L5,0 L-5,0 Z" fill={dark ? '#c5a46d' : '#9a4630'} />
          <text y="42" textAnchor="middle" fill={t.label} fontSize="10" letterSpacing="2" fontFamily="Geist Mono">
            N
          </text>
        </g>
      )}
      {children}
    </svg>
  )
}
