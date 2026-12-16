import { test } from "node:test";
import assert from "node:assert/strict";
import { embed, points, search } from "../app/features/embedding-explorer/model.ts";

test("context vectors recognize related terms without literal overlap", () => {
  assert.match(search("Flying with luggage").matches[0].text, /airport/);
  assert.match(search("sweet dessert").matches[0].text, /cake/);
  assert.match(search("Learn an instrument").matches[0].text, /guitar|piano/);
  assert.equal(search("unlisted xyz"), null);
  assert.deepEqual(embed("sweet").vector, embed("SWEET sweet!").vector);
});

test("projected positions stay centered and ranking uses unit vectors", () => {
  for (const axis of [0, 1]) {
    assert.ok(Math.abs(points.reduce((s, p) => s + p.xy[axis], 0)) < 1e-8);
    assert.ok(points.some(p => Math.abs(p.xy[axis]) > 0.2));
  }
  for (const { text } of points) {
    const { matches } = search(text);
    assert.ok(matches[0].score > 0.99999);
    assert.ok(matches.every(m => m.score >= 0 && m.score <= 1));
  }
});
