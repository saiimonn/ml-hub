import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createReader,
  recognize,
} from "../app/features/sign-language/recognize.ts";

const poses = JSON.parse(
  readFileSync(
    new URL("../app/features/sign-language/poses.json", import.meta.url),
    "utf8",
  ),
);
test("signed alphabet and mirrored poses", () => {
  assert.equal(Object.keys(poses).join(""), "ABCDEFGHIKLMNOPQRSTUVWXY");
  for (const [label, centers] of Object.entries(poses)) {
    assert.ok(
      centers.some((center) =>
        [-1, 1].every(
          (sign) =>
            recognize(
              Array.from({ length: 21 }, (_, i) => ({
                x: 0.5 + (sign * center[3 * i]) / 10000,
                y: 0.5 + center[3 * i + 1] / 10000,
                z: center[3 * i + 2] / 10000,
              })),
              poses,
            ) === label,
        ),
      ),
      label,
    );
  }
  assert.equal(recognize([], poses), "");
});
test("stable holds, tracking gaps and intentional repeated letters", () => {
  const read = createReader();
  let message = "",
    now = 0;
  function hold(letter, count, hand = true) {
    for (let i = 0; i < count; i++) {
      const frame = read(letter, hand, (now += 100));
      if (frame.append) message += frame.letter;
    }
  }
  hold("S", 3);
  hold("A", 25);
  hold("", 2, false);
  hold("A", 15);
  assert.equal(message, "A");
  hold("", 6, false);
  hold("A", 15);
  hold("B", 12);
  assert.equal(message, "AAB");
});
