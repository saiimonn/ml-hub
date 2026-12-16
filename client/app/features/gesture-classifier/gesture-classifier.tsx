"use client";

import { useState } from "react";
import Camera from "./camera";
import { type Gesture, minimum, predict, train } from "./model";
import "../classifier/classifier.css";

function gesture(id: number): Gesture {
  return { id, name: `Gesture ${id}`, samples: [] };
}

export default function GestureClassifier() {
  const [groups, setGroups] = useState([gesture(1), gesture(2)]);
  const [sample, setSample] = useState<number[] | null>(null);
  const [centers, setCenters] = useState<number[][] | null>(null);
  function edit(next: Gesture[]) {
    setCenters(null);
    setGroups(next);
  }
  function update(group: Gesture, changes: Partial<Gesture>) {
    edit(
      groups.map((item) =>
        item.id === group.id ? { ...item, ...changes } : item,
      ),
    );
  }
  const names = groups.map((g) => g.name.trim().toLowerCase());
  const invalid = names.includes("") || new Set(names).size !== groups.length;
  const missing = groups.some((g) => g.samples.length < minimum);
  const result = centers && sample ? predict(centers, sample) : null;
  return (
    <div className="classifier grid items-start gap-8 lg:grid-cols-2">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2>Training examples</h2>
          <button
            onClick={() =>
              edit([...groups, gesture(groups[groups.length - 1].id + 1)])
            }
          >
            + Add gesture
          </button>
        </div>
        <p>
          Start the camera. Name each pose and capture at least {minimum}{" "}
          examples. Vary the angle slightly and use the same hand throughout.
        </p>
        {groups.map((group) => (
          <article key={group.id} className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                aria-label={`Gesture ${group.id} name`}
                value={group.name}
                maxLength={40}
                onChange={(event) =>
                  update(group, { name: event.target.value })
                }
              />
              <span className="tabular-nums text-sm">
                {group.samples.length} samples
              </span>
            </div>
            <div className="flex gap-2">
              <button
                disabled={!sample || group.samples.length >= 100}
                onClick={() =>
                  sample &&
                  update(group, { samples: [...group.samples, sample] })
                }
              >
                {group.samples.length === 100
                  ? "Limit reached"
                  : "Capture pose"}
              </button>
              <button
                disabled={!group.samples.length}
                onClick={() =>
                  update(group, { samples: group.samples.slice(0, -1) })
                }
              >
                Undo last
              </button>
              {groups.length > 2 && (
                <button
                  onClick={() => {
                    if (
                      !group.samples.length ||
                      confirm("Remove this gesture and its samples?")
                    )
                      edit(groups.filter((g) => g.id !== group.id));
                  }}
                >
                  Remove
                </button>
              )}
            </div>
          </article>
        ))}
        <button
          className="primary w-full"
          disabled={invalid || missing || !!centers}
          onClick={() => setCenters(train(groups))}
        >
          {centers ? "Model trained" : "Train model"}
        </button>
        <p>
          {invalid
            ? "Give each gesture a unique name."
            : "Only hand landmarks are collected. Leaving this page clears your samples."}
        </p>
      </section>
      <section className="space-y-4 lg:sticky lg:top-5">
        <Camera update={setSample} />
        {centers && (
          <>
            <h2 className="break-words">
              {!result
                ? "Waiting for a hand"
                : result.match === null
                  ? "No clear match"
                  : groups[result.match].name}
            </h2>
            {groups.map((g, i) => (
              <div key={g.id}>
                <div className="flex justify-between gap-4">
                  <span className="break-all">{g.name}</span>
                  <strong className="tabular-nums">
                    {result ? Math.round(result.scores[i] * 100) + "%" : "—"}
                  </strong>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: (result?.scores[i] ?? 0) * 100 + "%" }}
                  />
                </div>
              </div>
            ))}
            <p>
              Scores compare your trained poses. Editing samples or labels
              clears the model for retraining.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
