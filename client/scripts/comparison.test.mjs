import { test } from "node:test";
import assert from "node:assert/strict";
import { decisionMap, differences, evaluatePredictions, partition } from "../app/features/algorithms/comparison.ts";
import { generate } from "../app/features/algorithms/datasets.ts";
import { fit, names } from "../app/features/algorithm-comparison/model.ts";

test("one deterministic split holds out a fifth per class without modifying or leaking samples", () => {
  const sample = generate("Rings", 1);
  const copy = structuredClone(sample);
  const split = partition(sample);
  assert.deepEqual(sample, copy);
  assert.deepEqual(partition(sample), split);
  assert.equal(split.training.length, 64);
  assert.equal(split.test.length, 16);
  assert.equal(split.test.filter(p => p.label === "A").length, 8);
  assert.equal(new Set([...split.training, ...split.test]).size, sample.length);
  const a = { x: 0, y: 0, label: "A" };
  const b = { x: 90, y: 90, label: "B" };
  const small = partition([a, a, b, b, b, b, b, b]);
  assert.equal(small.training.length, 6);
  assert.deepEqual(small.test.map(p => p.label).sort(), ["A", "B"]);
  assert.throws(() => partition([a, b, b]), /two points/);
});

test("every comparison method learns the same simple separation from training rows", () => {
  const training = Array.from({ length: 20 }, (_, i) =>
    ({ x: i * 5, y: i * 5, label: i < 10 ? "A" : "B" }));
  const test = [{ x: 2, y: 2, label: "A" }, { x: 92, y: 92, label: "B" }];
  for (const method of names) {
    const predict = fit(training, { method, value: 3 });
    assert.deepEqual(evaluatePredictions(predict, test), { outcomes: ["A", "B"], accuracy: 100, correct: 2 });
    assert.equal(evaluatePredictions(predict, [test[0], { ...test[1], label: "A" }]).accuracy, 50);
  }
  assert.throws(() => fit(training, { method: names[0], value: 2 }), /odd K/);
});

test("comparison grid includes every edge and disagreement coordinates match both predictors", () => {
  const { training } = partition(generate("Rings", 1));
  const a = fit(training, { method: names[0], value: 5 });
  const b = fit(training, { method: names[1], value: 3 });
  const first = decisionMap(a);
  const second = decisionMap(b);
  assert.equal(first.labels.length, 101 * 101);
  assert.deepEqual(differences(first, first), []);
  const points = differences(first, second);
  assert.ok(points.length > 0);
  for (const point of points) assert.notEqual(a(point), b(point));
  assert.deepEqual(differences(decisionMap(() => "A"), decisionMap(({ x, y }) =>
    x === 100 && y === 0 ? "B" : "A")), [{ x: 100, y: 0 }]);
});
