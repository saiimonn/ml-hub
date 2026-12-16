import test from "node:test";
import assert from "node:assert/strict";
import {
  features,
  train,
  predict,
} from "../app/features/gesture-classifier/model.ts";

const points = Array.from({ length: 21 }, (_, i) => ({ x: i, y: i % 3, z: 0 }));
test("coordinates are wrist relative and independent of scale", () => {
  const moved = points.map((p) => ({ x: p.x * 2 + 4, y: p.y * 2 - 6, z: 2 }));
  assert.deepEqual(features(points), features(moved));
  assert.equal(features([]), null);
  assert.equal(features(Array(21).fill(points[0])), null);
});
test("nearest pose wins and ambiguous or distant poses are rejected", () => {
  const centers = train([
    { samples: [[0], [0.1], [-0.1]] },
    { samples: [[0.4], [0.5], [0.6]] },
  ]);
  assert.equal(predict(centers, [0.01]).match, 0);
  assert.equal(predict(centers, [0.55]).match, 1);
  assert.equal(predict(centers, [0.25]).match, null);
  assert.equal(predict(centers, [5]).match, null);
  assert.throws(() => train([{ samples: [[1]] }]));
});
