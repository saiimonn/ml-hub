import { useEffect, useState, type ReactNode } from "react";

const speeds = {
  multiplier: [0.5, 1, 2, 4].map((value) => ({
    value, label: value + "×",
  })),
  named: [
    { value: 800, label: "Slow" },
    { value: 350, label: "Normal" },
    { value: 90, label: "Fast" },
  ],
};

type Props = {
  running: boolean;
  done: boolean;
  playLabel: string;
  pace: keyof typeof speeds;
  onToggle: () => void;
  onStep: () => void;
  onReset: () => void;
  children?: ReactNode;
};

export default function Playback({
  running, done, playLabel, pace, onToggle, onStep, onReset, children,
}: Props) {
  const options = speeds[pace];
  const [speedIndex, setSpeedIndex] = useState(1); // 1× or Normal
  const speed = options[speedIndex].value;
  const delay = pace === "multiplier" ? 1000 / speed : speed;

  // Schedule one step per committed frame. Each lesson memoizes onStep
  // against its model state so unrelated UI changes don't restart the timer.
  useEffect(() => {
    if (!running || done) return;
    const timer = window.setTimeout(onStep, delay);
    return () => window.clearTimeout(timer);
  }, [running, done, onStep, delay]);

  return (
    <div className="algo-controls">
      <button type="button" className="button primary min-w-20" disabled={done} onClick={onToggle}>
        {running ? "Pause" : playLabel}
      </button>
      <button type="button" className="button secondary" disabled={running || done} onClick={onStep}>
        Step
      </button>
      <button type="button" className="button secondary" onClick={onReset}>
        Reset
      </button>
      {children}
      <label>
        Speed
        <select value={speed} onChange={(e) => setSpeedIndex(e.target.selectedIndex)}>
          {options.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
