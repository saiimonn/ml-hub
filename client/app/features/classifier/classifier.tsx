"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { crop, readPhoto, snapshot } from "./images";
import {
  group,
  limit,
  exportModel,
  type Model,
  type Group,
  type Project,
} from "./project";

function Upload({
  multiple,
  onFiles,
}: {
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        hidden
        ref={input}
        type="file"
        multiple={multiple}
        accept="image/*"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      <button onClick={() => input.current?.click()}>
        {multiple ? "Upload photos" : "Test a photo"}
      </button>
    </>
  );
}

export default function Classifier({
  project,
  onChange,
  busy,
  onBusy,
}: {
  project: Project;
  busy: string;
  onChange: (next: Project) => void;
  onBusy: (message: string) => void;
}) {
  const { groups, model } = project;
  const nextId = useRef(Math.max(...groups.map((g) => g.id)) + 1);
  const setBusy = onBusy;
  const [error, setError] = useState("");
  const [stream, setStream] = useState<MediaStream>();
  const [ready, setReady] = useState(false);
  const [test, setTest] = useState("");
  const [scores, setScores] = useState<number[]>([]);
  const preview = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const lifetime = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!stream || !video.current) return;
    video.current.srcObject = stream;
    const ended = () => {
      setReady(false);
      setStream(undefined);
      setScores([]);
    };
    const track = stream.getVideoTracks()[0];
    track.addEventListener("ended", ended);
    return () => {
      track.removeEventListener("ended", ended);
      stream.getTracks().forEach((t) => t.stop());
    };
  }, [stream]);

  useEffect(() => {
    if (!model || (!test && !ready)) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function predict(active: Model) {
      try {
        const source = test ? new window.Image() : crop(video.current!);
        if (source instanceof HTMLImageElement) {
          source.src = test;
          await source.decode();
        }
        if (cancelled) return;
        const { predict: classify } = await import("./train");
        const result = await classify(active, source, groups.length);
        if (cancelled) return;
        setScores(result);
        if (!test) timer = setTimeout(() => predict(active), 150);
      } catch {
        if (!cancelled)
          setError(
            "Prediction failed. Check your connection for MobileNet and try again.",
          );
      }
    }
    void predict(model);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [model, ready, test, groups.length]);

  function edit(next: Group[]) {
    onChange({ ...project, groups: next, model: undefined });
    setScores([]);
    setTest("");
    setError("");
  }

  function update(target: Group, change: Partial<Group>) {
    edit(groups.map((g) => (g === target ? { ...g, ...change } : g)));
  }

  function stopCamera() {
    setStream(undefined);
    setReady(false);
    setScores([]);
  }

  async function startCamera() {
    const signal = lifetime.current!.signal;
    setBusy("Opening camera…");
    setError("");
    try {
      const camera = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      if (signal.aborted) return camera.getTracks().forEach((t) => t.stop());
      setTest("");
      setScores([]);
      setStream(camera);
    } catch {
      setError(
        "Camera unavailable. Allow camera access or upload photos instead.",
      );
    } finally {
      setBusy("");
    }
  }

  async function upload(files: File[], target?: Group) {
    setBusy("Reading photos…");
    setError("");
    try {
      if (!target) {
        const photo = await readPhoto(files[0]);
        stopCamera();
        setTest(photo);
        return;
      }
      if (files.length + target.samples.length > limit) {
        setError(
          `Choose at most ${limit - target.samples.length} more photos for this class.`,
        );
        return;
      }
      const samples = [...target.samples];
      for (const file of files) samples.push(await readPhoto(file));
      if (!lifetime.current?.signal.aborted) update(target, { samples });
    } catch {
      setError("Couldn’t read the selection. Try JPEG or PNG photos.");
    } finally {
      setBusy("");
    }
  }

  async function fit() {
    const signal = lifetime.current!.signal;
    setBusy("Loading MobileNet…");
    setError("");
    try {
      const { train } = await import("./train");
      const trained = await train(groups, setBusy, signal);
      if (!signal.aborted) {
        onChange({ ...project, model: trained });
        preview.current?.focus();
      }
    } catch (err) {
      console.error(err);
      setError(
        "Training failed. Check your connection for the MobileNet download and try again.",
      );
      if (!signal.aborted) preview.current?.focus();
    } finally {
      setBusy("");
    }
  }

  const names = groups.map((g) => g.name.trim().toLowerCase());
  const invalid = names.includes("") || new Set(names).size !== names.length;
  const missing = groups.some((g) => g.samples.length < 2);
  const training = (
    <div className="space-y-3">
      <button
        className="primary w-full"
        disabled={invalid || missing}
        onClick={fit}
      >
        {busy || "Train model"}
      </button>
      {!busy && (
        <p>
          {invalid
            ? "Give every class a unique name."
            : missing
              ? "Add at least two photos to every class to unlock training."
              : "Ready to train. The first run downloads MobileNet."}
        </p>
      )}
    </div>
  );
  return (
    <fieldset className="grid items-start gap-5 lg:grid-cols-2 lg:gap-8">
      <section
        ref={preview}
        tabIndex={-1}
        aria-label="Image preview"
        className={`space-y-3 lg:sticky lg:top-5 lg:order-last lg:space-y-4 ${stream && !model ? "live-preview" : ""}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2>Preview</h2>
          <div className="flex flex-wrap gap-2">
            {model && <Upload onFiles={(files) => upload(files)} />}
            <button onClick={stream ? stopCamera : startCamera}>
              {stream ? "Stop camera" : "Start camera"}
            </button>
          </div>
        </div>
        <div
          className={`relative grid h-64 place-items-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-900 ${!model && !stream ? "max-lg:hidden" : ""} ${stream ? "max-lg:max-h-[28dvh]" : ""}`}
        >
          <video
            className={
              stream ? "absolute aspect-square h-full object-cover" : "hidden"
            }
            autoPlay
            playsInline
            muted
            ref={video}
            onPlaying={() => setReady(true)}
          />
          {test && (
            <Image
              unoptimized
              src={test}
              alt="Test photo"
              width={256}
              height={256}
            />
          )}
          {!test && !stream && (
            <p className="max-w-xs text-center">
              {model
                ? "Choose a new photo or start the camera to see predictions."
                : "Start the camera to capture examples, or upload photos directly to each class."}
            </p>
          )}
        </div>
        {model ? (
          <>
            <h2>Predictions</h2>
            {groups.map((g, i) => (
              <div key={g.id}>
                <div className="flex justify-between gap-4">
                  <span className="break-all">{g.name}</span>
                  <strong className="tabular-nums">
                    {scores.length ? Math.round(scores[i] * 100) + "%" : "—"}
                  </strong>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: (scores[i] ?? 0) * 100 + "%" }}
                  />
                </div>
              </div>
            ))}
            <button
              onClick={() => {
                try {
                  exportModel(model);
                } catch {
                  setError("Couldn’t export the model.");
                }
              }}
            >
              Export model
            </button>
            <p>
              Model ZIPs include weights and labels without training photos. Use
              Export project to resume editing.
            </p>
          </>
        ) : (
          <div className="hidden lg:block">{training}</div>
        )}
        {error && (
          <div role="alert" className="text-red-700 dark:text-red-300">
            {error}
          </div>
        )}
      </section>
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2>Training examples</h2>
          <button onClick={() => edit([...groups, group(nextId.current++)])}>
            + Add class
          </button>
        </div>
        <p className="max-lg:hidden">
          Upload or capture two photos per class. Vary angles and backgrounds.
        </p>
        {groups.map((g) => (
          <article key={g.id}>
            <div className="flex items-center gap-3">
              <input
                aria-label={`Class ${g.id} name`}
                value={g.name}
                maxLength={40}
                onChange={(e) => update(g, { name: e.target.value })}
              />
              <span className="text-sm tabular-nums">
                {g.samples.length}/{limit}
              </span>
              {groups.length > 2 && (
                <button
                  aria-label={`Remove ${g.name}`}
                  onClick={() => {
                    if (
                      !g.samples.length ||
                      confirm("Remove this class and its photos?")
                    )
                      edit(groups.filter((item) => item !== g));
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            {g.samples.length > 0 && (
              <div className="mt-3 flex max-h-36 flex-wrap gap-2 overflow-auto">
                {g.samples.map((sample, index) => (
                  <button
                    className="sample"
                    key={index}
                    aria-label={`Remove photo ${index + 1} from ${g.name}`}
                    onClick={() => {
                      if (confirm("Remove this photo?"))
                        update(g, {
                          samples: g.samples.filter((_, i) => i !== index),
                        });
                    }}
                  >
                    <Image
                      unoptimized
                      src={sample}
                      width={56}
                      height={56}
                      alt=""
                    />
                    <span aria-hidden>×</span>
                  </button>
                ))}
              </div>
            )}
            <fieldset
              disabled={g.samples.length >= limit}
              className="mt-4 flex gap-2"
            >
              <Upload multiple onFiles={(files) => upload(files, g)} />
              <button
                className={!stream ? "max-lg:hidden" : ""}
                disabled={!ready}
                onClick={() => {
                  if (video.current?.videoWidth)
                    update(g, {
                      samples: [...g.samples, snapshot(video.current)],
                    });
                }}
              >
                Capture frame
              </button>
            </fieldset>
          </article>
        ))}
        {!model && <div className="lg:hidden">{training}</div>}
      </section>
    </fieldset>
  );
}
