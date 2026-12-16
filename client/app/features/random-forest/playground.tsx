"use client";
import { useState, useMemo, useRef } from "react";
import { dataset, sample, predict } from "../decision-tree/model";
import { parseCsv } from "../shared/csv";
import { trainForest, vote } from "./model";

const example = { ...dataset(sample), name: "Picnic plans · Synthetic data" };
type Data = typeof example;

export default function Playground() {
  const [data, setData] = useState(example);
  const [target, setTarget] = useState(example.columns.length - 1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const file = useRef<HTMLInputElement>(null);
  const { columns, rows } = data;
  const features = useMemo(
    () => columns.filter((c) => c.index !== target && !c.reason),
    [columns, target],
  );
  const skipped = columns.filter((c) => c.index !== target && c.reason);
  const classes = columns[target].values.length;
  const problem =
    classes < 2 || classes > 12
      ? "Choose a target with 2 to 12 classes."
      : !features.length
        ? "Choose a table with a usable input column."
        : "";
  function load(next: Data) {
    setData(next);
    setTarget(next.columns.length - 1);
    setVersion((v) => v + 1);
    setError("");
  }
  async function upload(csv: File) {
    setBusy(true);
    try {
      if (csv.size > 256 * 1024) throw new Error("Choose a CSV up to 256 KB.");
      load({ ...dataset(parseCsv(await csv.text())), name: csv.name });
    } catch (e) {
      setError(
        (e instanceof Error ? e.message : "Couldn’t read that file.") +
          " The current table is unchanged.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <details className="mb-4">
        <summary className="cursor-pointer py-3">
          {data.name} · {rows.length} rows · Change data
        </summary>
        <div className="algo-controls">
          <input
            type="file"
            hidden
            ref={file}
            accept=".csv,text/csv"
            onChange={(e) => {
              const csv = e.target.files?.[0];
              e.target.value = "";
              if (csv) void upload(csv);
            }}
          />
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => file.current?.click()}
          >
            {busy ? "Reading…" : "Upload CSV"}
          </button>
          {data !== example && (
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => load(example)}
            >
              Use example
            </button>
          )}
          <label>
            Target
            <select value={target} onChange={(e) => setTarget(+e.target.value)}>
              {columns.map((c) => (
                <option key={c.index} value={c.index}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="algo-note">
          Choose a CSV up to 256 KB with unique headers, 4–500 complete rows,
          2–12 columns and up to 100 characters per field. Constant columns and
          text inputs with over 20 values are skipped. Data stays in memory
          until you leave or reload.
        </p>
        {skipped.length > 0 && (
          <p className="algo-note">
            Skipped {skipped.map((c) => c.name).join(", ")}.
          </p>
        )}
      </details>
      {error && (
        <p role="alert" className="mb-3 text-[var(--accent)]">
          {error}
        </p>
      )}
      {problem ? (
        <p role="alert">Open Change data. {problem}</p>
      ) : (
        <Forest
          key={version + "-" + target}
          data={data}
          target={target}
          features={features}
        />
      )}
    </>
  );
}

function Forest({
  data: { columns, rows },
  target,
  features,
}: {
  data: Data;
  target: number;
  features: Data["columns"];
}) {
  const [count, setCount] = useState(9);
  const [depth, setDepth] = useState(3);
  const [seed, setSeed] = useState(1);
  const [selected, setSelected] = useState(0);
  const [input, setInput] = useState(() =>
    rows[0].map((v, i) => (columns[i].numeric ? String(+v) : v)),
  );
  const forest = useMemo(
    () => trainForest(rows, target, features, count, depth, seed),
    [rows, target, features, count, depth, seed],
  );
  const valid = features.every(
    (c) =>
      !c.numeric || (input[c.index].trim() && Number.isFinite(+input[c.index])),
  );
  const result = valid ? vote(forest.trees, input) : null;
  const current = result?.paths[selected];
  const update = (index: number, value: string) =>
    setInput(input.map((v, i) => (i === index ? value : v)));
  return (
    <>
      <div className="algo-controls">
        <label>
          Trees
          <select
            value={count}
            onChange={(e) => {
              setCount(+e.target.value);
              setSelected(0);
            }}
          >
            {[5, 9, 15, 25].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Max depth
          <select value={depth} onChange={(e) => setDepth(+e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button className="button primary" onClick={() => setSeed(seed + 1)}>
          Resample trees
        </button>
        <p className="algo-note self-center">Seed {seed}</p>
      </div>
      <div className="algo-grid">
        <section className="panel">
          <h2>Predict {columns[target].name}</h2>
          <div className="algo-controls">
            {features.map((c) => (
              <label key={c.index} className="flex-1 basis-28">
                {c.name}
                {c.numeric ? (
                  <input
                    type="number"
                    step="any"
                    value={input[c.index]}
                    onChange={(e) => update(c.index, e.target.value)}
                  />
                ) : (
                  <select
                    value={input[c.index]}
                    onChange={(e) => update(c.index, e.target.value)}
                  >
                    {c.values.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                )}
              </label>
            ))}
          </div>
          {!result ? (
            <p role="alert">Fill in each numeric input to see the votes.</p>
          ) : (
            <>
              <dl className="algo-values">
                <div>
                  <dt>Forest vote</dt>
                  <dd role="status">
                    {result.label} · {result.total}/{count}
                  </dd>
                </div>
                <div>
                  <dt>Single tree</dt>
                  <dd>{predict(forest.single, input).leaf.label}</dd>
                </div>
              </dl>
              {result.tied && (
                <p className="algo-note">
                  Tie resolved by the earliest tree voting for a tied class.
                </p>
              )}
              <div className="my-4 space-y-3">
                {result.ranking.map(([label, total]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between gap-2 text-sm">
                      <span>{label}</span>
                      <span className="shrink-0">
                        {total} {total === 1 ? "vote" : "votes"}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-background">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: (100 * total) / count + "%",
                          backgroundColor:
                            label === result.label
                              ? "var(--accent)"
                              : "#ceb7ff",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="algo-note mb-3">Select a tree to trace its vote.</p>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(6.25rem,100%),1fr))] gap-2">
                {result.paths.map(({ leaf }, i) => (
                  <button
                    key={i}
                    aria-pressed={selected === i}
                    className="rounded-lg border border-neutral-600 bg-background p-2 text-sm aria-pressed:border-[var(--accent)] aria-pressed:bg-[#352b20]"
                    onClick={() => setSelected(i)}
                  >
                    <span className="block text-[var(--muted)]">
                      Tree {i + 1}
                    </span>
                    <span
                      className={
                        leaf.label === result.label
                          ? "text-[var(--accent)]"
                          : "text-[#ceb7ff]"
                      }
                    >
                      {leaf.label}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
        <div className="min-w-0 space-y-5">
          {current && (
            <section className="panel" aria-label="Decision path">
              <h2>
                Tree {selected + 1} · {current.leaf.label}
              </h2>
              <p className="algo-note mb-4">
                {forest.single.size} draws from {forest.distinct[selected]}{" "}
                distinct rows. Each split considers {forest.width} of{" "}
                {features.length} inputs.
              </p>
              {!current.path.length && (
                <p className="algo-note">
                  This sample needed no split or had no useful rule among the
                  drawn inputs.
                </p>
              )}
              <ol>
                {current.path.map(({ rule, yes, size, other }, i) => (
                  <li
                    className="relative ml-2 border-l-2 border-[var(--accent)] pb-4 pl-4"
                    key={i}
                  >
                    <span className="absolute top-1.5 -left-[7px] size-3 rounded-full bg-[var(--accent)]" />
                    <p>
                      {columns[rule.column].name}{" "}
                      {typeof rule.value === "number" ? "≤" : "="} {rule.value}?
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                      <strong className="rounded bg-[var(--accent)] px-2 py-1 text-background">
                        {yes ? "Yes" : "No"} · {size}
                      </strong>
                      <span className="text-[var(--muted)]">
                        {yes ? "No" : "Yes"} · {other}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-[var(--accent)]">
                {current.leaf.votes} of {current.leaf.size} draws here were{" "}
                {current.leaf.label}.
              </p>
            </section>
          )}
          <section className="panel">
            <h2>Test results</h2>
            {forest.tested ? (
              <>
                <dl className="algo-values">
                  <div>
                    <dt>Forest correct</dt>
                    <dd>
                      {forest.correct}/{forest.tested}
                    </dd>
                  </div>
                  <div>
                    <dt>Single tree correct</dt>
                    <dd>
                      {forest.singleCorrect}/{forest.tested}
                    </dd>
                  </div>
                </dl>
                <p className="algo-note">
                  Both models held out every fifth row per class. The single
                  tree used all training rows and inputs at the same depth.
                </p>
              </>
            ) : (
              <p className="algo-note">
                No test score. Each class needs five rows to hold out examples.
              </p>
            )}
            <details className="mt-3">
              <summary className="cursor-pointer py-3">
                Feature importance
              </summary>
              <p className="algo-note">
                Share of the total reduction in class mixing across the forest.
                Inputs with many possible splits can appear more important.
              </p>
              {forest.importance.map(({ index, share }) => (
                <div key={index} className="mt-2 flex justify-between gap-3">
                  <span>{columns[index].name}</span>
                  <span className="text-[var(--accent)]">
                    {(share * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </details>
          </section>
        </div>
      </div>
    </>
  );
}
