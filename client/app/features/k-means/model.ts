import type { Point } from "../algorithms/plot";

export const sample: Point[] = [
  [13, 16],
  [44, 36],
  [72, 52],
  [20, 78],
  [74, 84],
  [11, 25],
  [14, 33],
  [18, 20],
  [19, 28],
  [20, 36],
  [23, 16],
  [25, 24],
  [26, 32],
  [29, 19],
  [31, 27],
  [32, 36],
  [35, 23],
  [37, 31],
  [42, 20],
  [17, 69],
  [23, 62],
  [25, 72],
  [26, 86],
  [29, 68],
  [31, 76],
  [33, 59],
  [35, 83],
  [37, 67],
  [40, 73],
  [43, 60],
  [46, 81],
  [49, 69],
  [52, 77],
  [56, 37],
  [62, 29],
  [63, 43],
  [68, 34],
  [70, 23],
  [73, 41],
  [76, 32],
  [80, 22],
  [81, 47],
  [84, 36],
  [88, 28],
  [90, 42],
  [61, 76],
  [64, 85],
  [67, 68],
  [70, 77],
  [74, 63],
  [78, 73],
  [81, 81],
  [84, 65],
  [89, 75],
].map(([x, y]) => ({ x, y }));

type State = {
  centers: Point[];
  history: Point[][];
  groups: number[];
  round: number;
  phase: "ready" | "assigned" | "moved" | "converged";
};

export function start(points: Point[], k: number): State {
  const centers = points.slice(0, k);
  return { centers, history: [centers], groups: [], round: 0, phase: "ready" };
}

function squared(a: Point, b: Point) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
}

export function inertia(points: Point[], { groups, centers }: State) {
  if (!groups.length) return null;
  return points.reduce((sum, p, i) => sum + squared(p, centers[groups[i]]), 0);
}

export function advance(points: Point[], state: State): State {
  if (state.phase === "converged") return state;
  const { groups, centers } = state;
  if (state.phase !== "assigned") {
    // Keep the lower numbered center when two distances tie.
    const next = points.map((point) =>
      centers.reduce(
        (closest, c, i) =>
          squared(point, c) < squared(point, centers[closest]) ? i : closest,
        0,
      ),
    );
    if (next.every((g, i) => g === groups[i]))
      return { ...state, phase: "converged" };
    return { ...state, groups: next, phase: "assigned" };
  }
  const next = centers.map((center, i) => {
    const members = points.filter((_, j) => groups[j] === i);
    if (!members.length) return center;
    const mean = (key: keyof Point) =>
      members.reduce((sum, p) => sum + p[key], 0) / members.length;
    return { x: mean("x"), y: mean("y") };
  });
  const done = centers.every((c, i) => squared(c, next[i]) === 0);
  return {
    ...state,
    centers: next,
    history: [...state.history, next],
    round: state.round + 1,
    phase: done ? "converged" : "moved",
  };
}

// Clip the square against the nearer half of each pair of centers.
export function regions(centers: Point[]) {
  return centers.map((c, i) => {
    let polygon = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ];
    for (const [j, other] of centers.entries()) {
      if (i === j) continue;
      if (squared(c, other) === 0) {
        if (i > j) return [];
        continue;
      }
      const next: Point[] = [];
      for (const [k, a] of polygon.entries()) {
        const b = polygon[(k + 1) % polygon.length];
        const da = squared(a, c) - squared(a, other);
        const db = squared(b, c) - squared(b, other);
        if (da <= 0) next.push(a);
        if (da > 0 !== db > 0) {
          const t = da / (da - db);
          next.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
        }
      }
      polygon = next;
    }
    return polygon;
  });
}
