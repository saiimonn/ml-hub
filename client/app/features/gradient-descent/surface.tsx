import { memo } from "react";
import { evaluate, type Landscape, type State } from "./model";

const maximum = { Bowl: 8, Valley: 20, "Twin wells": 13 };

function project({ x, y, loss }: State, shape: Landscape, top: boolean) {
  return top ? [225 + 100 * x, 225 - 100 * y]
    : [300 + 65 * (x - y), 320 + 24 * (x + y) - 198 * loss / maximum[shape]];
}

// Back-to-front orthographic mesh. Rebuild only when the surface or view changes.
const Terrain = memo(function Terrain({ shape, top }: { shape: Landscape; top: boolean }) {
  const count = 28;
  const at = (i: number, j: number) => evaluate(shape, {
    x: i * 4 / count - 2, y: j * 4 / count - 2,
  });
  const cells = [];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < count; j++) {
      const corners = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const light = Math.sqrt(at(i + 0.5, j + 0.5).loss / maximum[shape]);
      cells.push(
        <polygon key={i * count + j}
          points={corners.map(p => project(p, shape, top).join(",")).join(" ")}
          fill={`hsl(${248 + 22 * light} 42% ${15 + 52 * light}%)`}
          stroke="#c8beff" strokeOpacity={top ? 0.11 : 0.4} strokeWidth=".7" />
      );
    }
  }
  return <g>{cells}</g>;
});

export default function Surface({ shape, history, top }: {
  shape: Landscape; history: State[]; top: boolean;
}) {
  const points = history.filter(p => Math.abs(p.x) <= 2 && Math.abs(p.y) <= 2)
    .map(p => project(p, shape, top));
  const [x, y] = points[points.length - 1];
  return (
    <svg viewBox={top ? "0 0 450 450" : "0 0 600 420"} role="img"
      aria-label={shape + " loss surface with the descent path through " + points.length + (points.length === 1 ? " visible position" : " visible positions")}
      className="mx-auto block w-full rounded-xl bg-[#111216]" style={{ maxWidth: top ? 440 : 720 }}>
      <Terrain shape={shape} top={top} />
      <g fill="#eee9ff" fontSize="20" textAnchor="middle">
        <text x={top ? 438 : 464} y={top ? 232 : 310}>X</text>
        <text x={top ? 225 : 136} y={top ? 19 : 310}>Y</text>
      </g>
      <polyline points={points.map(p => p.join(",")).join(" ")} stroke="#ffbf6b"
        strokeWidth="3" fill="none" strokeLinejoin="round" />
      {points.slice(0, -1).map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={i === 0 ? 6 : 3} fill="#ffdfb5" />
      ))}
      <circle cx={x} cy={y} r="14" fill="#ffbf6b" opacity=".28" />
      <circle cx={x} cy={y} r="8" fill="#ffc578" stroke="#211714" strokeWidth="2" />
    </svg>
  );
}
