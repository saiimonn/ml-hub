"use client";

import { useState } from "react";
import PointFile from "../algorithms/point-file";
import { regressionLimit } from "../algorithms/datasets";
import Plot, { type Point } from "../algorithms/plot";
import { datasets, fit, sample } from "./model";

type Preset = keyof typeof datasets | "Imported";
const fmt = (value: number) => value.toFixed(2);

export default function Regression() {
  const [preset, setPreset] = useState<Preset>("Rising");
  const [data, setData] = useState(() => sample("Rising"));
  const [imported, setImported] = useState<Point[]>([]);
  const [revision, setRevision] = useState(0);
  const [index, setIndex] = useState(0);
  const [show, setShow] = useState(true);
  const [x, setX] = useState(60);
  const model = fit(data);
  const point = data[index];
  const y = model?.predict(x);
  const outside = data.every(p => p.x > x) || data.every(p => p.x < x);
  const full = data.length >= regressionLimit;

  function reset(key: Preset, uploaded?: Point[]) {
    if (uploaded) setImported(uploaded);
    else setRevision(current => current + 1);
    setPreset(key);
    setData(key === "Imported" ? (uploaded ?? imported) : sample(key));
    setIndex(0);
    setX(60);
    setShow(true);
  }
  function move(next: Point) {
    setData(current => current.map((p, i) => i === index ? next : p));
  }
  function add(next: Point) {
    if (full) return;
    setIndex(data.length);
    setData([...data, next]);
  }
  function selectOrAdd(next: Point) {
    const distances = data.map(p => Math.hypot(next.x - p.x, next.y - p.y));
    const distance = Math.min(...distances);
    if (distance <= 4 || full) setIndex(distances.indexOf(distance));
    else add(next);
  }

  return (
    <>
      <div className="algo-controls">
        <label>Dataset
          <select value={preset} onChange={e => reset(e.target.value as Preset)}>
            {Object.keys(datasets).map(key => <option key={key}>{key}</option>)}
            {imported.length > 0 && <option>Imported</option>}
          </select>
        </label>
        <button className="button primary" disabled={full}
          onClick={() => add({ x: 96, y: preset === "Falling" ? 95 : 6 })}>Add outlier</button>
        <button className="button secondary" aria-pressed={show} onClick={() => setShow(!show)}>
          {show ? "Hide residuals" : "Show residuals"}
        </button>
        <button className="button secondary" onClick={() => reset(preset)}>Reset</button>
      </div>
      <div className="algo-grid">
        <section className="panel">
          <h2>Best-fit line</h2>
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span className="text-[#c0a0ff]">● Observations</span>
            <span className="text-[#87decd]">━ Fitted line</span>
            <span className="text-[var(--accent)]">◆ Prediction</span>
          </div>
          <Plot label="Linear regression plot. X increases to the right and Y increases upward. Both range from 0 to 100."
            onPlace={selectOrAdd} onMove={move}>
            <defs><clipPath id="fit-area"><rect width="100" height="100" /></clipPath></defs>
            {model && y !== undefined && (
              <g clipPath="url(#fit-area)">
                {show && data.map((p, i) => (
                  <line key={i} x1={p.x} x2={p.x} y1={p.y} y2={model.predict(p.x)}
                    stroke="#ddd3ff" strokeWidth=".55" strokeDasharray="1.2 .8" />
                ))}
                <line x1="0" y1={model.intercept} x2="100" y2={model.predict(100)}
                  stroke="#87decd" strokeWidth=".85" />
                <path d={`M${x} 0V${y}H0`} fill="none" stroke="var(--accent)" strokeWidth=".45" strokeDasharray="1 1" />
              </g>
            )}
            {data.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i === index ? 2.3 : 1.65}
                fill="#c0a0ff" stroke={i === index ? "white" : "#16141a"} strokeWidth=".6" />
            ))}
            {y !== undefined && y >= 0 && y <= 100 && (
              <rect x="-1.65" y="-1.65" width="3.3" height="3.3" fill="var(--accent)"
                stroke="#111" strokeWidth=".35" transform={`translate(${x} ${y}) rotate(45)`} />
            )}
          </Plot>
          <p className="algo-note mt-3">X runs right and Y runs up, both from 0 to 100. Drag a dot or tap empty space to add one. {show && "Dashed vertical lines show residuals."}</p>
        </section>
        <div className="grid min-w-0 gap-5">
          <section className="panel">
            <h2>Prediction</h2>
            {model && y !== undefined ? (
              <>
                <p className="text-xl tabular-nums">ŷ = {fmt(model.slope)}x {model.intercept < 0 ? "−" : "+"} {fmt(Math.abs(model.intercept))}</p>
                <label className="mt-4 block">Input X · {x}
                  <input aria-label="Input X" type="range" min="0" max="100" value={x} onChange={e => setX(+e.target.value)} />
                </label>
                <p role="status" className="text-2xl text-[var(--accent)]">Predicted Y · {fmt(y)}</p>
                {outside && <p className="algo-note mt-2">This X falls outside the observed range. The estimate is less reliable.</p>}
                <dl className="algo-values border-t border-[var(--line)] pt-3">
                  <div><dt>RMSE</dt><dd>{fmt(model.rmse)}</dd></div>
                  <div><dt>R²</dt><dd>{model.r2 === null ? "Undefined" : fmt(model.r2)}</dd></div>
                </dl>
                <p className="algo-note">RMSE measures typical error in Y units. R² is the fraction of variation in Y explained by the line. {model.r2 === null && "All Y values are equal."}</p>
              </>
            ) : <p role="status">Move one point horizontally. A unique slope requires at least two different X values.</p>}
          </section>
          <section className="panel">
            <h2>Edit a point</h2>
            <div className="algo-controls">
              <label>Observation
                <select value={index} onChange={e => setIndex(+e.target.value)}>
                  {data.map((_, i) => <option key={i} value={i}>Point {i + 1} of {data.length}</option>)}
                </select>
              </label>
            </div>
            {(["x","y"] as const).map(axis => (
              <label key={axis} className="block">{axis.toUpperCase()} · {point[axis]}
                <input aria-label={"Point " + axis.toUpperCase()} type="range" min="0" max="100" step="0.1"
                  value={point[axis]} onChange={e => move({ ...point, [axis]: +e.target.value })} />
              </label>
            ))}
            {model && <p className="algo-note mb-2">Residual · {fmt(model.residuals[index])}</p>}
            {full && <p className="algo-note">Remove a point to add another.</p>}
            <div className="algo-controls">
              <button className="button secondary" disabled={full} onClick={() => add({ x: 50, y: 50 })}>Add point</button>
              <button className="button secondary" disabled={data.length <= 2} onClick={() => {
                setData(data.filter((_, i) => i !== index));
                setIndex(0);
              }}>Remove</button>
            </div>
            <PointFile key={revision} onLoad={(points: Point[]) => reset("Imported", points)} />
          </section>
        </div>
      </div>
    </>
  );
}
