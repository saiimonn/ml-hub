import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dataset,
  grow,
  sample,
  train,
} from "../app/features/decision-tree/model.ts";
import { trainForest, vote } from "../app/features/random-forest/model.ts";

const { rows, columns } = dataset(sample);
const features = columns.slice(0, 3);
const fit = (seed, count = 9) => trainForest(rows, 3, features, count, 3, seed);

test("bootstrap samples are reproducible, have repeated rows and exclude the test set", () => {
  const model = fit(1);
  assert.deepEqual(model, fit(1));
  assert.notDeepEqual(model.trees, fit(2).trees);
  assert.deepEqual(model.trees.slice(0, 5), fit(1, 5).trees);
  assert.equal(model.tested, 5);
  assert.equal(model.correct, 4);
  assert.equal(model.singleCorrect, 5);
  assert.deepEqual(model.single, train(rows, 3, features, 3).tree);
  assert.ok(model.trees.every((tree) => tree.size === 25));
  assert.ok(model.distinct.every((count) => count < 25));
});
test("a new candidate set is drawn at each internal node", () => {
  let draws = 0;
  const tree = grow(rows, 3, () => [features[draws++ === 0 ? 0 : 1]], 3);
  assert.equal(tree.split.rule.column, 0);
  assert.equal(tree.split.no.split.rule.column, 1);
  assert.equal(draws, 2);
  const model = fit(1);
  assert.equal(model.width, 2);
  assert.equal(
    new Set(vote(model.trees, rows[0]).paths[0].path.map((s) => s.rule.column))
      .size,
    3,
  );
  assert.ok(
    Math.abs(model.importance.reduce((a, b) => a + b.share, 0) - 1) < 1e-10,
  );
});
test("each tree contributes one vote and a traceable leaf", () => {
  const { trees } = fit(1);
  const sunny = vote(trees, rows[0]);
  assert.deepEqual(sunny.ranking, [
    ["Outdoors", 8],
    ["Indoors", 1],
  ]);
  const rain = vote(trees, ["Rain", "24", "Breezy"]);
  assert.equal(rain.label, "Indoors");
  assert.equal(rain.paths[0].path[1].yes, true);
  assert.equal(sunny.paths[0].path[1].yes, false);
  assert.equal(vote([{ label: "B" }, { label: "A" }], []).tied, true);
});
test("small tables get no test score, and invalid limits are rejected", () => {
  const model = trainForest(rows.slice(0, 4), 3, [features[1]], 5, 1, 1);
  assert.equal(model.tested, 0);
  assert.ok(
    model.trees.every(
      (tree) => !tree.split?.yes.split && !tree.split?.no.split,
    ),
  );
  assert.throws(() => fit(1, 26), /25 trees/);
  assert.throws(() => trainForest(rows, 3, columns, 5, 1, 1), /target/);
});
