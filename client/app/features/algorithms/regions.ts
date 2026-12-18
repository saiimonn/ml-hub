import type { Point } from "./plot";

type Decision = "A" | "B" | "Tie";

// One prediction per integer point, including all four edges. Merge consecutive
// cells on each row into a single SVG path segment for the winning class.
export function decisionRegions(predict: (point: Point) => Decision) {
  const paths = { A: "", B: "", tie: "" };
  for (let y = 0; y <= 100; y++) {
    let start = 0;
    let label = predict({ x: 0, y });
    for (let x = 1; x <= 101; x++) {
      const next = x <= 100 ? predict({ x, y }) : null;
      if (label === next) continue;
      const width = x - start;
      paths[label === "Tie" ? "tie" : label] += `M${start - 0.5} ${y - 0.5}h${width}v1h-${width}Z`;
      if (next) label = next;
      start = x;
    }
  }
  return paths;
}
