import { buildings, map, trees } from "./plan";

// Batch the static canopy by colour. Scroll animation then moves a few SVG layers.
const canopyPaths = [0, 1, 2].map((tone) =>
  trees
    .filter((tree) => tree.tone === tone)
    .map((tree) => {
      const r = (tree.r * 0.8).toFixed(1),
        diameter = (2 * Number(r)).toFixed(1);
      return `M${(tree.x - Number(r)).toFixed(1)},${tree.y.toFixed(1)}a${r},${r} 0 1 0 ${diameter},0a${r},${r} 0 1 0 -${diameter},0z`;
    })
    .join(" "),
);

export default function EstatePlan({
  theme = "color",
  className,
  draw,
  showCompass = true,
  showLabels = true,
  showOffice = false,
  title = "KHE estate plan",
  highlight = [],
  onSelect,
}: {
  theme?: "color" | "blueprint";
  className?: string;
  draw?: string;
  showCompass?: boolean;
  showLabels?: boolean;
  showOffice?: boolean;
  title?: string;
  highlight?: string[];
  onSelect?: (code: string) => void;
}) {
  const blue = theme === "blueprint";
  const ink = blue ? "#c4d4c1" : "#274435";
  const points = (line: number[][]) => line.map((p) => p.join(",")).join(" ");
  return (
    <svg
      role={onSelect ? "group" : "img"}
      aria-label={title}
      viewBox={map.viewBox.join(" ")}
      className={className || "w-full"}
      fill="none"
      stroke={ink}
      strokeWidth="1.8"
    >
      {map.surroundingRoads.map((road) => (
        <g key={road.id}>
          <polyline
            points={points(road.points)}
            stroke={blue ? "#365044" : "#c0bfae"}
            strokeWidth="20"
          />
          <polyline
            points={points(road.points)}
            strokeDasharray="7 6"
            strokeWidth="1.5"
            stroke="#eee9d5"
          />
          {showLabels && (
            <text
              fill={ink}
              stroke="none"
              fontSize="10"
              x={road.points[0][0] + 10}
              y={road.points[0][1] + 17}
            >
              {road.name}
            </text>
          )}
        </g>
      ))}
      <polygon points={points(map.boundary)} fill={blue ? "#142d24" : "#dce3cc"} />
      {map.vegetation.map((g, i) => (
        <polygon
          key={i}
          points={points(g.points)}
          fill={blue ? "#294535" : "#a8be94"}
          stroke="none"
        />
      ))}
      <polygon points={points(map.playgroundOutline)} fill={blue ? "#254d39" : "#9cb97d"} />
      {canopyPaths.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke="none"
          fill={blue ? "#345343" : ["#92ab83", "#a0b38c", "#789c75"][i]}
        />
      ))}
      {map.roads.map((road, i) => (
        <polyline
          key={i}
          points={points(road.points)}
          stroke={blue ? "#a4b89a" : "#f5f2e9"}
          strokeWidth="5"
          pathLength={1}
          strokeDasharray={draw ? 1 : undefined}
          style={{ strokeDashoffset: draw ? `calc(1 - ${draw})` : 0 }}
        />
      ))}
      {buildings.map((b) => (
        <g
          key={b.code}
          transform={`translate(${b.x} ${b.y}) rotate(${b.rotation})`}
          role={onSelect ? "button" : undefined}
          tabIndex={onSelect ? 0 : undefined}
          aria-label={onSelect ? "Select " + b.code : undefined}
          onClick={onSelect ? () => onSelect(b.code) : undefined}
          onKeyDown={
            onSelect
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(b.code);
                  }
                }
              : undefined
          }
        >
          <rect
            x={-b.width / 2}
            y={-b.height / 2}
            width={b.width}
            height={b.height}
            fill={highlight.includes(b.code) ? "#c5a46d" : blue ? "#213c30" : "#e7d1ad"}
          />
          {showLabels && (
            <text textAnchor="middle" y="4" fontSize="12" fill={ink} stroke="none">
              {b.code}
            </text>
          )}
          {showOffice && b.id === 6 && (
            <text y={-b.height / 2 - 6} textAnchor="middle" fontSize="12" fill={ink} stroke="none">
              Society office · 01
            </text>
          )}
        </g>
      ))}
      {map.landmarks.map((m) => (
        <g key={m.id}>
          <circle cx={m.x} cy={m.y} r="4" fill="#c5a46d" />
          {showLabels && (
            <text x={m.x} y={m.y + 16} textAnchor="middle" fontSize="13" fill={ink} stroke="none">
              {m.name}
            </text>
          )}
        </g>
      ))}
      {showCompass && (
        <text x="45" y="525" fontSize="16" fill={ink} stroke="none">
          ↓ North
        </text>
      )}
    </svg>
  );
}
