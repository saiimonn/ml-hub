import { dataset, grow, predict } from "../decision-tree/model.ts";
import { fitForest, vote } from "../random-forest/model.ts";
import { classify } from "../knn/model.ts";
import type { Predictor } from "../algorithms/comparison";
import type { LabeledPoint } from "../algorithms/datasets";

export const names = ["K-nearest neighbors", "Decision tree", "Random forest"] as const;
export type Method = typeof names[number];
export type Settings = { method: Method; value: number };

export function fit(training: LabeledPoint[], { method, value }: Settings): Predictor {
  if (method === "K-nearest neighbors") {
    const points = training.map((point, id) => ({ ...point, id }));
    if (value % 2 !== 1 || value > points.length) throw new Error("Choose an odd K within the training set.");
    return point => classify(point, value, "Euclidean", points).winner === "A" ? "A" : "B";
  }
  const { rows, columns } = dataset([
    ["x", "y", "label"],
    ...training.map(({ x, y, label }) => [String(x), String(y), label]),
  ]);
  const features = columns.slice(0, 2);
  if (method === "Decision tree") {
    const tree = grow(rows, 2, () => features, value);
    return ({ x, y }) => predict(tree, [String(x), String(y)]).leaf.label === "A" ? "A" : "B";
  }
  const { trees } = fitForest(rows, 2, features, 9, value, 1);
  return ({ x, y }) => vote(trees, [String(x), String(y)]).label === "A" ? "A" : "B";
}
