"use client";

import { useEffect, useRef, useState } from "react";
import { predict, starter, train, validate, type Clip } from "./model";
import { decode, example, play, record } from "./sound";

const muted = "text-[var(--muted)]";
const row = "flex flex-wrap items-center gap-2";
const secondary = "button secondary grow";
const presets = [195, 870];

type Job = { target: number; message: string; error?: boolean };
const test = -1;

export default function AudioClassifier() {
  const [groups, setGroups] = useState(starter);
  const [model, setModel] = useState<ReturnType<typeof train> | null>();
  const [sound, setSound] = useState(() => example(presets[0]));
  const [job, setJob] = useState<Job>();
  const controller = useRef<AbortController | null>(null);
  const testHeading = useRef<HTMLHeadingElement>(null);
  const busy = !!job && !job.error;
  const issue = validate(groups);
  const result = model && predict(model, sound.spectrum);

  useEffect(() => {
    function cancel() {
      controller.current?.abort();
      setJob(undefined);
    }
    window.addEventListener("pagehide", cancel);
    return () => {
      window.removeEventListener("pagehide", cancel);
      controller.current?.abort();
    };
  }, []);

  function edit(index: number, changes: { name?: string; clips?: Clip[] }) {
    setGroups(groups.map((g, i) => i === index ? { ...g, ...changes } : g));
    setModel(null);
    setJob(undefined);
  }

  async function run(target: number, source: File | "mic" | "play") {
    const request = new AbortController();
    controller.current = request;
    const { signal } = request;
    try {
      if (source === "play") {
        setJob({ target, message: "Playing…" });
        await play(sound, signal);
      } else {
        let file: Blob;
        if (source === "mic") {
          setJob({ target, message: "Waiting for microphone…" });
          file = await record(signal, () => setJob({ target, message: "Recording for 2 seconds…" }));
        } else {
          file = source;
        }
        signal.throwIfAborted();
        setJob({ target, message: "Reading audio…" });
        const clip = await decode(file, source === "mic" ? "Recording" : source.name);
        signal.throwIfAborted();
        if (target === test) setSound(clip);
        else edit(target, { clips: [...groups[target].clips, { name: clip.name, spectrum: clip.spectrum }] });
      }
      if (!signal.aborted) setJob(undefined);
    } catch (error) {
      if (!signal.aborted) {
        setJob({ target, error: true, message: error instanceof Error ? error.message : "Couldn’t use this audio." });
      }
    }
  }

  function inputs(target: number, label: string) {
    const full = target !== test && groups[target].clips.length >= 8;
    return (
      <div className="mt-3">
        <div className={row}>
          <button
            className={secondary}
            aria-label={"Upload clip for " + label}
            disabled={busy || full}
            onClick={() => document.getElementById("upload-" + target)?.click()}
          >
            Upload clip
          </button>
          <input
            id={"upload-" + target}
            type="file"
            accept="audio/*"
            hidden
            aria-label={"Audio file for " + label}
            disabled={busy || full}
            onChange={event => {
              const file = event.target.files?.[0];
              if (file) run(target, file);
              event.target.value = "";
            }}
          />
          <button
            className={secondary}
            aria-label={"Record 2 seconds for " + label}
            disabled={busy || full}
            onClick={() => run(target, "mic")}
          >
            Record 2 s
          </button>
        </div>
        {full && <p className={muted}>Remove a clip to add another.</p>}
        {job?.target === target && (
          <div className={row + " mt-2"}>
            <p role={busy ? "status" : "alert"}>{job.message}</p>
            {busy && (
              <button
                className="button secondary"
                onClick={() => {
                  controller.current?.abort();
                  setJob(undefined);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="two-up [overflow-wrap:anywhere]">
      <section className="panel">
        <h2>Training clips</h2>
        <p className={muted}>
          Keep 2–8 clips per class. Upload up to 5 seconds and 2 MB, or
          record with your microphone.
        </p>
        <button
          className="button primary mt-4 w-full disabled:opacity-50"
          disabled={busy || !!issue || !!model}
          onClick={() => {
            setModel(train(groups));
            testHeading.current?.focus();
          }}
        >
          {model ? "Model trained" : "Train model"}
        </button>
        <p role="status" className={muted + " mt-2 text-sm"}>
          {issue ?? (model ? "Ready to test. Changes require retraining."
            : model === null ? "Clips or labels changed. Train again."
              : "Ready with six synthesized clips.")}
        </p>
        {groups.map((group, i) => (
          <fieldset key={i} className="mt-5 border-t border-[var(--line)] pt-4">
            <label htmlFor={"class-" + i}>Class {i + 1}</label>
            <input
              id={"class-" + i}
              className="mt-1 block min-w-0 w-full rounded-lg border border-neutral-500 bg-background px-3 py-2.5"
              disabled={busy}
              value={group.name}
              maxLength={32}
              onChange={event => edit(i, { name: event.target.value })}
            />
            <ul className={row + " mt-2"}>
              {group.clips.map((clip, k) => (
                <li key={k} className="max-w-full">
                  <button
                    className="flex min-h-11 max-w-full items-center gap-2 px-1 text-sm hover:underline"
                    disabled={busy}
                    aria-label={`Remove clip ${k + 1} from class ${i + 1}, ${clip.name}`}
                    onClick={() => edit(i, { clips: group.clips.filter((_, j) => k !== j) })}
                  >
                    <span className="truncate">{clip.name}</span>
                    <span aria-hidden="true" className="text-xl">×</span>
                  </button>
                </li>
              ))}
            </ul>
            {inputs(i, "class " + (i + 1))}
          </fieldset>
        ))}
      </section>
      <section className="panel lg:sticky lg:top-5">
        <h2 tabIndex={-1} ref={testHeading}>Test a sound</h2>
        <div className={row}>
          {presets.map(hz => (
            <button
              key={hz}
              disabled={busy}
              className={secondary + " aria-pressed:text-[var(--accent)]"}
              aria-pressed={sound.name === hz + " Hz"}
              onClick={() => {
                setSound(example(hz));
                setJob(undefined);
              }}
            >
              Try {hz} Hz
            </button>
          ))}
        </div>
        {inputs(test, "test")}
        <div className={row + " mt-5 justify-between"}>
          <span>{sound.name}</span>
          <button disabled={busy} className="button secondary" onClick={() => run(test, "play")}>
            Play clip
          </button>
        </div>
        <figure className="mt-3 rounded-lg bg-background p-4">
          <figcaption className="text-sm">Relative energy by frequency</figcaption>
          <div className="mt-3 flex h-24 items-end gap-0.5" aria-hidden="true">
            {sound.spectrum.map((value, i) => (
              <span key={i} className="min-h-px flex-1 bg-[var(--accent)]" style={{ height: (value * 100).toFixed(2) + "%" }} />
            ))}
          </div>
          <div className={"mt-2 flex justify-between text-xs " + muted}>
            <span>63 Hz</span><span>8 kHz</span>
          </div>
        </figure>
        <p role="status" className="mt-5 text-xl font-medium">
          {result?.label ?? "Train the model to compare clips."}
        </p>
        {result && (
          <ul className="my-3 space-y-3">
            {result.scores.map(({ name, value }) => (
              <li key={name}>
                <div className={row + " justify-between"}>
                  <span>{name}</span><span>{Math.round(value * 100)} / 100</span>
                </div>
                <div className="mt-1 h-2 rounded bg-background">
                  <div className="h-full rounded bg-[var(--accent)]" style={{ width: value * 100 + "%" }} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className={muted + " mt-3 text-sm"}>
          Scores measure similarity to each class’s average spectrum.
          They can both be high. Timing is ignored, so different rhythms can sound alike to this model.
        </p>
      </section>
    </div>
  );
}
