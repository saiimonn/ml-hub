// A token's vector records how often it occurs with each of these contexts.
// Shared contexts place synonyms near one another even without literal overlap.
const contexts = [
  "flight flights plane flying fly airplane air airport airline ticket tickets boarding gate",
  "book booking reserve reservation ticket tickets travel flight hotel rooms room stay trip",
  "airport luggage baggage flight terminal plane boarding gate passport bags travel",
  "train bus railway station ride catch tickets ticket travel trip transport subway",
  "hotel room stay reservation vacation beach trip holiday travel visit city",
  "trip road drive car bus travel city station train journey vacation",
  "meal dinner lunch food eat hungry restaurant menu table order cooking cook",
  "recipe recipes cook cooking dinner kitchen pasta sauce tomato noodles meal chef",
  "pizza oven bread dough flour bake baking cheese kitchen recipe Italian",
  "cake cakes sweet dessert chocolate sugar flour bake baking cookie cookies recipe",
  "restaurant table dinner menu reservation book dining eat lunch chef food",
  "coffee cafe drink tea breakfast milk order morning cup bread food",
  "music song songs melody listen listening play playlist album headphones sound audio",
  "concert show band tickets singer live music gig stage performance play",
  "piano guitar instrument instruments chords music learn lessons practice play melody",
  "sing singer singing song microphone record studio vocals band album music",
  "jazz rock drums rhythm guitar band concert songs playlist sound",
  "dance beat music rhythm drum drums song headphones listening audio",
];

export const samples = [
  "Board the plane at the airport", "Reserve a hotel room", "Catch a train to the city",
  "Pack bags for a beach vacation", "Buy airline tickets", "Drive on a road trip",
  "Make pasta with tomato sauce", "Bake a chocolate cake", "Order lunch at a cafe",
  "Book a table for dinner", "Put the pizza in the oven", "Drink a cup of coffee",
  "Listen to a rock playlist", "Practice guitar chords", "See the band live on stage",
  "Record a song in the studio", "Play jazz on the piano", "Dance to the beat",
];

// Include a wider window for each topic as well as its six short contexts.
for (const start of [0, 6, 12]) contexts.push(contexts.slice(start, start + 6).join(" "));
const vocabulary = contexts.map(row => new Set(row.toLowerCase().split(" ")));
const dot = (a: number[], b: number[]) => a.reduce((s, n, i) => s + n * b[i], 0);
function unit(a: number[]) {
  const length = Math.hypot(...a) || 1;
  return a.map(x => x / length);
}

export function embed(text: string) {
  const tokens = new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu));
  const vector = contexts.map(() => 0);
  const known: string[] = [];
  for (const word of tokens) {
    const row = vocabulary.map(group => group.has(word) ? 1 : 0);
    const count = row.reduce<number>((sum, n) => sum + n, 0);
    if (!count) continue;
    known.push(word);
    row.forEach((v, i) => { vector[i] += v / count; });
  }
  return { vector: unit(vector), known };
}

const vectors = samples.map(text => embed(text).vector);
const mean = contexts.map((_, i) => vectors.reduce((s, v) => s + v[i], 0) / vectors.length);
const center = (v: number[]) => v.map((x, i) => x - mean[i]);
const rows = vectors.map(center);

// PCA by power iteration on the centered sample matrix. Fix the axes so
// different searches can be compared without rotating the entire map.
function axis(first?: number[]) {
  let v = mean.map((_, i) => Math.sin(i + 1));
  for (let step = 0; step < 90; step++) {
    const scores = rows.map(row => dot(row, v));
    v = mean.map((_, i) => rows.reduce((s, row, j) => s + row[i] * scores[j], 0));
    if (first) {
      const along = dot(v, first);
      v = v.map((x, i) => x - along * first[i]);
    }
    v = unit(v);
  }
  return v;
}
const first = axis();
const second = axis(first);

export function project(v: number[]) {
  const row = center(v);
  return [dot(row, first), dot(row, second)];
}

export const points = samples.map((text, i) => ({
  text, id: i, xy: project(vectors[i]),
}));

export function search(text: string) {
  const { vector, known } = embed(text);
  if (!known.length) return null;
  const matches = points.map(point => ({
    ...point, score: Math.min(1, dot(vector, vectors[point.id])),
  })).sort((a, b) => b.score - a.score);
  return { xy: project(vector), known, matches };
}
