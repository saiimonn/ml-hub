import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialize,
  metrics,
  samples,
  step,
  evaluator,
} from "../app/features/network-playground/model.ts";

for (const dataset of ["XOR", "Rings", "Clusters"]) {
  test(`${dataset} learns from a repeatable start`, () => {
    const points = samples(dataset);
    assert.deepEqual(points, samples(dataset));
    assert.ok(
      points.every(({ x, y }) => Math.abs(x) <= 0.95 && Math.abs(y) <= 0.95),
    );
    const start = initialize(2, 6);
    let network = start;
    for (let epoch = 0; epoch < 200; epoch++)
      network = step(network, points, 0.3);
    assert.deepEqual(start, initialize(2, 6));
    const result = metrics(network, points);
    assert.ok(result.loss < metrics(start, points).loss / 3);
    assert.ok(result.accuracy >= 0.95);
  });
}

test("backprop matches the numerical loss gradient through each layer", () => {
  const points = samples("Rings").slice(0, 5);
  const network = initialize(3, 2);
  const next = step(network, points, 0.1);
  const delta = 1e-5;
  network.forEach((layer, l) =>
    layer.forEach((row, j) =>
      row.forEach((weight, k) => {
        row[k] = weight + delta;
        const high = metrics(network, points).loss;
        row[k] = weight - delta;
        const low = metrics(network, points).loss;
        row[k] = weight;
        const expected = (high - low) / (2 * delta);
        assert.ok(Math.abs((weight - next[l][j][k]) / 0.1 - expected) < 1e-7);
      }),
    ),
  );
  const { predict } = evaluator(next);
  assert.ok(predict(0.3, 0.6) > 0 && predict(0.3, 0.6) < 1);
});
