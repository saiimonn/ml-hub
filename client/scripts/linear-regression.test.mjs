import { test } from "node:test";
import assert from "node:assert/strict";
import { fit, sample } from "../app/features/linear-regression/model.ts";

test("least squares recovers an exact line", () => {
  const line = fit([1, 2, 3, 4].map(x => ({ x, y: 3 * x + 2 })));
  assert.equal(line.slope, 3);
  assert.equal(line.predict(8), 26);
  assert.equal(line.rmse, 0);
  assert.equal(line.r2, 1);
});

test("degenerate coordinates never produce a misleading fit score", () => {
  assert.equal(fit([{ x: 4, y: 0 }, { x: 4, y: 9 }]), null);
  assert.equal(fit([{ x: 1, y: 3 }, { x: 2, y: 3 }]).r2, null);
});

test("residuals balance and the outlier pulls down the rising fit", () => {
  const data = sample("Rising");
  const clean = fit(data);
  const noisy = fit([...data, { x: 96, y: 6 }]);
  assert.ok(Math.abs(clean.residuals.reduce((a, b) => a + b)) < 1e-8);
  assert.ok(noisy.slope < clean.slope && noisy.rmse > clean.rmse);
  assert.ok(fit(sample("Curved")).r2 < 0.05);
});
