export type Landscape = "Bowl" | "Valley" | "Twin wells";
export type Position = { x: number; y: number };

export function evaluate(shape: Landscape, { x, y }: Position) {
  if (shape === "Twin wells") {
    return {
      x, y, loss: (x * x - 1) ** 2 + y * y,
      dx: 4 * x * (x * x - 1), dy: 2 * y,
    };
  }
  const scale = shape === "Valley" ? 4 : 1;
  return { x, y, loss: x * x + scale * y * y, dx: 2 * x, dy: 2 * scale * y };
}

export const maxSteps = 200;
export type State = ReturnType<typeof evaluate>;

export function step(shape: Landscape, current: State, rate: number) {
  return evaluate(shape, {
    x: current.x - rate * current.dx,
    y: current.y - rate * current.dy,
  });
}

export function stopReason(shape: Landscape, last: State, steps: number) {
  if (Math.max(Math.abs(last.x), Math.abs(last.y)) > 2)
    return "Outside the plot. Reset and try a smaller learning rate.";
  if (Math.hypot(last.dx, last.dy) < 0.001) {
    if (shape === "Twin wells" && Math.abs(last.x) < 0.001)
      return "Flat gradient at a saddle point. Move the starting X away from zero.";
    return "Reached a minimum within the gradient tolerance.";
  }
  return steps >= maxSteps ? "Step limit reached. Try a different rate." : "";
}
