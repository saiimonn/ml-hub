"use client";

import Projects from "./projects";
import { useRef, useState } from "react";
import { predict, starter, train, validate, type Group } from "./model";

const field =
  "block w-full min-w-0 rounded-lg border border-neutral-500 bg-background px-3 py-2.5";
const muted = "text-[var(--muted)]";

export default function TextClassifier() {
  const [groups, setGroups] = useState(() =>
    starter.map((group, id) => ({ ...group, id })),
  );
  const [model, setModel] = useState<ReturnType<typeof train> | null>();
  const [message, setMessage] = useState(
    "Where is my package tracking number?",
  );
  const test = useRef<HTMLTextAreaElement>(null);
  const error = validate(groups);
  const result = model && predict(model, message);

  function edit(next: typeof groups) {
    setGroups(next);
    setModel(null);
  }

  function update(id: number, changes: Partial<Group>) {
    edit(groups.map((g) => (g.id === id ? { ...g, ...changes } : g)));
  }

  function fit() {
    setModel(train(groups));
    test.current?.focus();
  }

  return (
    <>
      <Projects
        draft={{
          groups: groups.map(({ name, examples }) => ({ name, examples })),
          message,
          trained: !!model,
        }}
        restore={data => {
          setGroups(data.groups.map((group, id) => ({ ...group, id })));
          setMessage(data.message);
          setModel(data.trained ? train(data.groups) : null);
        }}
      />
    <div className="two-up">
      <section className="panel">
        <h2>Training examples</h2>
        <p className={muted}>
          Use these examples or replace them. Give each class at least two
          different messages, one per line.
        </p>
        <button
          className="button primary mt-4 w-full disabled:opacity-50"
          disabled={!!error || !!model}
          aria-describedby="training-status"
          onClick={fit}
        >
          {model ? "Model trained" : "Train model"}
        </button>
        <p
          id="training-status"
          role="status"
          className="mt-2 text-sm text-[var(--muted)] [overflow-wrap:anywhere]"
        >
          {error ||
            (model
              ? `${model.count} examples across ${groups.length} classes. Edits require retraining.`
              : model === null
                ? "Examples changed. Train again to see new matches."
                : "Ready to train with the support examples.")}
        </p>
        {groups.map((group, i) => (
          <fieldset
            key={group.id}
            className="mt-5 border-t border-[var(--line)] pt-4"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor={`class-${group.id}`}>Class {i + 1}</label>
              {groups.length > 2 && (
                <button
                  className="button secondary"
                  aria-label={`Remove class ${i + 1} ${group.name}`}
                  onClick={() => {
                    if (
                      !group.examples.trim() ||
                      confirm("Remove this class and its examples?")
                    )
                      edit(groups.filter((g) => g.id !== group.id));
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            <input
              id={`class-${group.id}`}
              className={field}
              placeholder="Class name"
              maxLength={40}
              autoFocus={!group.name}
              value={group.name}
              onChange={(e) => update(group.id, { name: e.target.value })}
            />
            <label
              htmlFor={`examples-${group.id}`}
              className="mt-3 mb-1 block text-sm"
            >
              Messages <span className="sr-only">for class {i + 1}</span>
            </label>
            <textarea
              id={`examples-${group.id}`}
              rows={3}
              className={field}
              value={group.examples}
              placeholder="One example per line"
              onChange={(e) => update(group.id, { examples: e.target.value })}
            />
          </fieldset>
        ))}
        <button
          className="button secondary mt-4 w-full"
          onClick={() =>
            edit([
              ...groups,
              { id: groups[groups.length - 1].id + 1, name: "", examples: "" },
            ])
          }
        >
          + Add class
        </button>
      </section>
      <section className="panel lg:sticky lg:top-5">
        <h2>
          <label htmlFor="test-message">Test a message</label>
        </h2>
        <textarea
          id="test-message"
          ref={test}
          className={field}
          rows={3}
          placeholder="Type a new message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <div className="mt-5 space-y-3 [overflow-wrap:anywhere]">
          <p
            role={model ? "status" : undefined}
            className="text-xl font-medium"
          >
            {!model
              ? error ||
                (model === null
                  ? "Training data changed. Train again to update the match."
                  : "Train the model to compare messages.")
              : !message.trim()
                ? "Enter a message to test."
                : !result
                  ? "No words in common. Try another message."
                  : result.weak
                    ? "Weak match. Add more examples."
                    : result.close
                      ? "Two classes are too close to call."
                      : `Closest class · ${result.scores[0].name}`}
          </p>
          {model === null && !error && (
            <button className="button primary w-full" onClick={fit}>
              Train again
            </button>
          )}
          {result && (
            <>
              <p className={muted}>
                Shared words · {result.matches.slice(0, 10).join(", ")}
                {result.matches.length > 10 ? "…" : ""}
              </p>
              <ul className="space-y-3">
                {result.scores.map(({ name, value }) => (
                  <li key={name}>
                    <div className="mb-1 flex justify-between gap-3">
                      <span>{name}</span>
                      <strong>{value.toFixed(2)}</strong>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--line)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${value * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className={muted}>
            Scores measure word similarity from 0 to 1. Higher scores mean a
            closer match. Unfamiliar words are ignored.
          </p>
          <details className={muted}>
            <summary className="cursor-pointer py-3">How scoring works</summary>
            <p>
              The model gives rare words more weight (TF-IDF) and compares each
              message with the average example in each class using cosine
              similarity. Scores are independent, so they needn’t add up to 1.
            </p>
            <p className="mt-2">
              A score below 0.20 or fewer than 20% of unique words recognized
              means a weak match. The top two scores are close if they differ by
              less than 0.05.
            </p>
          </details>
        </div>
      </section>
    </div>
    </>
  );
}
