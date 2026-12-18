import { decisionRegions } from "../algorithms/regions.ts";
import type { Point } from "../algorithms/plot";

export type Metric = "Euclidean" | "Manhattan";
export const initialQuery = { x: 50, y: 50 };

// Interleave the classes so equal distances retain the original sample order.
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

export type Sample = Point & { id: number; label: "A" | "B" };

export function classify(
  point: Point, k: number, metric: Metric, points: readonly Sample[] = samples,
) {
  if (!Number.isInteger(k) || k < 1 || k > points.length) {
    throw new RangeError("K must be between 1 and the number of samples.");
  }
  // Keep just K neighbors and one extra for ties at the cutoff. The grid
  // runs this search 10,201 times, usually with a small K.
  const ranked: { sample: Sample; distance: number }[] = [];
  for (const sample of points) {
    const d = distance(point, sample, metric);
    if (ranked.length > k && d >= ranked[k].distance) continue;
    let i = ranked.length;
    while (i > 0 && d < ranked[i - 1].distance) i--;
    ranked.splice(i, 0, { sample, distance: d });
    if (ranked.length > k + 1) ranked.pop();
  }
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

export function regions(k: number, metric: Metric) {
  return decisionRegions(point => {
    const { winner } = classify(point, k, metric);
    return winner === "tie" ? "Tie" : winner;
  });
}
