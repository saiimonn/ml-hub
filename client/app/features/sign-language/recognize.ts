export type Point = { x: number; y: number; z: number };
export type Poses = Record<string, number[][]>;

export function recognize(points: Point[], poses: Poses) {
  if (points.length !== 21) return "";
  const [wrist] = points;
  const vector = points.flatMap((p) => [
    p.x - wrist.x,
    p.y - wrist.y,
    p.z - wrist.z,
  ]);
  const scale = Math.hypot(...vector) * 10000;
  if (!scale) return "";
  let first = 0,
    second = 0,
    letter = "";
  for (const [label, centers] of Object.entries(poses)) {
    let best = 0;
    for (const center of centers) {
      let horizontal = 0,
        other = 0;
      for (let i = 0; i < vector.length; i += 3) {
        horizontal += vector[i] * center[i];
        other += vector[i + 1] * center[i + 1] + vector[i + 2] * center[i + 2];
      }
      // Compare both hand orientations.
      best = Math.max(best, (Math.abs(horizontal) + other) / scale);
    }
    if (best > first) {
      second = first;
      first = best;
      letter = label;
    } else second = Math.max(second, best);
  }
  return first >= 0.94 && first - second >= 0.004 ? letter : "";
}

// Require stable evidence before typing. Brief tracking gaps shouldn't double type.
export function createReader() {
  let previous = "",
    since = 0,
    last = "",
    gone: number | undefined,
    frames = 0,
    lastFrame = 0;
  return (letter: string, hand: boolean, now: number) => {
    if (!hand) {
      gone ??= now;
      if (now - gone >= 400) last = "";
    } else gone = undefined;
    if (!letter || previous !== letter || now - lastFrame > 400) {
      since = now;
      previous = letter;
      frames = 0;
    }
    lastFrame = now;
    const locked = !!letter && last === letter;
    const progress = letter
      ? Math.min(1, (now - since) / 850, ++frames / 5)
      : 0;
    const append = !locked && progress === 1;
    if (append) last = letter;
    return { letter, hand, locked: locked || append, progress, append };
  };
}
