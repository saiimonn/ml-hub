export type Group = { name: string; examples: string };
type Vector = Map<string, number>;

export const starter = [
  {
    name: "Billing",
    examples:
      "Refund duplicate charge\nCard charged twice\nIncorrect invoice amount",
  },
  {
    name: "Delivery",
    examples:
      "Track package\nOrder delivery late\nMissing package tracking number",
  },
  {
    name: "Account access",
    examples: "Reset password\nAccount locked\nLogin code expired",
  },
];

function words(text: string) {
  return (
    text
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) ?? []
  );
}

function sentences(text: string) {
  return [
    ...new Set(
      text
        .split(/\r?\n/)
        .map((line) => words(line).join(" "))
        .filter(Boolean),
    ),
  ];
}

export function validate(groups: Group[]) {
  if (groups.length < 2) return "Add at least two classes.";
  const labels = groups.map((g) =>
    g.name.normalize("NFKC").trim().toLowerCase(),
  );
  if (labels.includes("")) return "Name every class.";
  if (new Set(labels).size !== labels.length)
    return "Give each class a different name.";
  for (const group of groups) {
    if (sentences(group.examples).length < 2)
      return (
        "Add two different examples to “" +
        group.name.trim() +
        "”, one per line."
      );
  }
  return "";
}

function normalize(vector: Vector) {
  let sum = 0;
  for (const value of vector.values()) sum += value * value;
  const length = Math.sqrt(sum);
  for (const [word, value] of vector) vector.set(word, value / length);
  return vector;
}

function vectorize(tokens: string[], idf: Vector) {
  const vector: Vector = new Map();
  for (const word of tokens) {
    const weight = idf.get(word);
    if (weight) vector.set(word, (vector.get(word) ?? 0) + weight);
  }
  return normalize(vector);
}

export function train(groups: Group[]) {
  const error = validate(groups);
  if (error) throw new Error(error);
  const documents = groups.map((g) =>
    sentences(g.examples).map((s) => s.split(" ")),
  );
  const idf: Vector = new Map();
  let count = 0;
  for (const group of documents) {
    for (const tokens of group) {
      count++;
      for (const word of new Set(tokens))
        idf.set(word, (idf.get(word) ?? 0) + 1);
    }
  }
  for (const [word, frequency] of idf) {
    idf.set(word, 1 + Math.log((1 + count) / (1 + frequency)));
  }
  // Each example contributes a unit vector, regardless of sentence length.
  const classes = documents.map((examples, i) => {
    const center: Vector = new Map();
    for (const tokens of examples) {
      for (const [word, weight] of vectorize(tokens, idf)) {
        center.set(word, (center.get(word) ?? 0) + weight);
      }
    }
    return { name: groups[i].name.trim(), center: normalize(center) };
  });
  return { classes, idf, count };
}

export function predict(model: ReturnType<typeof train>, text: string) {
  const tokens = words(text);
  const query = vectorize(tokens, model.idf);
  if (!query.size) return null;
  const scores = model.classes
    .map(({ name, center }) => {
      let value = 0;
      for (const [word, weight] of query)
        value += weight * (center.get(word) ?? 0);
      return { name, value: Math.min(value, 1) };
    })
    .sort((a, b) => b.value - a.value);
  const weak = scores[0].value < 0.2 || query.size / new Set(tokens).size < 0.2;
  const close = scores[0].value - scores[1].value < 0.05;
  return { scores, weak, close, matches: [...query.keys()] };
}
