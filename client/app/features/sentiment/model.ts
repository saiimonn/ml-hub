// Two tiny logistic regressions. Balanced pairs keep the intercept at zero.
const examples: [string, number][] = [];
for (const [positive, negative] of [
  ["good", "bad"], ["great", "awful"], ["funny", "boring"],
  ["beautiful", "ugly"], ["excellent", "terrible"], ["amazing", "disappointing"],
  ["enjoyable", "dull"], ["exciting", "predictable"], ["brilliant", "poor"],
]) {
  [positive, negative].forEach((word, i) => {
    for (const noun of ["movie", "acting", "story"]) {
      examples.push([`the ${noun} was ${word}`, 1 - i]);
    }
    examples.push([`the film was not ${word}`, i]);
  });
}
for (const pair of [["love", "hate"], ["loved", "hated"], ["enjoyed", "disliked"]]) {
  pair.forEach((word, i) => {
    for (const noun of ["movie", "acting", "story"]) {
      examples.push([`i ${word} the ${noun}`, 1 - i]);
    }
    examples.push([`i never ${word} the movie`, i]);
  });
}
export const trainingSize = examples.length;
export const reviewLimit = 500;

function features(review: string, phrases: boolean) {
  const terms = new Map<string, string>();
  // Keep the original wording for display, including intervening intensifiers.
  for (const clause of review.toLowerCase().split(/[^\p{L}\p{N}'’\s]+/u)) {
    const words = clause.trim().split(/\s+/);
    for (const [i, word] of words.entries()) {
      terms.set(word, word);
      if (!phrases || !i) continue;
      let start = i - 1;
      while (start > 0 && /^(very|so|really|that|quite)$/.test(words[start])) start--;
      if (/^(not|never|no|[a-z]+n['’]t)$/.test(words[start])) {
        terms.set("not " + word, words.slice(start, i + 1).join(" "));
      } else {
        const pair = words[i - 1] + " " + word;
        terms.set(pair, pair);
      }
    }
  }
  return terms;
}

const sigmoid = (score: number) => 1 / (1 + Math.exp(-score));

function train(phrases: boolean) {
  const rows = examples.map(([text, label]) => ({
    terms: [...features(text, phrases).keys()], label,
  }));
  const weights = new Map<string, number>();
  // Full-batch gradient ascent with L2 regularization.
  for (let step = 0; step < 300; step++) {
    const gradients = new Map<string, number>();
    for (const { terms, label } of rows) {
      const score = terms.reduce((sum, term) => sum + (weights.get(term) ?? 0), 0);
      const error = label - sigmoid(score);
      for (const term of terms) {
        gradients.set(term, (gradients.get(term) ?? 0) + error);
      }
    }
    for (const [term, gradient] of gradients) {
      const weight = weights.get(term) ?? 0;
      weights.set(term, weight + 0.04 * (gradient - 0.22 * weight));
    }
  }
  return weights;
}

const singleWords = train(false);
const withPhrases = train(true);

export function analyze(review: string, phrases = true) {
  const weights = phrases ? withPhrases : singleWords;
  const contributions = [];
  let score = 0;
  for (const [term, text] of features(review.slice(0, reviewLimit), phrases)) {
    const weight = weights.get(term) ?? 0;
    if (Math.abs(weight) < 0.005) continue;
    contributions.push({ text, weight });
    score += weight;
  }
  if (!contributions.length) return null;
  contributions.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
  return {
    contributions,
    positive: sigmoid(score),
    verdict: Math.abs(score) < 0.005 ? "Mixed" : score > 0 ? "Positive" : "Negative",
  };
}

export type Prediction = NonNullable<ReturnType<typeof analyze>>;
