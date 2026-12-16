import { useState } from "react";
import type { forward } from "./model";
import styles from "./network.module.css";

type Trace = ReturnType<typeof forward>;

export function Scores({ trace }: { trace: Trace | null }) {
  return (
    <ol className={styles.scores} aria-label="Scores for digits 0 through 9">
      {Array.from({ length: 10 }, (_, digit) => {
        const percent = trace && trace.scores[digit] * 100;
        return (
          <li key={digit} data-best={digit === trace?.best}>
            <strong>{digit}</strong>
            <div className={styles.track}>
              <div style={{ width: (percent ?? 0) + "%" }} />
            </div>
            <span>{percent === null ? "—" : percent.toFixed(1) + "%"}</span>
          </li>
        );
      })}
    </ol>
  );
}

function signed(n: number) {
  if (n === 0) return "0";
  return (
    (n > 0 ? "+" : "−") +
    (Math.abs(n) < 0.005
      ? Math.abs(n).toExponential(1)
      : Math.abs(n).toFixed(2))
  );
}

// Eight columns of twelve dots. Endpoints follow the centers of the ten score rows.
const cx = (i: number) => 14 + (i % 8) * 28;
const cy = (i: number) => 15 + Math.floor(i / 8) * 30;

export default function Network({ trace }: { trace: Trace }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const { best, activations, contributions } = trace;
  const digit = target ?? best;
  const strongest = activations.reduce(
    (top, _, i) =>
      Math.abs(contributions[i * 10 + digit]) >
      Math.abs(contributions[top * 10 + digit])
        ? i
        : top,
    0,
  );
  const neuron = selected ?? strongest;
  const effect = contributions[neuron * 10 + digit];
  const peak = Math.max(...activations, 0.001);
  const terms = contributions.slice(neuron * 10, neuron * 10 + 10);
  const maxEffect = Math.max(...Array.from(terms, Math.abs), 0.001);
  return (
    <div className={styles.network}>
      <div className={styles.chart}>
        <h3>Hidden layer</h3>
        <h3>Output</h3>
        <svg
          viewBox="0 0 320 360"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {Array.from(
            terms,
            (value, k) =>
              value !== 0 && (
                <path
                  key={k}
                  d={`M${cx(neuron)} ${cy(neuron)} C240 ${cy(neuron)} 242 ${18 + k * 36} 320 ${18 + k * 36}`}
                  fill="none"
                  stroke={k === digit ? "var(--accent)" : "var(--violet)"}
                  strokeOpacity={k === digit ? 1 : 0.48}
                  strokeDasharray={value < 0 ? "5 4" : undefined}
                  strokeWidth={1.2 + (2.4 * Math.abs(value)) / maxEffect}
                  vectorEffect="non-scaling-stroke"
                />
              ),
          )}
          {Array.from(activations, (value, i) => (
            <circle
              key={i}
              cx={cx(i)}
              cy={cy(i)}
              r={i === neuron ? 11 : 9}
              fill={`color-mix(in srgb, var(--violet) ${(value / peak) * 100}%, var(--line))`}
              stroke={i === neuron ? "var(--accent)" : "var(--panel)"}
              strokeWidth={i === neuron ? 3 : 1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <Scores trace={trace} />
      </div>
      <div className={styles.key}>
        <span>{activations.filter((v) => v > 0).length} of 96 active</span>
        <span>
          Off <i aria-hidden="true" /> Peak
        </span>
      </div>
      <div className={styles.controls}>
        <button
          className="button secondary"
          onClick={() => setSelected((neuron + 95) % 96)}
        >
          Previous
        </button>
        <select
          aria-label="Hidden neuron"
          value={neuron}
          onChange={(e) => setSelected(Number(e.target.value))}
        >
          {Array.from(activations, (_, i) => (
            <option key={i} value={i}>
              Neuron {i + 1}
            </option>
          ))}
        </select>
        <button
          className="button secondary"
          onClick={() => setSelected((neuron + 1) % 96)}
        >
          Next
        </button>
      </div>
      <div className={styles.inspect}>
        <label>
          Inspect output
          <select
            value={target ?? "best"}
            onChange={(e) =>
              setTarget(
                e.target.value === "best" ? null : Number(e.target.value),
              )
            }
          >
            <option value="best">Best guess ({best})</option>
            {trace.scores.map((_, i) => (
              <option key={i} value={i}>
                Digit {i}
              </option>
            ))}
          </select>
        </label>
        <button
          className="min-h-11 underline underline-offset-4"
          aria-pressed={selected === null}
          onClick={() => setSelected(null)}
        >
          {selected === null ? "Following strongest" : "Follow strongest"}
        </button>
      </div>
      <p role="status">
        Neuron {neuron + 1} activated at {activations[neuron].toFixed(2)}. Its
        effect on digit {digit} was{" "}
        <strong className="text-[var(--accent)]">{signed(effect)}</strong>{" "}
        before conversion to percentages.
      </p>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Brighter dots mean stronger activation for this drawing. The amber line
        shows the selected neuron’s effect on the inspected digit. Solid lines
        raise raw scores and dashed lines lower them. Thicker lines have more
        effect. Inactive neurons contribute nothing.
      </p>
    </div>
  );
}
