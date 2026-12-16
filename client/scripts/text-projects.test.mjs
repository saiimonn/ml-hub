import { test } from "node:test";
import assert from "node:assert/strict";
import { exportExamples, importExamples } from "../app/features/text-classifier/csv.ts";
import { starter } from "../app/features/text-classifier/model.ts";

test("CSV round trip keeps quotes, commas, non-ASCII and spreadsheet-sensitive text", () => {
  const groups = [
    ...starter,
    { name: "coffee, tea", examples: 'a "café"\n=1+2\n+abc\n\'@example' },
  ];
  const csv = exportExamples(groups);
  assert.ok(csv.includes("'=1+2"));
  assert.deepEqual(importExamples(csv), groups);
  assert.deepEqual(importExamples("message,class\rhello,Welcome\rhey,Welcome"),
    [{ name: "Welcome", examples: "hello\nhey" }]);
});

test("reject malformed rows, missing headers and messages split across lines", () => {
  for (const csv of ["", "x,y\na,b", "class,message\na,", 'class,message\na,"b', 'class,message\na,"b\nc"', "class,message\na,b,c"])
    assert.throws(() => importExamples(csv));
});
