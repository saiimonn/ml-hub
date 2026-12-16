export type Observation = { x: number; y: number };

export function fit(data: Observation[]) {
  if (data.length < 2) return null;
  const meanX = data.reduce((sum, p) => sum + p.x, 0) / data.length;
  const meanY = data.reduce((sum, p) => sum + p.y, 0) / data.length;
  let spread = 0, covariance = 0, total = 0;
  for (const { x, y } of data) {
    spread += (x - meanX) ** 2;
    covariance += (x - meanX) * (y - meanY);
    total += (y - meanY) ** 2;
  }
  if (spread < 1e-10) return null;
  const slope = covariance / spread;
  const intercept = meanY - slope * meanX;
  const predict = (x: number) => intercept + x * slope;
  const residuals = data.map(p => p.y - predict(p.x));
  const error = residuals.reduce((sum, n) => sum + n * n, 0);
  return {
    slope, intercept, predict, residuals,
    rmse: Math.sqrt(error / data.length),
    r2: total < 1e-10 ? null : Math.max(0, 1 - error / total),
  };
}

export const datasets = {
  Rising: [[8, 12], [16, 27], [25, 21], [33, 38], [39, 50], [46, 32],
    [51, 58], [57, 50], [68, 71], [77, 68], [81, 83], [89, 75]],
  Falling: [[8, 86], [16, 71], [25, 80], [33, 68], [39, 49], [46, 57],
    [51, 42], [57, 51], [68, 29], [77, 19], [81, 24], [89, 18]],
  Curved: [[6, 87], [12, 67], [19, 50], [30, 30], [38, 23], [46, 21],
    [55, 15], [62, 21], [70, 33], [82, 53], [89, 65], [94, 82]],
};

export function sample(key: keyof typeof datasets) {
  return datasets[key].map(([x, y]) => ({ x, y }));
}
