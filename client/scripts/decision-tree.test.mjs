import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv } from "../app/features/shared/csv.ts";
import {
  dataset,
  sample,
  train,
  predict,
} from "../app/features/decision-tree/model.ts";

test("CSV preserves escaped quotes, multiline fields and empty trailing fields", () => {
  assert.deepEqual(
    parseCsv('\uFEFFName,Text,Note\r\nMia,"Hi, ""Mo""\nBye",\r\n'),
    [
      ["Name", "Text", "Note"],
      ["Mia", 'Hi, "Mo"\nBye', ""],
    ],
  );
  assert.throws(() => parseCsv('x,"unfinished'), /closing quote/);
  assert.throws(() => parseCsv('x,"two"three'), /Unexpected/);
});

test("reject malformed and oversized tables before training", () => {
  assert.throws(
    () => dataset([["A", "a"], ...sample.slice(1)]),
    /different name/,
  );
  assert.throws(() => dataset([...sample, ["a"]]), /column count/);
  assert.throws(() => dataset([...sample, ["a", "b", "", "d"]]), /nonempty/);
  assert.throws(() => dataset(Array(502).fill(["a", "b"])), /500/);
});

test("numeric and category decisions lead to the reported leaf", () => {
  const { rows, columns } = dataset(sample);
  const { tree, tested, correct } = train(rows, 3, columns.slice(0, 3), 3);
  assert.equal(tree.size, 25);
  assert.equal(tested, 5);
  assert.equal(correct, 5);
  const result = predict(tree, ["Sunny", "24", "Light"]);
  assert.equal(result.leaf.label, "Outdoors");
  assert.deepEqual(
    result.path.map(({ rule, yes }) => [rule.column, rule.value, yes]),
    [
      [1, 17.5, false],
      [0, "Rain", false],
    ],
  );
  assert.equal(predict(tree, ["Rain", "24", "Light"]).leaf.label, "Indoors");
  assert.equal(predict(tree, ["Sunny", "12", "Light"]).path.length, 1);
  assert.equal(
    predict(train(rows, 3, columns.slice(0, 3), 1).tree, rows[0]).path.length,
    1,
  );
  assert.equal(train(rows, 3, [columns[0]], 3).tree.split.rule.column, 0);
  assert.throws(() => train(rows, 3, columns, 3), /target/);
});

test("test rows cannot affect the learned split or count as training examples", () => {
  const { rows, columns } = dataset(
    parseCsv("X,Y\n1,a\n2,a\n3,a\n4,a\n99,a\n6,b\n7,b\n8,b\n9,b\n0,b"),
  );
  const { tree, tested, correct } = train(rows, 1, [columns[0]], 2);
  assert.equal(tree.size, 8);
  assert.equal(tree.split.rule.value, 5);
  assert.equal(tested, 2);
  assert.equal(correct, 0);
});

test("tiny datasets train without an accuracy claim", () => {
  const { rows, columns } = dataset(
    parseCsv("X,Y\nred,A\nblue,B\nred,A\nblue,B"),
  );
  const { tree, tested } = train(rows, 1, [columns[0]], 2);
  assert.equal(tested, 0);
  assert.equal(tree.size, 4);
  assert.equal(predict(tree, ["red"]).leaf.label, "A");
});
