"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { normalize, predict } from "./model";

const size = 360;
type Point = [number, number];
const button =
  "rounded-lg border border-neutral-300 px-5 py-2 font-semibold enabled:cursor-pointer enabled:hover:border-purple-500 enabled:active:opacity-70 disabled:opacity-40 dark:border-neutral-600";

export default function DigitPad() {
  const pad = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const pointer = useRef<number | null>(null);
  const [pixels, setPixels] = useState<Float32Array | null>(null);
  const [weights, setWeights] = useState<Float32Array>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/models/mnist-96.bin", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Digit model unavailable");
        return response.arrayBuffer();
      })
      .then((bytes) => {
        const values = new Float32Array(bytes);
        predict(new Float32Array(784), values);
        setWeights(values);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  function redraw() {
    const ctx = pad.current!.getContext("2d", { willReadFrequently: true })!;
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = "white";
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 28;
    for (const points of strokes.current) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points) ctx.lineTo(...point);
      ctx.stroke();
    }
    const input = normalize(ctx.getImageData(0, 0, size, size));
    setPixels(input);
    const thumb = preview.current!.getContext("2d")!;
    const image = thumb.createImageData(28, 28);
    input?.forEach((value, i) => {
      image.data.fill(Math.round(value * 255), 4 * i, 4 * i + 3);
      image.data[4 * i + 3] = 255;
    });
    thumb.putImageData(image, 0, 0);
  }
  function draw(e: PointerEvent<HTMLCanvasElement>) {
    if (pointer.current !== e.pointerId) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    strokes.current
      .at(-1)!
      .push([
        ((e.clientX - bounds.left) * size) / bounds.width,
        ((e.clientY - bounds.top) * size) / bounds.height,
      ]);
    redraw();
  }
  const scores = weights && pixels ? predict(pixels, weights) : null;
  const best = scores ? scores.indexOf(Math.max(...scores)) : null;
  return (
    <div className="mx-auto grid max-w-4xl md:grid-cols-2 gap-14 pb-10">
      <section>
        <h2 className="mb-4 text-xl font-bold">Drawing pad</h2>
        <div className="relative overflow-hidden rounded-2xl bg-neutral-950 ring-1 ring-neutral-700">
          <canvas
            ref={pad}
            width={size}
            height={size}
            className="block aspect-square w-full touch-none cursor-crosshair"
            aria-label="Draw one digit using your mouse or pen"
            onPointerDown={(e) => {
              if (pointer.current !== null || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = e.pointerId;
              strokes.current.push([]);
              draw(e);
            }}
            onPointerMove={draw}
            onLostPointerCapture={(e) => {
              if (e.pointerId === pointer.current) pointer.current = null;
            }}
          />
          {!pixels && (
            <span className="pointer-events-none absolute inset-0 grid place-items-center text-lg text-neutral-400">
              Draw here
            </span>
          )}
        </div>
        <div className="mt-4 flex justify-between">
          <button
            className={button}
            disabled={!pixels}
            onClick={() => {
              pointer.current = null;
              strokes.current.pop();
              redraw();
            }}
          >
            Undo stroke
          </button>
          <button
            className={button}
            disabled={!pixels}
            onClick={() => {
              pointer.current = null;
              strokes.current = [];
              redraw();
            }}
          >
            Clear
          </button>
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-bold">Prediction</h2>
        <div className="mb-5 flex items-center justify-between">
          <div role="status" className="flex items-baseline gap-4">
            {failed ? (
              <button
                className={button}
                onClick={() => {
                  setFailed(false);
                  setAttempt((x) => x + 1);
                }}
              >
                Retry model download
              </button>
            ) : !weights ? (
              "Loading model…"
            ) : best === null ? (
              "Waiting for a digit"
            ) : (
              <>
                <strong className="text-7xl font-black">{best}</strong>
                <span className="text-xl font-semibold text-purple-700 dark:text-purple-400">
                  {Math.round(scores![best] * 100)}%
                </span>
              </>
            )}
          </div>
          <figure className="text-center">
            <canvas
              ref={preview}
              width={28}
              height={28}
              className="mx-auto size-16 rounded bg-neutral-950 [image-rendering:pixelated]"
              aria-label="Normalized drawing"
            />
            <figcaption className="mt-1 text-sm">28 × 28 input</figcaption>
          </figure>
        </div>
        <ol className="space-y-2 tabular-nums">
          {Array.from({ length: 10 }, (_, digit) => {
            const percent = scores ? Math.round(scores[digit] * 100) : 0;
            return (
              <li key={digit} className="flex items-center gap-4">
                <strong>{digit}</strong>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                  <div
                    className={
                      digit === best
                        ? "h-full bg-purple-600"
                        : "h-full bg-purple-400"
                    }
                    style={{ width: percent + "%" }}
                  />
                </div>
                <span className="w-14 text-right">
                  {scores ? percent + "%" : "—"}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-5 text-neutral-600 dark:text-neutral-300">
          Trained on MNIST. Even a doodle gets a score, so try drawing a large,
          centered digit.
        </p>
      </section>
    </div>
  );
}
