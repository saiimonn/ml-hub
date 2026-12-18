"use client";

import { useMemo, useState } from "react";
import { decisionMap, differences, evaluatePredictions, partition } from "../algorithms/comparison";
import { generate, type LabeledPoint } from "../algorithms/datasets";
import Metrics from "../algorithms/metrics";
import Plot, { type Point } from "../algorithms/plot";
import PointFile from "../algorithms/point-file";
import RegionMap, { regionColors } from "../algorithms/region-map";
import { fit, names, type Method, type Settings } from "./model";

type Pattern = Parameters<typeof generate>[0];
const initial = { x: 50, y: 50 };
const defaults: Settings[] = [
  { method: "K-nearest neighbors", value: 5 },
  { method: "Decision tree", value: 3 },
];

function useComparison(data: ReturnType<typeof partition>, settings: Settings) {
  return useMemo(() => {
    const predict = fit(data.training, settings);
    return { map: decisionMap(predict), ...evaluatePredictions(predict, data.test) };
  }, [data, settings]);
}

function ComparisonPanel({ side, settings, change, result, points, query, move }: {
  side: string;
  settings: Settings;
  change: (settings: Settings) => void;
  result: ReturnType<typeof useComparison>;
  points: LabeledPoint[];
  query: Point;
  move: (point: Point) => void;
}) {
  const { method, value } = settings;
  const knn = method === names[0];
  const parameter = knn ? "Neighbors" : "Max depth";
  const prediction = result.map.labels[query.y * 101 + query.x];
  return (
    <section className="panel" aria-label={side + " classifier"}>
      <div className="algo-controls">
        <label className="grow">
          {side} model
          <select value={method} onChange={e => change({ method: e.target.value as Method, value: 3 })}>
            {names.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          {parameter}
          <select aria-label={side + " " + parameter.toLowerCase()} value={value}
            onChange={e => change({ method, value: Number(e.target.value) })}>
            {(knn ? [1, 3, 5] : [1, 2, 3, 4, 5]).map(n => <option key={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <Metrics running={false} items={[
        { label: "Prediction", value: <span style={{ color: regionColors[prediction] }}>Class {prediction}</span> },
        { label: "Test accuracy", value: result.accuracy + "%" },
        { label: "Correct", value: result.correct + " / " + result.outcomes.length },
      ]} />
      <Plot label={method + " predicts " + prediction + " at (" + query.x + ", " + query.y + ")"}
        background={<RegionMap regions={result.map.regions} />} onPlace={move} onMove={move}>
        {points.map(({ x, y, label }, i) => (
          <g key={i} transform={`translate(${x} ${y})`} fill={regionColors[label]} stroke="#111216" strokeWidth=".32">
            {label === "A" ? <circle r="1.35" /> : <rect x="-1.25" y="-1.25" width="2.5" height="2.5" />}
          </g>
        ))}
        <g transform={`translate(${query.x} ${query.y})`}>
          <path d="M-4 0H4 M0 -4V4" stroke="white" strokeWidth=".4" />
          <path d="M0 3 3 0 0 -3 -3 0Z" fill="var(--accent)" stroke="#111216" strokeWidth=".6" />
        </g>
      </Plot>
      <p className="algo-note mt-3">{knn ? "Closest points vote by straight-line distance."
        : method === "Decision tree" ? "One tree splits the plane with horizontal and vertical cuts."
        : "Nine trees vote after training on different samples of the same rows."}</p>
    </section>
  );
}

export default function Compare() {
  const [pattern, setPattern] = useState<Pattern>("Rings");
  const [seed, setSeed] = useState(1);
  const [upload, setUpload] = useState<LabeledPoint[] | null>(null);
  const [revision, setRevision] = useState(0);
  const [query, setQuery] = useState(initial);
  const [left, setLeft] = useState(defaults[0]);
  const [right, setRight] = useState(defaults[1]);
  const data = useMemo(() => partition(upload ?? generate(pattern, seed)), [upload, pattern, seed]);
  const first = useComparison(data, left);
  const second = useComparison(data, right);
  const differing = useMemo(() => differences(first.map, second.map), [first, second]);
  const [cursor, setCursor] = useState(0);
  const matches = first.outcomes.filter((label, i) => label === second.outcomes[i]).length;
  const position = query.y * 101 + query.x;
  const same = first.map.labels[position] === second.map.labels[position];

  function select(next: Pattern, nextSeed: number) {
    setPattern(next);
    setSeed(nextSeed);
    setUpload(null);
    setRevision(n => n + 1);
    setQuery(initial);
    setCursor(0);
  }
  function move({ x, y }: Point) {
    setQuery({ x: Math.round(x), y: Math.round(y) });
  }
  function findDifference() {
    // Jump across the map instead of walking through adjacent pixels.
    setQuery(differing[(Math.floor(differing.length / 2) + cursor) % differing.length]);
    setCursor(i => i + Math.max(1, Math.floor(differing.length / 7)));
  }

  return (
    <>
      <div className="algo-controls">
        <label>
          Dataset
          <select value={upload ? "CSV" : pattern} onChange={e => select(e.target.value as Pattern, 1)}>
            {["Rings", "Clusters", "XOR"].map(p => <option key={p}>{p}</option>)}
            {upload && <option disabled>CSV</option>}
          </select>
        </label>
        <button className="button secondary" disabled={!!upload} onClick={() => select(pattern, seed + 1)}>New sample</button>
        <button className="button secondary" onClick={() => {
          select("Rings", 1);
          setLeft(defaults[0]);
          setRight(defaults[1]);
        }}>Reset comparison</button>
        <span className="algo-note self-center mt-6">
          {upload ? "CSV" : "Sample " + seed} · {data.training.length} training · {data.test.length} test
        </span>
      </div>
      <details className="mb-4">
        <summary className="cursor-pointer w-fit py-2 text-[#ceb7ff]">Use your own CSV</summary>
        <PointFile key={revision} labeled onLoad={points => {
          setUpload(points);
          setQuery(initial);
          setCursor(0);
        }} />
      </details>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p aria-live="polite" className="text-xl tabular-nums">
            {same ? "Both predict " + first.map.labels[position] : "Models disagree"} at ({query.x}, {query.y})
          </p>
          <p className="algo-note">Same prediction on {matches} of {data.test.length} test points.</p>
        </div>
        <button className="button primary" disabled={!differing.length} onClick={findDifference}>
          {differing.length ? "Find disagreement" : "Identical maps"}
        </button>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 mb-3 text-sm">
        <span style={{ color: regionColors.A }}>● Class A</span>
        <span style={{ color: regionColors.B }}>■ Class B</span>
        <span className="text-[var(--accent)]">◆ Shared query</span>
        <span className="algo-note">Drag on either map. Shading shows the predicted class.</span>
      </div>
      <div className="two-up">
        <ComparisonPanel side="First" settings={left} change={setLeft} result={first} points={data.training} query={query} move={move} />
        <ComparisonPanel side="Second" settings={right} change={setRight} result={second} points={data.training} query={query} move={move} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-5">
        {(["x", "y"] as const).map(axis => (
          <label key={axis} className="min-w-0 tabular-nums">
            Query {axis.toUpperCase()} · {query[axis]}
            <input type="range" aria-label={"Query " + axis.toUpperCase()} min="0" max="100" value={query[axis]}
              onChange={e => setQuery({ ...query, [axis]: Number(e.target.value) })} />
          </label>
        ))}
      </div>
    </>
  );
}
