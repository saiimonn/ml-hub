import { randomSource } from "./random.ts";
import { decisionRegions } from "./regions.ts";
import type { LabeledPoint } from "./datasets";
import type { Point } from "./plot";

export type Predictor = (point: Point) => LabeledPoint["label"];

// A fixed shuffle avoids rewarding models for CSV row order. Reserve at least
// one point of each class, even on small datasets with very few minority rows.
export function partition(points: LabeledPoint[]) {
  const shuffled = points.slice();
  const random = randomSource(42);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const training: LabeledPoint[] = [];
  const test: LabeledPoint[] = [];
  const remaining = { A: 0, B: 0 };
  for (const label of ["A", "B"] as const) {
    const size = shuffled.filter(point => point.label === label).length;
    if (size < 2) throw new Error("Include at least two points of each class.");
    remaining[label] = Math.max(1, Math.round(size / 5));
  }
  for (const point of shuffled) {
    if (remaining[point.label] > 0) {
      test.push(point);
      remaining[point.label]--;
    } else training.push(point);
  }
  return { training, test };
}

export function evaluatePredictions(predict: Predictor, test: LabeledPoint[]) {
  const outcomes = test.map(point => predict(point));
  const correct = outcomes.filter((label, i) => label === test[i].label).length;
  return { outcomes, correct, accuracy: Math.round(100 * correct / test.length) };
}

// Cache the labels while drawing the map. Looking for disagreements and
// dragging the shared query then require no extra model evaluations.
export function decisionMap(predict: Predictor) {
  const labels: LabeledPoint["label"][] = [];
  const regions = decisionRegions(point => {
    const label = predict(point);
    labels[point.y * 101 + point.x] = label;
    return label;
  });
  const at = ({ x, y }: Point) => labels[y * 101 + x];
  return { labels, regions, at };
}

export function differences(left: ReturnType<typeof decisionMap>, right: ReturnType<typeof decisionMap>) {
  const points: Point[] = [];
  left.labels.forEach((label, index) => {
    if (label !== right.labels[index]) points.push({ x: index % 101, y: Math.floor(index / 101) });
  });
  return points;
}
