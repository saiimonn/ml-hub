"use client";

import { useRef, useState } from "react";
import { parseCsv } from "../shared/csv";
import { dataset, predict, sample, train } from "./model";

const demo = dataset(sample);
const field =
  "mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-neutral-500 bg-background px-3";
const muted = "text-[var(--muted)]";

export default function Playground() {
  const [data, setData] = useState(demo);
  const [name, setName] = useState("Picnic plans · Synthetic data");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  async function upload(csv: File) {
    setLoading(true);
    try {
      if (csv.size > 256 * 1024) throw new Error("Choose a CSV up to 256 KB.");
      const next = dataset(parseCsv(await csv.text()));
      setData(next);
      setVersion((v) => v + 1);
      setName(csv.name);
      setError("");
    } catch (e) {
      setError(
        (e instanceof Error ? e.message : "Couldn’t read this file.") +
          " The current table is unchanged.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <section aria-label="Dataset" className="mb-5 space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-auto min-w-0">
            <h2 className="text-xl font-medium [overflow-wrap:anywhere]">
              {name}
            </h2>
            <p className={muted}>
              {data.rows.length} rows · {data.columns.length} columns
            </p>
          </div>
          <input
            ref={file}
            hidden
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const csv = e.target.files?.[0];
              e.target.value = "";
              if (csv) void upload(csv);
            }}
          />
          <button
            className="button secondary"
            disabled={loading}
            onClick={() => file.current?.click()}
          >
            {loading ? "Reading…" : "Upload CSV"}
          </button>
          {data !== demo && (
            <button
              className="button secondary"
              disabled={loading}
              onClick={() => {
                setData(demo);
                setVersion((v) => v + 1);
                setName("Picnic plans · Synthetic data");
                setError("");
              }}
            >
              Use example
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="text-[var(--accent)]">
            {error}
          </p>
        )}
        <details>
          <summary className="cursor-pointer py-3">
            Preview rows and CSV requirements
          </summary>
          <p className={muted}>
            Use a comma-separated file up to 256 KB with unique headers, 2–12
            columns and 4–500 complete rows. Each field can have up to 100
            characters. Choose a target with 2–12 classes. Text inputs can have
            up to 20 different values.
          </p>
          <div className="mt-3 max-h-64 overflow-auto">
            <table className="w-full text-left text-sm">
              <caption className="text-left">
                First {Math.min(data.rows.length, 5)} rows
              </caption>
              <thead>
                <tr>
                  {data.columns.map((c) => (
                    <th key={c.index} className="p-2 whitespace-nowrap">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.slice(0, 5).map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className="border-t border-[var(--line)] p-2 whitespace-nowrap"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <Experiment key={version} data={data} />
    </>
  );
}

type Data = ReturnType<typeof dataset>;
function Experiment({ data: { columns, rows } }: { data: Data }) {
  const [target, setTarget] = useState(columns.length - 1);
  const [ignored, setIgnored] = useState<number[]>([]);
  const [depth, setDepth] = useState(3);
  const [model, setModel] = useState<ReturnType<typeof train>>();
  // Numeric CSV formats such as +12 and 3. are invalid HTML number values.
  const firstRow = () =>
    rows[0].map((value, i) => (columns[i].numeric ? String(+value) : value));
  const [input, setInput] = useState(firstRow);
  const result = useRef<HTMLElement>(null);
  const features = columns.filter((c) => c.index !== target);
  const selected = features.filter(
    (c) => !c.reason && !ignored.includes(c.index),
  );
  const labels = columns[target].values.length;
  const issue =
    labels < 2 || labels > 12
      ? "Choose a target with 2 to 12 classes."
      : !selected.length
        ? "Select at least one usable input."
        : "";
  const invalid = selected.some(
    (c) =>
      c.numeric &&
      (!input[c.index].trim() || !Number.isFinite(+input[c.index])),
  );
  const prediction = model && !invalid ? predict(model.tree, input) : null;

  return (
    <div className="two-up [overflow-wrap:anywhere]">
      <section className="panel">
        <h2>Train the tree</h2>
        <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-3">
          <label>
            Target
            <select
              className={field}
              value={target}
              onChange={(e) => {
                setTarget(+e.target.value);
                setIgnored([]);
                setModel(undefined);
                setInput(firstRow());
              }}
            >
              {columns.map((c) => (
                <option value={c.index} key={c.index}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Max depth
            <select
              className={field}
              value={depth}
              onChange={(e) => {
                setDepth(+e.target.value);
                setModel(undefined);
              }}
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="my-4">
          <legend className="mb-1 font-medium">Input columns</legend>
          {features.map((c) => (
            <label
              key={c.index}
              className="flex min-h-11 items-center gap-3 border-t border-[var(--line)] py-2"
            >
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-[var(--accent)]"
                checked={!c.reason && !ignored.includes(c.index)}
                disabled={!!c.reason}
                onChange={(e) => {
                  setIgnored(
                    e.target.checked
                      ? ignored.filter((i) => i !== c.index)
                      : [...ignored, c.index],
                  );
                  setModel(undefined);
                }}
              />
              {c.name}
              <span className="ml-auto text-right text-sm text-[var(--muted)]">
                {c.reason || (c.numeric ? "Number" : "Category")}
              </span>
            </label>
          ))}
        </fieldset>
        <button
          className="button primary w-full disabled:opacity-50"
          disabled={!!issue}
          onClick={() => {
            setModel(train(rows, target, selected, depth));
            result.current?.focus();
          }}
        >
          Train tree
        </button>
        <div role="status" className="mt-3 text-sm text-[var(--muted)]">
          {issue ||
            (model ? (
              <>
                <p>Trained on {model.tree.size} rows.</p>
                <p>
                  {model.tested
                    ? `${model.correct} of ${model.tested} held-out rows correct. Every fifth row per class was reserved for testing.`
                    : "No test score. A separate test set needs at least five rows per class."}
                </p>
              </>
            ) : (
              "Changing columns or depth clears the tree."
            ))}
        </div>
      </section>
      <section
        ref={result}
        tabIndex={-1}
        className="panel"
        aria-label="Prediction"
      >
        <h2>Try a row</h2>
        <p className={muted}>
          {model
            ? "Change any input to recalculate the path."
            : "Train the tree to predict a class and inspect each split."}
        </p>
        <div className="my-4 grid gap-3 sm:grid-cols-2">
          {selected.map((c) => (
            <label key={c.index} className="min-w-0">
              {c.name}
              {c.numeric ? (
                <input
                  type="number"
                  step="any"
                  className={field}
                  value={input[c.index]}
                  onChange={(e) =>
                    setInput(
                      input.map((v, i) => (i === c.index ? e.target.value : v)),
                    )
                  }
                />
              ) : (
                <select
                  className={field}
                  value={input[c.index]}
                  onChange={(e) =>
                    setInput(
                      input.map((v, i) => (i === c.index ? e.target.value : v)),
                    )
                  }
                >
                  {c.values.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              )}
            </label>
          ))}
        </div>
        {invalid && (
          <p role="alert">Fill in each numeric input to see a prediction.</p>
        )}
        {prediction && (
          <div className="border-t border-[var(--line)] pt-4">
            <p className={muted}>Predicted {columns[target].name}</p>
            <p
              role="status"
              className="text-3xl font-medium text-[var(--accent)]"
            >
              {prediction.leaf.label}
            </p>
            <h3 className="mt-5 mb-3 font-medium">Decision path</h3>
            {!prediction.path.length && (
              <p className={muted}>
                No split reduced class mixing. The tree uses the whole training
                set.
              </p>
            )}
            <ol>
              {prediction.path.map(({ rule, yes, size, other }, i) => (
                <li
                  key={i}
                  className="relative ml-2 border-l-2 border-[var(--accent)] pb-4 pl-5"
                >
                  <span
                    aria-hidden
                    className="absolute top-1.5 -left-[7px] size-3 rounded-full bg-[var(--accent)]"
                  />
                  <p>
                    {columns[rule.column].name}{" "}
                    {typeof rule.value === "number" ? "≤" : "="} {rule.value}?
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-sm">
                    <strong className="rounded bg-[var(--accent)] px-2 py-1 text-background">
                      {yes ? "Yes" : "No"} · {size} rows
                    </strong>
                    <span className={muted}>
                      {yes ? "No" : "Yes"} · {other} rows
                    </span>
                  </div>
                </li>
              ))}
            </ol>
            <p>
              {prediction.leaf.votes} of {prediction.leaf.size} training rows
              here have the label “{prediction.leaf.label}”.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
