import type { Point } from "../algorithms/plot";

export type Metric = "Euclidean" | "Manhattan";
export const initialQuery = { x: 50, y: 50 };

// Interleave the classes so a stable sort treats equal distances in sample order.
const positions = [
  [42, 44], [59, 57], [36, 51], [66, 51], [37, 38], [52, 68],
  [22, 61], [76, 76], [12, 37], [83, 58], [48, 20], [38, 83],
  [28, 21], [88, 33], [31, 72], [72, 89], [13, 13], [81, 13],
  [57, 31], [21, 86], [11, 69], [70, 30],
];

export const samples = positions.map(([x, y], id) => ({
  x, y, id, label: id % 2 === 0 ? "A" : "B",
} as const));

export function distance(a: Point, b: Point, metric: Metric) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return metric === "Manhattan" ? Math.abs(dx) + Math.abs(dy) : Math.sqrt(dx * dx + dy * dy);
}

export function classify(point: Point, k: number, metric: Metric) {
  if (!Number.isInteger(k) || k < 1 || k > samples.length) {
    throw new RangeError("K must be between 1 and the number of samples.");
  }
  const ranked = samples.map(sample => ({
    sample,
    distance: distance(point, sample, metric),
  })).sort((a, b) => a.distance - b.distance);
  const neighbors = ranked.slice(0, k);
  const a = neighbors.filter(row => row.sample.label === "A").length;
  const b = k - a;
  const radius = neighbors[k - 1].distance;
  return {
    neighbors, a, b, radius,
    boundaryTie: radius === ranked[k]?.distance,
    winner: a === b ? "tie" : a > b ? "A" : "B",
  } as const;
}

// Compress adjacent cells into horizontal strips. Each possible integer
// query gets its own exact prediction, including points on the four edges.
export function regions(k: number, metric: Metric) {
  const paths = { A: "", B: "", tie: "" };
  for (let y = 0; y <= 100; y++) {
    let start = 0;
    let label = classify({ x: 0, y }, k, metric).winner;
    for (let x = 1; x <= 101; x++) {
      const next = x <= 100 ? classify({ x, y }, k, metric).winner : null;
      if (label === next) continue;
      const width = x - start;
      paths[label] += `M${start - 0.5} ${y - 0.5}h${width}v1h-${width}Z`;
      if (next) label = next;
      start = x;
    }
  }
  return paths;
}
