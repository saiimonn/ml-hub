export const sample = [
  ["Outlook", "Temperature (°C)", "Wind", "Picnic"],
  ...["Sunny", "Cloudy", "Rain"].flatMap((sky) =>
    [24, 12, 28, 15, 22, 30, 17, 18, 26, 14].map((degrees, i) => [
      sky,
      String(degrees),
      i % 2 ? "Light" : "Breezy",
      sky !== "Rain" && degrees >= 18 ? "Outdoors" : "Indoors",
    ]),
  ),
];

export function dataset(records: string[][]) {
  if (records.length < 5 || records.length > 501)
    throw new Error("Include a header and 4 to 500 rows of data.");
  const [names, ...rows] = records.map((row) => row.map((s) => s.trim()));
  if (names.length < 2 || names.length > 12)
    throw new Error("Use 2 to 12 columns separated by commas.");
  if (new Set(names.map((s) => s.toLowerCase())).size !== names.length)
    throw new Error("Give each column a different name.");
  records.forEach((row, i) => {
    if (row.length !== names.length)
      throw new Error("Check the column count in record " + (i + 1) + ".");
    if (row.some((s) => !s.trim() || s.length > 100))
      throw new Error(
        "Use nonempty fields up to 100 characters in record " + (i + 1) + ".",
      );
  });
  const columns = names.map((name, index) => {
    const values = [...new Set(rows.map((row) => row[index]))];
    const numeric = values.every(
      (value) =>
        /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) &&
        Number.isFinite(+value),
    );
    const reason =
      values.length === 1
        ? "Constant"
        : !numeric && values.length > 20
          ? "Over 20 categories"
          : "";
    return { name, index, values, numeric, reason };
  });
  return { columns, rows };
}

export type Column = ReturnType<typeof dataset>["columns"][number];
type Rule = { column: number; value: number | string };
type Node = {
  size: number;
  label: string;
  votes: number;
  split?: { rule: Rule; gain: number; yes: Node; no: Node };
};

function matches(row: string[], { column, value }: Rule) {
  return typeof value === "number"
    ? +row[column] <= value
    : row[column] === value;
}

function counts(rows: string[][], target: number) {
  const result = new Map<string, number>();
  for (const row of rows)
    result.set(row[target], (result.get(row[target]) ?? 0) + 1);
  return result;
}

// Weighted Gini impurity multiplied by the total number of training rows.
function impurity(values: Map<string, number>, size: number) {
  let sum = 0;
  for (const n of values.values()) sum += n * n;
  return size - sum / size;
}

export function grow(
  rows: string[][],
  target: number,
  candidates: () => Column[],
  depth: number,
): Node {
  const totals = counts(rows, target);
  const [label, votes] = [...totals].sort((a, b) => b[1] - a[1])[0];
  const node: Node = { size: rows.length, label, votes };
  if (!depth || totals.size === 1) return node;
  const initial = impurity(totals, rows.length);
  let best = initial;
  let rule: Rule | undefined;
  for (const { index, numeric } of candidates()) {
    const values = [...new Set(rows.map((row) => row[index]))];
    // Sweep sorted numeric boundaries; compare categories one against the rest.
    const sorted = numeric
      ? rows.slice().sort((a, b) => +a[index] - +b[index])
      : rows;
    const left = new Map<string, number>();
    const right = new Map(totals);
    for (let i = 0; i < (numeric ? rows.length - 1 : values.length); i++) {
      let size: number;
      let value: string | number;
      let score: number;
      if (numeric) {
        const key = sorted[i][target];
        left.set(key, (left.get(key) ?? 0) + 1);
        right.set(key, right.get(key)! - 1);
        const a = +sorted[i][index],
          b = +sorted[i + 1][index];
        if (a === b) continue;
        const mid = a / 2 + b / 2;
        value = mid >= a && mid < b ? mid : a;
        size = i + 1;
        score = impurity(left, size) + impurity(right, rows.length - size);
      } else {
        if (values.length === 1) continue;
        value = values[i];
        const yes = rows.filter((row) => row[index] === value);
        const no = rows.filter((row) => row[index] !== value);
        score =
          impurity(counts(yes, target), yes.length) +
          impurity(counts(no, target), no.length);
      }
      if (score < best - 1e-10) {
        best = score;
        rule = { column: index, value };
      }
    }
  }
  if (rule) {
    const yes: string[][] = [],
      no: string[][] = [];
    for (const row of rows) (matches(row, rule) ? yes : no).push(row);
    node.split = {
      rule,
      gain: initial - best,
      yes: grow(yes, target, candidates, depth - 1),
      no: grow(no, target, candidates, depth - 1),
    };
  }
  return node;
}

export function predict(tree: Node, row: string[]) {
  const path: { rule: Rule; yes: boolean; size: number; other: number }[] = [];
  let leaf = tree;
  while (leaf.split) {
    const { rule, yes, no } = leaf.split;
    const passed = matches(row, rule);
    leaf = passed ? yes : no;
    path.push({
      rule,
      yes: passed,
      size: leaf.size,
      other: passed ? no.size : yes.size,
    });
  }
  return { path, leaf };
}

export function trainingSplit(
  rows: string[][],
  target: number,
  features: Column[],
) {
  if (
    !features.length ||
    features.some((col) => col.index === target || col.reason)
  )
    throw new Error("Choose at least one usable input other than the target.");
  const labels = counts(rows, target);
  if (labels.size < 2 || labels.size > 12)
    throw new Error("Choose a target with 2 to 12 different classes.");
  const holdout = [...labels.values()].every((n) => n >= 5);
  const seen = new Map<string, number>();
  const training: string[][] = [],
    test: string[][] = [];
  for (const row of rows) {
    const key = row[target];
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    (holdout && n % 5 === 0 ? test : training).push(row);
  }
  return { training, test };
}

export function train(
  rows: string[][],
  target: number,
  features: Column[],
  depth: number,
) {
  const { training, test } = trainingSplit(rows, target, features);
  const tree = grow(training, target, () => features, depth);
  const correct = test.filter(
    (row) => predict(tree, row).leaf.label === row[target],
  ).length;
  return { tree, correct, tested: test.length };
}
