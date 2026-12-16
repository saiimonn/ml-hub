import { test } from "node:test";
import assert from "node:assert/strict";
import { classify, distance, initialQuery, regions, samples } from "../app/features/knn/model.ts";

test("straight lines and city blocks give different distances", () => {
  const p = { x: 53, y: 46 };
  assert.equal(distance(initialQuery, p, "Euclidean"), 5);
  assert.equal(distance(p, initialQuery, "Manhattan"), 7);
});

test("the guide demonstrates a metric change, a majority and an even split", () => {
  const start = classify(initialQuery, 5, "Euclidean");
  assert.equal(start.winner, "A");
  assert.equal(start.a, 3);
  assert.deepEqual(start.neighbors.map(n => n.sample.id), [0, 1, 2, 3, 4]);
  assert.equal(classify(initialQuery, 5, "Manhattan").winner, "B");
  assert.equal(classify(initialQuery, 2, "Euclidean").winner, "tie");
});

test("an equal-distance cutoff uses sample order without inflating K", () => {
  const result = classify({ x: 51, y: 50 }, 1, "Manhattan");
  assert.ok(result.boundaryTie);
  assert.equal(result.neighbors[0].sample.id, 0);
  assert.equal(result.neighbors.length, 1);
});

test("exact hits have zero radius and invalid K is rejected", () => {
  for (const sample of samples) {
    const hit = classify(sample, 1, "Euclidean");
    assert.equal(hit.radius, 0);
    assert.equal(hit.winner, sample.label);
  }
  for (const k of [0, 2.5, samples.length + 1]) {
    assert.throws(() => classify(initialQuery, k, "Manhattan"), RangeError);
  }
});

test("even K creates tie regions and odd K leaves none", () => {
  const split = regions(2, "Euclidean");
  assert.ok(split.A && split.B && split.tie);
  assert.equal(regions(5, "Manhattan").tie, "");
});
