"use client";

import { useEffect, useState } from "react";
import Plot, { type Point } from "../algorithms/plot";
import { advance, inertia, regions, sample, start } from "./model";
import styles from "./clustering.module.css";

const colors = ["#c8a8ff", "#f5bd72", "#6bd6cf", "#fa93b7", "#9fb9ff"];
const marks = [
  "M-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0",
  "M-1.4 -1.4h2.8v2.8h-2.8Z",
  "M0 2L2 0 0 -2 -2 0Z",
  "M0 2L1.85 -1.4H-1.85Z",
  "M-1.6 -1L-1 0 -1.6 1 -1 1.6 0 1 1 1.6 1.6 1 1 0 1.6 -1 1 -1.6 0 -1 -1 -1.6Z",
];
const message = {
  ready:
    "The first K points mark the starting centers. Next, assign every point.",
  assigned:
    "Each point now belongs to its nearest center. Next, move each center to its group’s average.",
  moved:
    "Centers moved to their group averages. Next, check whether points should switch groups.",
  converged:
    "The groups have settled. Change K or edit a point to compare another run.",
};

function coordinates(points: Point[]) {
  return points.map((p) => p.x + "," + p.y).join(" ");
}

export default function Clustering() {
  const [points, setPoints] = useState(sample);
  const [state, setState] = useState(() => start(sample, 3));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [selected, setSelected] = useState(-1);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const { centers, round, groups, history, phase } = state;
  const k = centers.length;
  const done = phase === "converged";
  const running = playing && !done;
  const counts = centers.map((_, i) => groups.filter((g) => g === i).length);
  const score = inertia(points, state);
  const editing = points[selected];
  const full = points.length >= 120 && !editing;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => setState(advance(points, state)),
      1000 / speed,
    );
    return () => window.clearTimeout(timer);
  }, [points, state, running, speed]);

  function reset(next = points, count = k) {
    setPlaying(false);
    setPlacing(false);
    setPoints(next);
    setState(start(next, count));
    setSelected(-1);
    setError("");
  }

  function place(point: Point) {
    if (full) return;
    if (
      points.some(
        (p, i) => i !== selected && p.x === point.x && p.y === point.y,
      )
    ) {
      setError(
        "A point already occupies that position. Choose another location.",
      );
      return;
    }
    reset(
      editing
        ? points.map((p, i) => (selected === i ? point : p))
        : [...points, point],
    );
  }

  return (
    <>
      <div className="algo-controls">
        <button
          className="button primary min-w-20"
          disabled={done}
          onClick={() => {
            setPlacing(false);
            setPlaying(!running);
          }}
        >
          {running ? "Pause" : "Run"}
        </button>
        <button
          className="button secondary"
          disabled={running || done}
          onClick={() => {
            setPlacing(false);
            setState(advance(points, state));
          }}
        >
          Step
        </button>
        <button className="button secondary" onClick={() => reset()}>
          Reset
        </button>
        <label>
          Groups (K)
          <select
            value={k}
            onChange={(e) => reset(points, Number(e.target.value))}
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n} disabled={n > points.length}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Speed
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          >
            {[0.5, 1, 2, 4].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="algo-grid">
        <section className="panel">
          <h2>Cluster map</h2>
          <div className={styles.plot}>
            <Plot
              label={`Cluster map of ${points.length} points and ${k} centers. ${phase}. Plus signs mark centers.`}
              onPlace={placing ? place : undefined}
              background={regions(centers).map((region, i) => (
                <polygon
                  key={i}
                  points={coordinates(region)}
                  fill={colors[i]}
                  fillOpacity=".12"
                  stroke={colors[i]}
                  strokeOpacity=".45"
                  strokeWidth=".22"
                />
              ))}
            >
              {groups.map((g, i) => (
                <line
                  key={i}
                  x1={points[i].x}
                  y1={points[i].y}
                  x2={centers[g].x}
                  y2={centers[g].y}
                  stroke={colors[g]}
                  strokeWidth=".25"
                  opacity=".45"
                />
              ))}
              {centers.map((_, i) => (
                <polyline
                  key={i}
                  fill="none"
                  stroke="white"
                  strokeWidth=".5"
                  strokeDasharray="1 1"
                  points={coordinates(history.map((step) => step[i]))}
                />
              ))}
              {points.map((p, i) => (
                <g key={i} transform={`translate(${p.x} ${p.y})`}>
                  {i === selected && (
                    <circle
                      r="3.7"
                      stroke="white"
                      strokeWidth=".5"
                      fill="none"
                    />
                  )}
                  <path
                    d={marks[groups[i] ?? 0]}
                    fill={colors[groups[i]] ?? "#d3d4dd"}
                    stroke="#121315"
                    strokeWidth=".35"
                  >
                    <title>{`Point ${i + 1} (${p.x}, ${p.y})`}</title>
                  </path>
                </g>
              ))}
              {centers.map((c, i) => (
                <g
                  key={i}
                  className={styles.center}
                  style={{ transform: `translate(${c.x}px,${c.y}px)` }}
                >
                  <circle
                    r="2.85"
                    fill="#151419"
                    stroke={colors[i]}
                    strokeWidth=".75"
                  />
                  <path
                    d="M-1.65 0h3.3M0 -1.65v3.3"
                    stroke="white"
                    strokeWidth=".72"
                  />
                  <title>{`Center ${i + 1}`}</title>
                </g>
              ))}
            </Plot>
          </div>
          <p className="algo-note mt-3">
            Plus signs mark centers. Dotted trails show where they moved.
            Shading shows the nearest center and thin lines show current
            assignments.
          </p>
        </section>
        <div className="grid min-w-0 gap-5">
          <section className="panel">
            <h2>Progress</h2>
            <dl className="algo-values">
              <div>
                <dt>Round</dt>
                <dd>{round}</dd>
              </div>
              <div>
                <dt>Inertia</dt>
                <dd>{score === null ? "—" : score.toFixed(1)}</dd>
              </div>
              <div>
                <dt>Phase</dt>
                <dd className="capitalize">{phase}</dd>
              </div>
            </dl>
            <p role="status" className="algo-note">
              {message[phase]}
            </p>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Group</th>
                  <th>Points</th>
                  <th>Center (X, Y)</th>
                </tr>
              </thead>
              <tbody>
                {centers.map((c, i) => (
                  <tr key={i}>
                    <th scope="row">
                      <svg
                        viewBox="-2 -2 4 4"
                        width="15"
                        height="15"
                        aria-hidden="true"
                      >
                        <path
                          transform="scale(1 -1)"
                          d={marks[i]}
                          fill={colors[i]}
                        />
                      </svg>
                      {i + 1}
                    </th>
                    <td>{groups.length ? counts[i] : "—"}</td>
                    <td>
                      {c.x.toFixed(1)}, {c.y.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {groups.length > 0 && counts.includes(0) && (
              <p className="algo-note">
                An empty group keeps its center until a point joins.
              </p>
            )}
          </section>
          <section className="panel">
            <h2>Training points ({points.length})</h2>
            <p className="algo-note mb-4">
              Enter X and Y from 0 to 100 or choose a spot on the map. Edits
              restart clustering.
            </p>
            <form
              className={"algo-controls " + styles.editor}
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                place({ x: Number(data.get("x")), y: Number(data.get("y")) });
              }}
            >
              <label>
                Point
                <select
                  value={selected}
                  onChange={(e) => {
                    setSelected(Number(e.target.value));
                    setError("");
                    setPlacing(false);
                  }}
                >
                  <option value={-1}>New point</option>
                  {points.map((p, i) => (
                    <option key={i} value={i}>
                      {i + 1} · ({p.x}, {p.y})
                      {groups.length ? ` · Group ${groups[i] + 1}` : ""}
                    </option>
                  ))}
                </select>
              </label>
              {(["x", "y"] as const).map((axis) => (
                <label key={axis}>
                  {axis.toUpperCase()}
                  <input
                    key={selected}
                    name={axis}
                    defaultValue={editing?.[axis] ?? 50}
                    type="number"
                    step=".1"
                    min="0"
                    max="100"
                    required
                  />
                </label>
              ))}
              <button className="button primary" disabled={full}>
                {editing ? "Save point" : "Add point"}
              </button>
              <button
                type="button"
                className="button secondary"
                disabled={full}
                aria-pressed={placing}
                onClick={() => {
                  setPlaying(false);
                  setPlacing(!placing);
                }}
              >
                {placing ? "Cancel" : "Use map"}
              </button>
              {editing ? (
                <button
                  type="button"
                  className="button secondary"
                  disabled={points.length <= k}
                  onClick={() => reset(points.filter((_, i) => i !== selected))}
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => reset(sample)}
                >
                  Restore sample
                </button>
              )}
            </form>
            {placing && (
              <p className="algo-note">
                Tap the map to {editing ? "move this point" : "place a point"}.
              </p>
            )}
            {error && <p role="alert">{error}</p>}
            {full && (
              <p className="algo-note">Remove a point to add another.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
