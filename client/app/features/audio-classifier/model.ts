export type Clip = { name: string; spectrum: number[] };
export type Group = { name: string; clips: Clip[] };

export const sampleRate = 16000;
export const maxSeconds = 5;

// A short struck tone with four partials, synthesized locally.
export function tone(hz: number) {
  return Float32Array.from({ length: sampleRate }, (_, i) => {
    const t = i / sampleRate;
    const phase = 2 * Math.PI * hz * t;
    const envelope = Math.min(1, t * 100, (1 - t) * 20) * Math.exp(-3 * t);
    return envelope * (0.32 * Math.sin(phase) + 0.14 * Math.sin(2 * phase)
      + 0.09 * Math.sin(3 * phase) + 0.05 * Math.sin(4 * phase));
  });
}

// Radix-2 FFT of a Hann-windowed frame, in place.
function transform(real: Float64Array, imag: Float64Array) {
  const n = real.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) [real[i], real[j]] = [real[j], real[i]];
  }
  for (let size = 2; size <= n; size *= 2) {
    for (let k = 0; k < size / 2; k++) {
      const angle = -2 * Math.PI * k / size;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      for (let a = k; a < n; a += size) {
        const b = a + size / 2;
        const x = c * real[b] - s * imag[b];
        const y = s * real[b] + c * imag[b];
        real[b] = real[a] - x;
        imag[b] = imag[a] - y;
        real[a] += x;
        imag[a] += y;
      }
    }
  }
}

function normalize(values: number[]) {
  const length = Math.hypot(...values);
  return values.map(value => value / length);
}

// Average energy in 28 quarter-octave bands from 62.5 Hz to 8 kHz.
export function spectrum(samples: Float32Array, rate: number) {
  const duration = samples.length / rate;
  if (duration < 0.1 || duration > maxSeconds) {
    throw new Error("Choose a clip between 0.1 and 5 seconds.");
  }
  const n = 2 ** Math.round(Math.log2(rate / 32));
  const power = Array<number>(28).fill(0);
  const real = new Float64Array(n);
  const imag = new Float64Array(n);
  const frames = Math.ceil(samples.length / (n / 2));
  for (let frame = 0; frame < frames; frame++) {
    const start = Math.round((samples.length - n) * frame / (frames - 1));
    for (let i = 0; i < n; i++) {
      real[i] = samples[start + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
    }
    imag.fill(0);
    transform(real, imag);
    for (let i = 1; i < n / 2; i++) {
      const band = Math.floor(4 * Math.log2((i * rate / n) / 62.5));
      if (band >= 0 && band < power.length) {
        power[band] += real[i] ** 2 + imag[i] ** 2;
      }
    }
  }
  const energy = power.reduce((sum, value) => sum + value, 0) / (frames * n ** 2);
  if (!(energy > 1e-7)) throw new Error("Too quiet to classify. Try a louder sound.");
  return normalize(power.map(Math.sqrt));
}

export function starter() {
  return [
    { name: "Low chime", notes: [180, 190, 200] },
    { name: "High chime", notes: [840, 860, 880] },
  ].map(({ name, notes }) => ({
    name,
    clips: notes.map(hz => ({
      name: hz + " Hz",
      spectrum: spectrum(tone(hz), sampleRate),
    })),
  }));
}

export function validate(groups: Group[]) {
  const names = groups.map(g => g.name.trim().toLowerCase());
  if (names.includes("") || new Set(names).size !== names.length) {
    return "Give each class a different name.";
  }
  if (groups.some(g => g.clips.length < 2)) return "Add at least two clips to each class.";
}

export function train(groups: Group[]) {
  const issue = validate(groups);
  if (issue) throw new Error(issue);
  return groups.map(({ name, clips }) => ({
    name: name.trim(),
    // Unit-length sum points in the same direction as the mean.
    center: normalize(clips[0].spectrum.map((_, i) =>
      clips.reduce((sum, clip) => sum + clip.spectrum[i], 0))),
  }));
}

export function predict(model: ReturnType<typeof train>, input: number[]) {
  const scores = model.map(({ name, center }) => ({
    name,
    value: center.reduce((sum, weight, i) => sum + weight * input[i], 0),
  })).sort((a, b) => b.value - a.value);
  return {
    scores,
    label: scores[0].value < 0.45 ? "Weak match"
      : scores[0].value - scores[1].value < 0.08 ? "Too close to call"
        : "Closest class · " + scores[0].name,
  };
}
