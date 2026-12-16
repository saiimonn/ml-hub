// Run with Node 24: node --test scripts/digits.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalize, predict } from "../app/features/digits/model.ts";

const file = readFileSync(
  new URL("../public/models/mnist-96.bin", import.meta.url),
);
const weights = new Float32Array(
  file.buffer,
  file.byteOffset,
  file.byteLength / 4,
);
function drawing(ink) {
  const data = new Uint8ClampedArray(100 * 100 * 4);
  for (let i = 0; i < 10000; i++)
    if (ink(i % 100, Math.floor(i / 100))) data[i * 4 + 3] = 255;
  return normalize({ data, width: 100, height: 100 });
}

test("an empty canvas produces no guess", () => {
  assert.equal(
    drawing(() => false),
    null,
  );
});

test("strokes are centered before scoring", () => {
  const one = (left) =>
    drawing((x, y) => x >= left && x < left + 8 && y >= 10 && y < 90);
  assert.deepEqual(one(20), one(60));
});

test("the shipped parameters recognize strokes for 0, 1 and 7", () => {
  const examples = [
    [0, (x, y) => Math.abs(Math.hypot((x - 50) * 1.4, y - 50) - 35) < 5],
    [1, (x, y) => Math.abs(x - 50) < 5 && y >= 10 && y < 90],
    [
      7,
      (x, y) =>
        (y >= 10 && y < 20 && x >= 20 && x <= 80) ||
        (y >= 15 && y <= 90 && Math.abs(x - 76 + (y - 15) * 0.55) < 5),
    ],
  ];
  for (const [digit, ink] of examples) {
    const scores = predict(drawing(ink), weights);
    assert.equal(scores.indexOf(Math.max(...scores)), digit);
    assert.ok(Math.abs(scores.reduce((a, b) => a + b) - 1) < 1e-5);
  }
});
