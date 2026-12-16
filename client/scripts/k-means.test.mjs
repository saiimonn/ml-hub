import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sample,
  advance,
  start,
  inertia,
  regions,
} from "../app/features/k-means/model.ts";

test("assignment ties favor the first center and movement uses each group mean", () => {
  const points = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 5, y: 0 },
    { x: 10, y: 4 },
  ];
  const initial = start(points, 2);
  assert.equal(inertia(points, initial), null);
  const assigned = advance(points, initial);
  assert.deepEqual(assigned.groups, [0, 1, 0, 1]);
  assert.equal(assigned.phase, "assigned");
  assert.equal(inertia(points, assigned), 41);
  const moved = advance(points, assigned);
  assert.equal(moved.round, 1);
  assert.deepEqual(moved.centers, [
    { x: 2.5, y: 0 },
    { x: 10, y: 2 },
  ]);
  assert.deepEqual(moved.history, [initial.centers, moved.centers]);
  assert.equal(inertia(points, moved), 20.5);
  assert.equal(advance(points, moved).phase, "converged");
});

test("every supported K converges without increasing inertia", () => {
  for (let k = 2; k <= 5; k++) {
    let state = start(sample, k);
    let last = Infinity;
    for (let i = 0; i < 50 && state.phase !== "converged"; i++) {
      state = advance(sample, state);
      const score = inertia(sample, state);
      assert.ok(score <= last);
      last = score;
    }
    assert.equal(state.phase, "converged");
    assert.equal(state.history.length, state.round + 1);
    assert.equal(state.groups.length, sample.length);
    assert.strictEqual(advance(sample, state), state);
  }
});

test("an empty cluster keeps its old center", () => {
  const points = [
    { x: 0, y: 2 },
    { x: 0, y: 2 },
    { x: 2, y: 6 },
  ];
  const assigned = advance(points, start(points, 2));
  assert.deepEqual(assigned.groups, [0, 0, 0]);
  assert.deepEqual(advance(points, assigned).centers[1], points[1]);
});

test("the shaded regions meet at the perpendicular bisector", () => {
  const [left, right] = regions([
    { x: 20, y: 60 },
    { x: 60, y: 60 },
  ]);
  assert.deepEqual(
    left.map((p) => p.x),
    [0, 40, 40, 0],
  );
  assert.deepEqual(
    right.map((p) => p.x),
    [40, 100, 100, 40],
  );
});
