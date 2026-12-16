import { test } from "node:test";
import assert from "node:assert/strict";
import { predict, sampleRate, spectrum, starter, tone, train } from "../app/features/audio-classifier/model.ts";

test("starter chimes match unseen pitches even after volume or sample rate changes", () => {
  const model = train(starter());
  const low = tone(195).map(s => 0.1 * s);
  assert.equal(predict(model, spectrum(low, sampleRate)).label, "Closest class · Low chime");
  const high = Float32Array.from({ length: 44100 }, (_, i) =>
    Math.sin(2 * Math.PI * 870 * i / 44100));
  assert.equal(predict(model, spectrum(high, 44100)).label, "Closest class · High chime");
  const weak = predict(model, spectrum(tone(4300), sampleRate));
  assert.equal(weak.label, "Weak match");
});

test("swapping examples changes matches and identical classes yield a tie", () => {
  const groups = starter();
  const test = spectrum(tone(195), sampleRate);
  const [low, high] = groups;
  [low.clips, high.clips] = [high.clips, low.clips];
  assert.equal(predict(train(groups), test).label, "Closest class · High chime");
  low.clips = high.clips;
  assert.equal(predict(train(groups), test).label, "Too close to call");
  low.clips = [];
  assert.throws(() => train(groups), /two clips/);
  low.name = " high chime ";
  assert.throws(() => train(groups), /different name/);
});

test("silence, short and long clips cannot produce a prediction", () => {
  assert.throws(() => spectrum(new Float32Array(sampleRate), sampleRate), /quiet/);
  for (const length of [0, 100, 6 * sampleRate]) {
    assert.throws(() => spectrum(new Float32Array(length), sampleRate), /seconds/);
  }
});
