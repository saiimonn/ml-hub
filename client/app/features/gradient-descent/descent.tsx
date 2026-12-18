"use client";

import { useCallback, useState } from "react";
import Metrics from "../algorithms/metrics";
import Playback from "../algorithms/playback";
import { evaluate, step, stopReason, type Landscape, type Position } from "./model";
import Surface from "./surface";

const equations = { Bowl: "x² + y²", Valley: "x² + 4y²", "Twin wells": "(x² − 1)² + y²" };
const start = { x: -1.6, y: 1.4 };
const fmt = (v: number) => Math.abs(v) < 0.0005 ? "0" : v.toFixed(3);

export default function Descent() {
  const [shape, setShape] = useState<Landscape>("Valley");
  const [history, setHistory] = useState(() => [evaluate("Valley", start)]);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.1);
  const [top, setTop] = useState(false);
  const first = history[0];
  const count = history.length - 1;
  const last = history[count];
  const reason = stopReason(shape, last, count);
  const running = playing && !reason;
  const peak = Math.max(0.000001, ...history.map(p => p.loss));

  const advance = useCallback(() => {
    setHistory([...history, step(shape, last, rate)]);
  }, [history, shape, last, rate]);

  function reset(position: Position, landscape = shape) {
    setPlaying(false);
    setShape(landscape);
    setHistory([evaluate(landscape, position)]);
  }

  return (
    <>
      <Playback
        running={running}
        done={!!reason}
        playLabel={count ? "Resume" : "Start descent"}
        pace="named"
        onToggle={() => setPlaying(!running)}
        onStep={advance}
        onReset={() => reset(first)}
      >
        <label>Surface
          <select value={shape} onChange={e => reset(first, e.target.value as Landscape)}>
            {Object.keys(equations).map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
      </Playback>
      <div className="algo-grid">
        <section className="panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="panel-heading">Loss surface</h2>
            <button className="button secondary" onClick={() => setTop(!top)}>
              {top ? "3D view" : "Top view"}
            </button>
          </div>
          <Metrics running={running} items={[
            { label: "Step", value: count },
            { label: "Loss", value: fmt(last.loss) },
            { label: "Gradient size", value: fmt(Math.hypot(last.dx, last.dy)) },
          ]} />
          <Surface shape={shape} top={top} history={history} />
          <p className="algo-note mt-3">Loss = {equations[shape]}. Darker areas are lower. The gold trail shows the steps inside the plot, from −2 to 2 on each axis.</p>
          <p role="status" className="mt-3 text-[var(--accent)]">
            {reason || (running ? "Taking steps…" : count ? "Paused. Step again or resume." : "Ready. Step once to see the first update.")}
          </p>
        </section>
        <div className="grid min-w-0 gap-5">
          <section className="panel">
            <h2>Update rule</h2>
            <label className="block">Learning rate · {rate.toFixed(2)}
              <input aria-label="Learning rate" type="range" min="0.01" max="0.5" step="0.01"
                value={rate} onChange={e => setRate(+e.target.value)} />
            </label>
            <div className="my-2 flex flex-wrap gap-2">
              {[0.03, 0.1, 0.3].map(value => (
                <button key={value} className="button secondary" aria-pressed={rate === value}
                  style={rate === value ? { borderColor: "var(--accent)", color: "var(--accent)" } : {}}
                  onClick={() => setRate(value)}>{value.toFixed(2)}</button>
              ))}
            </div>
            <p className="algo-note mt-4">Next position = current position − rate × gradient</p>
            <p className="mt-2 tabular-nums">Position ({fmt(last.x)}, {fmt(last.y)})</p>
            <p className="tabular-nums">Gradient ({fmt(last.dx)}, {fmt(last.dy)})</p>
            <div className="mt-4 border-t border-[var(--line)] pt-4">
              {(["x", "y"] as const).map(axis => (
                <label className="block" key={axis}>Start {axis.toUpperCase()} · {first[axis].toFixed(1)}
                  <input type="range" aria-label={"Start " + axis.toUpperCase()} min="-2" max="2" step="0.1"
                    value={first[axis]} onChange={e => reset({ ...first, [axis]: +e.target.value })} />
                </label>
              ))}
              <p className="algo-note">Moving the starting point or switching surfaces starts a new run.</p>
            </div>
          </section>
          <section className="panel">
            <h2>Loss by step</h2>
            <svg viewBox="0 0 300 94" role="img" aria-label={`Loss changed from ${fmt(first.loss)} to ${fmt(last.loss)} over ${count} steps`}
              className="w-full rounded-lg bg-[#111216]">
              <path d="M8 8V86H292 M8 47H292" fill="none" stroke="#52525b" strokeDasharray="3 3" />
              <polyline points={history.map((p, i) => [8 + i / Math.max(1, count) * 284, 86 - p.loss / peak * 78].join(",")).join(" ")}
                fill="none" stroke="#c0a0ff" strokeWidth="2.5" />
              <circle cx={count ? 292 : 8} cy={86 - last.loss / peak * 78} r="4" fill="#ffc578" />
            </svg>
            <p className="algo-note mt-2">Start {fmt(first.loss)} · Now {fmt(last.loss)}</p>
          </section>
        </div>
      </div>
    </>
  );
}
