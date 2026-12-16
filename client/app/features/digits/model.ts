// Layout matches scripts/train_digits.py. No backend or ML runtime is needed.
const inputs = 784,
  hidden = 96,
  outputs = 10;
const bias = inputs * hidden;
const second = bias + hidden;
const finalBias = second + hidden * outputs;

export function predict(pixels: Float32Array, weights: Float32Array) {
  return forward(pixels, weights).scores;
}

// Keep the ReLU values and per-class terms from the same pass as the prediction.
export function forward(pixels: Float32Array, weights: Float32Array) {
  if (pixels.length !== inputs || weights.length !== finalBias + outputs)
    throw new Error("Unexpected digit model shape");
  const h = weights.slice(bias, second);
  for (let i = 0; i < inputs; i++) {
    if (pixels[i] === 0) continue;
    for (let j = 0; j < hidden; j++)
      h[j] += pixels[i] * weights[i * hidden + j];
  }
  const logits = weights.slice(finalBias);
  const contributions = new Float32Array(hidden * outputs);
  for (let j = 0; j < hidden; j++) {
    h[j] = Math.max(0, h[j]);
    if (!h[j]) continue;
    for (let k = 0; k < outputs; k++) {
      const index = j * outputs + k;
      const term = h[j] * weights[second + index];
      contributions[index] = term;
      logits[k] += term;
    }
  }
  const max = Math.max(...logits);
  const exp = logits.map((x) => Math.exp(x - max));
  const sum = exp.reduce((a, b) => a + b, 0);
  const scores = Array.from(exp, (x) => x / sum);
  return {
    scores,
    best: scores.indexOf(Math.max(...scores)),
    activations: h,
    contributions,
  };
}

// Match MNIST's 20-pixel bounding box and center of mass, preserving aspect ratio.
export function normalize(image: ImageData) {
  const { data, width, height } = image;
  let left = width,
    top = height,
    right = -1,
    bottom = -1,
    mass = 0,
    sx = 0,
    sy = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ink = data[4 * (y * width + x) + 3];
      if (!ink) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      mass += ink;
      sx += ink * x;
      sy += ink * y;
    }
  }
  if (!mass) return null;
  const scale = 20 / Math.max(right - left + 1, bottom - top + 1);
  const pixels = new Float32Array(inputs);
  for (let y = top; y <= bottom; y++) {
    const row = Math.floor(14 + (y - sy / mass) * scale);
    if (row < 0 || row >= 28) continue;
    for (let x = left; x <= right; x++) {
      const col = Math.floor(14 + (x - sx / mass) * scale);
      if (col < 0 || col >= 28) continue;
      pixels[row * 28 + col] +=
        (data[4 * (y * width + x) + 3] * scale * scale) / 255;
    }
  }
  return pixels.map((value) => Math.min(1, value));
}
