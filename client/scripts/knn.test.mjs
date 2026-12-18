import { test } from "node:test";
import assert from "node:assert/strict";
import { decisionRegions } from "../app/features/algorithms/regions.ts";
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

test("the shared grid covers every coordinate once and compresses runs at both edges", () => {
  const seen = new Set();
  const paths = decisionRegions(({ x, y }) => {
    assert.equal(y * 101 + x, seen.size);
    seen.add(y * 101 + x);
    return x === 0 ? "A" : x === 100 ? "B" : "Tie";
  });
  assert.equal(seen.size, 101 * 101);
  assert.ok(paths.A.startsWith("M-0.5 -0.5h1v1h-1Z"));
  assert.ok(paths.tie.startsWith("M0.5 -0.5h99v1h-99Z"));
  assert.ok(paths.B.endsWith("M99.5 99.5h1v1h-1Z"));
});

test("custom points use their own labels, order, and sample count", () => {
  const points = [
    { x: 49, y: 50, id: 91, label: "B" },
    { x: 51, y: 50, id: 3, label: "A" },
  ];
  const result = classify(initialQuery, 1, "Manhattan", points);
  assert.equal(result.winner, "B");
  assert.equal(result.boundaryTie, true);
  assert.equal(classify(initialQuery, 2, "Manhattan", points).winner, "tie");
  assert.throws(() => classify(initialQuery, 3, "Manhattan", points), RangeError);
  assert.throws(() => classify(initialQuery, 1, "Manhattan", []), RangeError);
});

test("bounded neighbor selection matches a stable full sort with many samples", () => {
  const points = Array.from({ length: 500 }, (_, id) => ({
    x: (id * 13) % 101, y: (id * 29) % 99, id, label: id % 2 ? "A" : "B",
  }));
  for (const metric of ["Euclidean", "Manhattan"]) {
    const ranked = points.map(sample => ({
      sample, distance: distance(initialQuery, sample, metric),
    })).sort((a, b) => a.distance - b.distance);
    for (const k of [1, 5, 9, 25, points.length]) {
      const result = classify(initialQuery, k, metric, points);
      assert.deepEqual(result.neighbors, ranked.slice(0, k));
      assert.equal(result.boundaryTie, ranked[k - 1].distance === ranked[k]?.distance);
    }
  }
});
