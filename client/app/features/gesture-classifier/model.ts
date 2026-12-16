type Point = { x: number; y: number; z: number };
export type Gesture = { id: number; name: string; samples: number[][] };
export const minimum = 3;

// Wrist-relative world coordinates remove translation. Normalize by palm
// length while keeping direction so thumbs up and down remain distinct.
export function features(points: Point[]) {
  if (points.length !== 21) return null;
  const wrist = points[0];
  const palm = points[9];
  const length = Math.hypot(
    palm.x - wrist.x,
    palm.y - wrist.y,
    palm.z - wrist.z,
  );
  if (!Number.isFinite(length) || length < 1e-6) return null;
  const vector = points
    .slice(1)
    .flatMap((p) => [
      (p.x - wrist.x) / length,
      (p.y - wrist.y) / length,
      (p.z - wrist.z) / length,
    ]);
  return vector.every(Number.isFinite) ? vector : null;
}

export function train(groups: Gesture[]) {
  return groups.map((group) => {
    if (group.samples.length < minimum) throw new Error("Too few samples");
    return group.samples[0].map(
      (_, i) =>
        group.samples.reduce((sum, x) => sum + x[i], 0) / group.samples.length,
    );
  });
}

export function predict(centers: number[][], input: number[]) {
  const distances = centers.map((center) =>
    Math.sqrt(
      center.reduce((sum, x, i) => sum + (x - input[i]) ** 2, 0) /
        center.length,
    ),
  );
  const nearest = Math.min(...distances);
  const similarities = distances.map((distance) =>
    Math.exp((nearest - distance) * 10),
  );
  const total = similarities.reduce((a, b) => a + b, 0);
  const scores = similarities.map((x) => x / total);
  const best = distances.indexOf(nearest);
  return {
    scores,
    match: nearest <= 0.35 && scores[best] >= 0.6 ? best : null,
  };
}
