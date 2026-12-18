import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generate, parseLabeledCSV, parsePointCSV,
} from "../app/features/algorithms/datasets.ts";
import { fit } from "../app/features/linear-regression/model.ts";

for (const pattern of ["Clusters", "Rings", "XOR"]) {
  test(`${pattern} uses reproducible balanced samples in the plot bounds`, () => {
    const points = generate(pattern, 0);
    assert.deepEqual(points, generate(pattern, 0));
    assert.notDeepEqual(points, generate(pattern, 1));
    assert.ok(points.length >= 60);
    for (const label of ["A", "B"])
      assert.equal(points.filter(p => p.label === label).length, points.length / 2);
    for (const { x, y, label } of points) {
      assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
      if (pattern === "Rings") assert.equal(Math.hypot(x - 50, y - 50) < 30, label === "A");
      if (pattern === "XOR") assert.equal((x > 50) !== (y > 50), label === "B");
      if (pattern === "Clusters") assert.equal(4 * (x - 50) + 3 * (y - 50) > 0, label === "B");
    }
    const rows = points.map(({ x, y, label }) => [x, y, label].join(","));
    assert.deepEqual(parseLabeledCSV("x,y,label\n" + rows.join("\n")), points);
  });
}

function labeled(count, a = 2) {
  return "x,y,label\n" + Array.from({ length: count }, (_, i) =>
    `${i % 101},0,${i < a ? "A" : "B"}`).join("\n");
}

test("labeled rows need the right headers, counts and two examples per class", () => {
  assert.equal(parseLabeledCSV(labeled(8)).length, 8);
  assert.equal(parseLabeledCSV(labeled(150)).length, 150);
  assert.throws(() => parseLabeledCSV(labeled(7)), /8 to 150/);
  assert.throws(() => parseLabeledCSV(labeled(151)), /8 to 150/);
  for (const n of [1, 7]) assert.throws(() => parseLabeledCSV(labeled(8, n)), /at least two/);
  for (const label of ["", "C", "a", "1"])
    assert.throws(() => parseLabeledCSV(labeled(8).replace(",A", "," + label)), /A or B/);
  assert.throws(() => parseLabeledCSV(labeled(8).replace("x,y,label", "y,x,label")), /header/);
});

test("coordinate validation rejects malformed, missing and out-of-range values", () => {
  for (const value of ["", " ", "-1", "101", "0x10", "Infinity", "NaN", "1e900", "5kg"]) {
    assert.throws(() => parsePointCSV(`x,y\n10,${value}\n1,1`), /record 2/);
    assert.throws(() => parseLabeledCSV(labeled(8).replace("0,0,A", `${value},0,A`)), /record 2/);
  }
  assert.throws(() => parsePointCSV("x,y\n1,2\n3,4,5"), /Record 3/);
  assert.throws(() => parsePointCSV('x,y\n1,2\n"3,4'), /quote/);
  assert.throws(() => parsePointCSV("x,y,label\n0,0,A\n1,1,B"), /header/);
});

test("regression supports quoted coordinates, 2 to 50 rows and constant X", () => {
  const points = parsePointCSV('\uFEFFx,y\r\n"0",.5\r\n100,50.5\r\n');
  assert.equal(fit(points).predict(60), 30.5);
  assert.equal(fit(parsePointCSV("x,y\n2,5\n2,10")), null);
  const fifty = "x,y\n" + "10,20\n".repeat(50);
  assert.equal(parsePointCSV(fifty).length, 50);
  assert.throws(() => parsePointCSV(fifty + "20,40"), /2 to 50/);
  assert.throws(() => parsePointCSV("x,y\n10,20"), /2 to 50/);
});
