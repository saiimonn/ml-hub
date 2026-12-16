export type Point = { x: number; y: number; label: 0 | 1 };
export type Dataset = "Rings" | "XOR" | "Clusters";
export type Network = number[][][];

function seededRandom() {
  let seed = 42;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function samples(pattern: Dataset): Point[] {
  const random = seededRandom();
  return Array.from({ length: 64 }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const side = label ? 1 : -1;
    const angle = ((Math.floor(i / 2) + random() * 0.6) * Math.PI) / 16;
    const radius = (label ? 0.78 : 0.32) + (random() - 0.5) * 0.17;
    let x = Math.cos(angle) * radius;
    let y = Math.sin(angle) * radius;
    if (pattern === "XOR") {
      const quadrant = i % 4 < 2 ? 1 : -1;
      x = quadrant * (0.12 + random() * 0.74);
      y = -side * quadrant * (0.12 + random() * 0.74);
    } else if (pattern === "Clusters") {
      x = side * 0.46 + (random() - 0.5) * 0.75;
      y = side * 0.32 + (random() - 0.5) * 0.87;
    }
    return { x: +x.toFixed(2), y: +y.toFixed(2), label };
  });
}

// Each row contains one neuron's incoming weights followed by its bias.
export function initialize(depth: number, width: number): Network {
  const random = seededRandom();
  const sizes = [2, ...Array(depth).fill(width), 1];
  return sizes.slice(1).map((count, layer) => {
    const inputs = sizes[layer];
    const scale = Math.sqrt(6 / (inputs + count));
    return Array.from({ length: count }, () => [
      ...Array.from({ length: inputs }, () => (2 * random() - 1) * scale),
      0.1,
    ]);
  });
}

// Reuse the same activation buffers when sampling the decision surface.
export function evaluator(network: Network) {
  const values = [[0, 0], ...network.map((layer) => layer.map(() => 0))];
  function predict(x: number, y: number) {
    values[0][0] = x;
    values[0][1] = y;
    for (let l = 0; l < network.length; l++) {
      const input = values[l];
      const layer = network[l];
      for (let j = 0; j < layer.length; j++) {
        const row = layer[j];
        let sum = row[input.length];
        for (let k = 0; k < input.length; k++) sum += row[k] * input[k];
        values[l + 1][j] =
          l === network.length - 1 ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }
    }
    return values[network.length][0];
  }
  return { values, predict };
}

// One full batch of binary cross-entropy gradient descent.
export function step(network: Network, points: Point[], rate: number): Network {
  const { values, predict } = evaluator(network);
  const gradients = network.map((layer) =>
    layer.map((row) => row.map(() => 0)),
  );
  for (const { x, y, label } of points) {
    let delta = [predict(x, y) - label];
    for (let l = network.length - 1; l >= 0; l--) {
      const inputs = values[l];
      const previous = inputs.map(() => 0);
      for (let j = 0; j < delta.length; j++) {
        for (let k = 0; k < inputs.length; k++) {
          gradients[l][j][k] += delta[j] * inputs[k];
          previous[k] += network[l][j][k] * delta[j];
        }
        gradients[l][j][inputs.length] += delta[j];
      }
      delta = previous.map((v, k) => v * (1 - inputs[k] ** 2));
    }
  }
  return network.map((layer, l) =>
    layer.map((row, j) =>
      row.map((w, k) => w - (rate * gradients[l][j][k]) / points.length),
    ),
  );
}

export function metrics(network: Network, points: Point[]) {
  const { predict } = evaluator(network);
  let loss = 0;
  let correct = 0;
  for (const { x, y, label } of points) {
    const p = predict(x, y);
    loss -= Math.log(Math.max(label ? p : 1 - p, 1e-15));
    if (Number(p >= 0.5) === label) correct++;
  }
  return { loss: loss / points.length, accuracy: correct / points.length };
}
