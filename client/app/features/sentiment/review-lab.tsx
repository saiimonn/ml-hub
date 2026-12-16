"use client";

import { useState } from "react";
import { analyze, reviewLimit, type Prediction } from "./model";
import styles from "./sentiment.module.css";

const examples = [
  "Beautiful visuals, but the story was not good.",
  "The acting was not very bad.",
  "I loved the movie. The ending was not great.",
  "Beautiful but not boring.",
];

const percent = (v: number) => (v * 100).toFixed(1) + "%";
const color = (weight: number) =>
  weight > 0 ? "var(--positive)" : "var(--accent)";

function Scores({ result }: { result: Prediction }) {
  const { positive, verdict } = result;
  return (
    <>
      <div className={styles.verdict}>
        <strong style={{ color: verdict === "Mixed" ? undefined : color(positive - 0.5) }}>
          {verdict}
        </strong>
        {verdict !== "Mixed" && <span>{percent(Math.max(positive, 1 - positive))}</span>}
      </div>
      <div className={styles.bar} aria-hidden="true">
        <span style={{ width: percent(1 - positive) }} />
      </div>
      <div className={styles.row}>
        <span>Negative {percent(1 - positive)}</span>
        <span>Positive {percent(positive)}</span>
      </div>
    </>
  );
}

function Explanation({ result }: { result: Prediction }) {
  const [top] = result.contributions;
  return (
    <p className={styles.reason}>
      {result.verdict === "Mixed" ? (
        "The positive and negative clues balance each other."
      ) : (
        <>
          “<span style={{ color: color(top.weight) }}>{top.text}</span>” has
          the strongest {top.weight > 0 ? "positive" : "negative"} effect.
          {" "}The percentage reflects this model’s guess.
        </>
      )}
    </p>
  );
}

function Evidence({ result, baseline }: { result: Prediction; baseline: Prediction }) {
  const top = result.contributions[0];
  const difference = (result.positive - baseline.positive) * 100;
  return (
    <section className={styles.evidence}>
      <h2>What shaped the prediction?</h2>
      <div className={styles.columns}>
        <div>
          <p>Each clue counts once. A larger weight pushes the score further in that direction.</p>
          <div className={styles.chart}>
            <div className={styles.row}>
              <span>Clue</span>
              <span className="flex justify-between">
                <span>Negative</span>
                <span>Positive</span>
              </span>
              <span>Weight</span>
            </div>
            {result.contributions.map(({ text, weight }) => (
              <div key={text} style={{ color: color(weight) }}>
                <span className="text-foreground">{text}</span>
                <span className={styles.track} aria-hidden="true">
                  <span style={{
                    width: percent(Math.abs(weight) / Math.max(2, Math.abs(top.weight)) / 2),
                    [weight < 0 ? "right" : "left"]: "50%",
                  }} />
                </span>
                <span>{weight > 0 ? "+" : "−"}{Math.abs(weight).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
        <details className={styles.baseline}>
          <summary>Compare with single words</summary>
          <Scores result={baseline} />
          <p>
            {Math.abs(difference) < 0.05
              ? "Both models give the same positive score."
              : `With phrases, the positive score is ${Math.abs(difference).toFixed(1)} percentage points ${difference > 0 ? "higher" : "lower"}.`}
            {" "}Both models use logistic regression. Only the main model learns from word pairs.
          </p>
        </details>
      </div>
    </section>
  );
}

export default function ReviewLab() {
  const [index, setIndex] = useState(0);
  const [negated, setNegated] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const example = examples[index];
  const text = editing ? draft : negated ? example : example.replace("not ", "");
  const result = analyze(text);
  const baseline = analyze(text, false);
  const top = result?.contributions[0];
  const start = top ? text.toLowerCase().indexOf(top.text) : -1;

  return (
    <div className={styles.lab}>
      <div className="two-up">
        <section className="panel">
          <div className={styles.row}>
            <h2 className="panel-heading" id="review-label">
              {editing ? "Your review" : "Example review"}
            </h2>
            {editing ? (
              <span>{draft.length} / {reviewLimit}</span>
            ) : (
              <button
                className="min-h-11 underline underline-offset-4"
                onClick={() => {
                  setIndex((index + 1) % examples.length);
                  setNegated(true);
                }}
              >
                Next example
              </button>
            )}
          </div>
          {editing ? (
            <textarea
              autoFocus
              className={styles.input}
              aria-labelledby="review-label"
              placeholder="Try “The story was good.”"
              maxLength={reviewLimit}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          ) : (
            <p className={styles.input}>
              {top && start >= 0 ? (
                <>
                  {text.slice(0, start)}
                  <span style={{ color: color(top.weight) }}>
                    {text.slice(start, start + top.text.length)}
                  </span>
                  {text.slice(start + top.text.length)}
                </>
              ) : text}
            </p>
          )}
          <div className={styles.actions}>
            {editing ? (
              <span className="text-sm text-[var(--muted)]">Updates as you type</span>
            ) : (
              <button className="button secondary" onClick={() => setNegated(!negated)}>
                {negated ? "Remove “not”" : "Add “not”"}
              </button>
            )}
            <button className="button primary" onClick={() => setEditing(!editing)}>
              {editing ? "View example" : draft ? "Return to draft" : "Write a review"}
            </button>
          </div>
        </section>
        <section className="panel">
          <div className={styles.row}>
            <h2 className="panel-heading">Prediction</h2>
            <span>Words + phrases</span>
          </div>
          <div role="status" aria-atomic="true">
            {result ? (
              <>
                <Scores result={result} />
                <Explanation result={result} />
              </>
            ) : (
              <p className={styles.reason}>
                {text.trim()
                  ? "No familiar words or phrases. Try “beautiful”, “boring” or “not good”."
                  : "Type a short English review to see a prediction."}
              </p>
            )}
          </div>
        </section>
      </div>
      {result && baseline && <Evidence result={result} baseline={baseline} />}
    </div>
  );
}
