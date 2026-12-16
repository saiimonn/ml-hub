"use client";

import { useState, useEffect } from "react";
import {
  initialize,
  metrics,
  samples,
  step,
  type Dataset,
  type Point,
} from "./model";
import { Boundary, Connections } from "./visuals";
import styles from "./playground.module.css";

function initial(depth = 2, width = 6) {
  return { epoch: 0, network: initialize(depth, width) };
}

export default function Playground() {
  const [dataset, setDataset] = useState<Dataset>("Rings");
  const [points, setPoints] = useState(() => samples("Rings"));
  const [selected, setSelected] = useState(-1);
  const [label, setLabel] = useState<0 | 1>(0);
  const [depth, setDepth] = useState(2);
  const [width, setWidth] = useState(6);
  const [rate, setRate] = useState(0.3);
  const [running, setRunning] = useState(false);
  const [{ network, epoch }, setRun] = useState(() => initial());
  const { accuracy, loss } = metrics(network, points);
  const circles = points.filter((p) => p.label === 0).length;
  const counts = [circles, points.length - circles];
  const editing = points[selected];
  const lastOfClass = editing && counts[editing.label] === 1;
  const full = points.length >= 160 && !editing;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRun(({ network, epoch }) => {
        let next = network;
        for (let i = 0; i < 4; i++) next = step(next, points, rate);
        return { network: next, epoch: epoch + 4 };
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, points, rate]);

  function reset(layers = depth, neurons = width) {
    setRunning(false);
    setRun(initial(layers, neurons));
  }
  function changeData(next: Point[]) {
    setPoints(next);
    setSelected(-1);
    reset();
  }
  function place(x: number, y: number) {
    if (full) return;
    const bound = (n: number) => Math.max(-0.95, Math.min(0.95, +n.toFixed(2)));
    const point = { x: bound(x), y: bound(y), label };
    changeData(
      editing
        ? points.map((p, i) => (i === selected ? point : p))
        : [...points, point],
    );
  }

  return (
    <div className={styles.lab}>
      <div className={styles.actions}>
        <button className="button primary" onClick={() => setRunning(!running)}>
          {running ? "Pause" : epoch ? "Resume" : "Start training"}
        </button>
        <button
          className="button secondary"
          disabled={running}
          onClick={() =>
            setRun({ network: step(network, points, rate), epoch: epoch + 1 })
          }
        >
          Step
        </button>
        <button className="button secondary" onClick={() => reset()}>
          Reset
        </button>
        <label>
          Dataset
          <select
            value={dataset}
            onChange={(e) => {
              const next = e.target.value as Dataset;
              setDataset(next);
              changeData(samples(next));
            }}
          >
            <option>Rings</option>
            <option>XOR</option>
            <option>Clusters</option>
          </select>
        </label>
      </div>
      <div className={styles.columns}>
        <section className="panel">
          <h2>Decision boundary</h2>
          <dl className={styles.metrics}>
            <div>
              <dt>Epoch</dt>
              <dd>{epoch}</dd>
            </div>
            <div>
              <dt>Loss</dt>
              <dd>{loss.toFixed(3)}</dd>
            </div>
            <div>
              <dt>Accuracy</dt>
              <dd>{(accuracy * 100).toFixed(1)}%</dd>
            </div>
          </dl>
          <Boundary
            network={network}
            points={points}
            selected={selected}
            place={place}
          />
          <p className={styles.legend}>
            <span>●</span> Circles ({counts[0]}) <span>◆</span> Diamonds (
            {counts[1]})
          </p>
          <p>
            Colors show predictions. The white line marks where the model
            switches class. Accuracy measures the training points only.
          </p>
        </section>
        <div className={styles.side}>
          <section className="panel">
            <h2>Network</h2>
            <div className={styles.settings}>
              <label>
                Hidden layers
                <select
                  value={depth}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setDepth(n);
                    reset(n, width);
                  }}
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Neurons per layer
                <select
                  value={width}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setWidth(n);
                    reset(depth, n);
                  }}
                >
                  {[2, 4, 6, 8].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Learning rate
                <select
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                >
                  {[0.01, 0.03, 0.1, 0.3, 0.5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
            <Connections network={network} />
            <p>
              Gold connections have positive weights and violet ones have
              negative weights. Thicker lines mean stronger weights.
            </p>
            <p>
              Step trains for one epoch. Change the learning rate at any time.
              Editing the network shape or points resets training.
            </p>
          </section>
          <section className="panel">
            <h2>Training points</h2>
            <p>
              Choose a class, then tap the plot or enter coordinates. Select a
              point to move, relabel or remove it.
            </p>
            <form
              className={styles.editor}
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                place(Number(form.get("x")), Number(form.get("y")));
              }}
            >
              <label>
                Point
                <select
                  value={selected}
                  onChange={(e) => {
                    const i = Number(e.target.value);
                    setSelected(i);
                    setLabel(points[i]?.label ?? 0);
                  }}
                >
                  <option value={-1}>New point</option>
                  {points.map((p, i) => (
                    <option key={i} value={i}>
                      {i + 1} · {p.label ? "Diamond" : "Circle"} ({p.x}, {p.y})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Class
                <select
                  value={label}
                  disabled={lastOfClass}
                  onChange={(e) => setLabel(Number(e.target.value) as 0 | 1)}
                >
                  <option value={0}>Circle</option>
                  <option value={1}>Diamond</option>
                </select>
              </label>
              {(["x", "y"] as const).map((axis) => (
                <label key={axis}>
                  {axis.toUpperCase()}
                  <input
                    key={selected}
                    name={axis}
                    required
                    type="number"
                    step=".01"
                    min="-.95"
                    max=".95"
                    defaultValue={editing?.[axis] ?? 0}
                  />
                </label>
              ))}
              <button className="button primary" disabled={full}>
                {editing ? "Save point" : "Add point"}
              </button>
              {editing ? (
                <button
                  type="button"
                  className="button secondary"
                  disabled={lastOfClass}
                  onClick={() =>
                    changeData(points.filter((_, i) => selected !== i))
                  }
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => changeData(samples(dataset))}
                >
                  Restore set
                </button>
              )}
            </form>
            <p role="status">
              {points.length} points.{" "}
              {lastOfClass
                ? "Keep at least one point per class."
                : full
                  ? "Remove a point to add another."
                  : "X and Y range from −0.95 to 0.95."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
