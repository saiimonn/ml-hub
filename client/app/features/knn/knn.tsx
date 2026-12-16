"use client";

import { useMemo, useState } from "react";
import Plot, { type Point } from "../algorithms/plot";
import { classify, initialQuery, regions, samples, type Metric } from "./model";

const colors = { A: "#c7a5ff", B: "#56dec6", tie: "#bec2cd" };

function MapView({ query, place, metric, k, result }: {
  query: Point;
  place: (point: Point) => void;
  metric: Metric;
  k: number;
  result: ReturnType<typeof classify>;
}) {
  const paths = useMemo(() => regions(k, metric), [k, metric]);
  const { x, y } = query;
  const { neighbors, radius: r } = result;
  return (
    <Plot
      label={`Decision regions with ${k} neighbors linked to the query at (${x}, ${y}). X increases right and Y increases up.`}
      onPlace={place}
      onMove={place}
      background={
        <g opacity=".24" shapeRendering="crispEdges">
          <path d={paths.A} fill={colors.A} />
          <path d={paths.B} fill={colors.B} />
          {paths.tie && <path d={paths.tie} fill={colors.tie} />}
        </g>
      }
    >
      <defs>
        <clipPath id="knn-bounds"><rect width="100" height="100" /></clipPath>
      </defs>
      <g clipPath="url(#knn-bounds)" fill="none" stroke="#fff" strokeWidth=".38">
        <g strokeDasharray="1 1" opacity=".75">
          {metric === "Euclidean" ? (
            <circle cx={x} cy={y} r={r} />
          ) : (
            <path d={`M${x - r} ${y}l${r} ${r} ${r} ${-r} ${-r} ${-r}Z`} />
          )}
        </g>
        {neighbors.map(({ sample }) => (
          <path key={sample.id} d={`M${x} ${y}` + (metric === "Euclidean"
            ? `L${sample.x} ${sample.y}`
            : `H${sample.x}V${sample.y}`)} />
        ))}
      </g>
      {samples.map(({ id, x, y, label }) => {
        const active = neighbors.some(n => n.sample.id === id);
        return (
          <g key={id} transform={`translate(${x} ${y})`} fill={colors[label]}
            stroke={active ? "white" : "#111216"} strokeWidth={active ? 0.55 : 0.3}>
            {label === "A"
              ? <circle r={active ? 2 : 1.6} />
              : <rect x="-1.6" y="-1.6" width="3.2" height="3.2" />}
          </g>
        );
      })}
      <path d="M0 3 3 0 0 -3 -3 0Z" transform={`translate(${x} ${y})`}
        fill="var(--accent)" stroke="#111216" strokeWidth=".6" />
    </Plot>
  );
}

export default function Knn() {
  const [query, setQuery] = useState(initialQuery);
  const [k, setK] = useState(5);
  const [metric, setMetric] = useState<Metric>("Euclidean");
  const result = classify(query, k, metric);
  const { a, b, winner, neighbors } = result;
  const nearest = neighbors[0];
  const dx = Math.abs(query.x - nearest.sample.x);
  const dy = Math.abs(query.y - nearest.sample.y);

  function place({ x, y }: Point) {
    setQuery({ x: Math.round(x), y: Math.round(y) });
  }

  return (
    <>
      <div className="algo-controls">
        <label>
          K
          <select value={k} onChange={event => setK(Number(event.target.value))}>
            {Array.from({ length: 9 }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
        <label>
          Distance
          <select value={metric} onChange={event => setMetric(event.target.value as Metric)}>
            <option>Euclidean</option>
            <option>Manhattan</option>
          </select>
        </label>
        <button
          className="button secondary"
          onClick={() => {
            setQuery(initialQuery);
            setK(5);
            setMetric("Euclidean");
          }}
        >
          Reset example
        </button>
      </div>
      <div className="algo-grid">
        <section className="panel">
          <h2>Decision regions</h2>
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span style={{ color: colors.A }}>● Class A · {a}</span>
            <span style={{ color: colors.B }}>■ Class B · {b}</span>
            <span className="text-[var(--accent)]">◆ Query</span>
            {k % 2 === 0 && <span style={{ color: colors.tie }}>Gray · Tie</span>}
          </div>
          <MapView query={query} place={place} metric={metric} k={k} result={result} />
          <div className="mt-3 grid grid-cols-2 gap-5">
            {(["x", "y"] as const).map(axis => (
              <label key={axis} className="min-w-0 tabular-nums">
                Query {axis.toUpperCase()} · {query[axis]}
                <input
                  type="range"
                  aria-label={"Query " + axis.toUpperCase()}
                  min={0}
                  max={100}
                  value={query[axis]}
                  onChange={event => setQuery({ ...query, [axis]: Number(event.target.value) })}
                />
              </label>
            ))}
          </div>
          <p className="algo-note">
            Drag the diamond or use the sliders. The shading shows which class
            wins at each location. The dashed line marks the farthest voting neighbor’s distance.
          </p>
        </section>
        <section className="panel tabular-nums">
          <h2>Neighbor vote</h2>
          <div role="status" aria-atomic="true">
            <p className="text-3xl font-medium" style={{ color: colors[winner] }}>
              {winner === "tie" ? "Tied vote" : `Class ${winner} wins`}
            </p>
            <div className="mt-4 flex h-3 overflow-hidden rounded" aria-hidden="true">
              <span style={{ flex: a, background: colors.A }} />
              <span style={{ flex: b, background: colors.B }} />
            </div>
            <div className="mt-2 flex justify-between">
              <span>Class A · {a}</span>
              <span>Class B · {b}</span>
            </div>
          </div>
          {winner === "tie" && (
            <p className="algo-note mt-3">No majority. Try an odd K to break the tie.</p>
          )}
          {result.boundaryTie && (
            <p className="algo-note mt-3">
              Equal distances at the cutoff. Earlier samples get the remaining votes.
            </p>
          )}
          <table className="mt-6 w-full text-left text-sm sm:text-base">
            <caption className="mb-2 text-left text-lg font-medium">Nearest neighbors</caption>
            <thead className="text-[var(--muted)]">
              <tr><th>#</th><th>Class</th><th>(X, Y)</th><th className="text-right">Distance</th></tr>
            </thead>
            <tbody>
              {neighbors.map(({ sample, distance }, i) => (
                <tr key={sample.id} className="border-t border-[var(--line)]">
                  <td className="py-2.5">{i + 1}</td>
                  <td style={{ color: colors[sample.label] }}>
                    {sample.label === "A" ? "● A" : "■ B"}
                  </td>
                  <td>({sample.x}, {sample.y})</td>
                  <td className="text-right">{distance.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="algo-note mt-4">Distance to the first neighbor</p>
          <p className="mt-1 text-xl">
            {metric === "Euclidean" ? `√(${dx}² + ${dy}²)` : `${dx} + ${dy}`}
            {Number.isInteger(nearest.distance) ? " = " : " ≈ "}{nearest.distance.toFixed(2)}
          </p>
        </section>
      </div>
    </>
  );
}
