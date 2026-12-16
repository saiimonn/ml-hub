import { test } from "node:test";
import assert from "node:assert/strict";
import {
  predict,
  starter,
  train,
  validate,
} from "../app/features/text-classifier/model.ts";

test("starter classes learn the support examples and scores are bounded", () => {
  const model = train(starter);
  assert.equal(model.count, 9);
  for (const [message, expected] of [
    ["Where is my package tracking number?", "Delivery"],
    ["duplicate invoice charge", "Billing"],
    ["locked account password", "Account access"],
  ]) {
    const result = predict(model, message);
    assert.equal(result.scores[0].name, expected);
    assert.ok(!result.weak && !result.close);
    assert.ok(result.scores.every(({ value }) => value >= 0 && value <= 1));
  }
});

test("rejects missing classes, duplicate names and repeated or empty examples", () => {
  const [a, b] = starter;
  assert.throws(() => train([a]), /two classes/);
  assert.ok(validate([a, { ...b, name: "  " }]));
  assert.ok(validate([a, { ...b, name: " BILLING " }]));
  assert.ok(validate([a, { ...b, examples: "test\nTest!\n...\n" }]));
});

test("unfamiliar text, weak evidence and ties do not force a guess", () => {
  const model = train([
    { name: "A", examples: "red car\nred bike" },
    { name: "B", examples: "blue car\nblue bike" },
  ]);
  assert.equal(predict(model, "!!!"), null);
  assert.equal(predict(model, "hello"), null);
  assert.ok(predict(model, "red one two three four five six").weak);
  const tie = predict(model, "car");
  assert.ok(tie.close);
  assert.equal(tie.scores[0].value, tie.scores[1].value);
});

test("training with new Unicode examples changes the closest class", () => {
  const a = { name: "A", examples: "café chaud\nthé chaud" };
  const b = { name: "B", examples: "eau froide\nbière froide" };
  const query = "CAFE\u0301, CHAUD!";
  assert.equal(predict(train([a, b]), query).scores[0].name, "A");
  const next = train([
    { ...a, examples: b.examples },
    { ...b, examples: a.examples },
  ]);
  assert.equal(predict(next, query).scores[0].name, "B");
});
