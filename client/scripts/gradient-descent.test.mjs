import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, step, stopReason } from "../app/features/gradient-descent/model.ts";

test("analytic gradients agree with finite differences on every landscape", () => {
  for (const shape of ["Bowl", "Valley", "Twin wells"]) {
    const p = evaluate(shape, { x: 0.6, y: -0.75 });
    for (const axis of ["x", "y"]) {
      const at = delta => evaluate(shape, { ...p, [axis]: p[axis] + delta }).loss;
      assert.ok(Math.abs((at(1e-5) - at(-1e-5)) / 2e-5 - p["d" + axis]) < 1e-7);
    }
  }
});

test("a stable valley descent converges while a large step overshoots", () => {
  const start = evaluate("Valley", { x: -1.6, y: 1.4 });
  let p = start;
  for (let i = 0; i < 60; i++) p = step("Valley", p, 0.1);
  assert.match(stopReason("Valley", p, 60), /minimum/);
  const next = step("Valley", start, 0.3);
  assert.ok(next.loss > start.loss && next.y < 0);
  assert.match(stopReason("Valley", step("Valley", next, 0.3), 2), /Outside/);
});

test("distinguish saddle points, minima and the step limit", () => {
  const shape = "Twin wells";
  assert.match(stopReason(shape, evaluate(shape, { x: 0, y: 0 }), 0), /saddle/);
  assert.match(stopReason(shape, evaluate(shape, { x: 1, y: 0 }), 0), /minimum/);
  assert.match(stopReason(shape, evaluate(shape, { x: 1, y: 1 }), 200), /limit/);
});
