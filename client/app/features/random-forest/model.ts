import {
  grow,
  predict,
  trainingSplit,
  type Column,
} from "../decision-tree/model.ts";

type Tree = ReturnType<typeof grow>;

// Mulberry32 keeps server rendering and every replay of a seed in sync.
function randomSource(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function vote(trees: Tree[], row: string[]) {
  const paths = trees.map((tree) => predict(tree, row));
  const counts = new Map<string, number>();
  for (const { leaf } of paths)
    counts.set(leaf.label, (counts.get(leaf.label) ?? 0) + 1);
  const ranking = [...counts].sort((a, b) => b[1] - a[1]);
  // Stable sort resolves equal counts by the first tree to cast a tied vote.
  const [label, total] = ranking[0];
  return { paths, ranking, label, total, tied: ranking[1]?.[1] === total };
}

export function trainForest(
  rows: string[][],
  target: number,
  features: Column[],
  count: number,
  depth: number,
  seed: number,
) {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 25 ||
    !Number.isInteger(depth) ||
    depth < 1 ||
    depth > 5
  )
    throw new Error("Use 1 to 25 trees and a depth of 1 to 5.");
  const { training, test } = trainingSplit(rows, target, features);
  const single = grow(training, target, () => features, depth);
  const random = randomSource(seed);
  const draw = (length: number) => Math.floor(random() * length);
  const width = Math.round(Math.sqrt(features.length));
  const candidates = () => {
    const pool = features.slice();
    return Array.from(
      { length: width },
      () => pool.splice(draw(pool.length), 1)[0],
    );
  };
  const distinct: number[] = [];
  const trees = Array.from({ length: count }, () => {
    const bag = training.map(() => training[draw(training.length)]);
    distinct.push(new Set(bag).size);
    return grow(bag, target, candidates, depth);
  });

  const gains = new Map(features.map((c) => [c.index, 0]));
  function addGains({ split }: Tree) {
    if (!split) return;
    const index = split.rule.column;
    gains.set(index, gains.get(index)! + split.gain);
    addGains(split.yes);
    addGains(split.no);
  }
  trees.forEach(addGains);
  const sum = [...gains.values()].reduce((a, b) => a + b, 0);
  const importance = [...gains]
    .sort((a, b) => b[1] - a[1])
    .map(([index, value]) => ({ index, share: sum ? value / sum : 0 }));
  return {
    single,
    trees,
    distinct,
    width,
    importance,
    tested: test.length,
    singleCorrect: test.filter(
      (row) => predict(single, row).leaf.label === row[target],
    ).length,
    correct: test.filter((row) => vote(trees, row).label === row[target])
      .length,
  };
}
