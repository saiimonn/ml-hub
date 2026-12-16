"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { forward, normalize } from "./model";
import Network, { Scores } from "./network";

const size = 360;
type Point = [number, number];
const button = "button secondary";

export default function DigitPad() {
  const pad = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const pointer = useRef<number | null>(null);
  const [pixels, setPixels] = useState<Float32Array | null>(null);
  const [weights, setWeights] = useState<Float32Array>();
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showPixels, setShowPixels] = useState(false);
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
        forward(new Float32Array(784), values);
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
    ctx.strokeStyle = "#c0a0ff";
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 28;
    for (const points of strokes.current) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points) ctx.lineTo(...point);
      ctx.stroke();
    }
    const input = normalize(ctx.getImageData(0, 0, size, size));
    if (!input) setShowPixels(false);
    setPixels(input);
    const thumb = preview.current!.getContext("2d")!;
    const image = thumb.createImageData(28, 28);
    input?.forEach((value, i) => {
      image.data[4 * i] = Math.round(value * 192);
      image.data[4 * i + 1] = Math.round(value * 160);
      image.data[4 * i + 2] = Math.round(value * 255);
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
  function example(digit: 1 | 7) {
    pointer.current = null;
    strokes.current =
      digit === 7
        ? [
            [
              [96, 80],
              [166, 64],
              [218, 61],
              [261, 67],
              [265, 73],
            ],
            [
              [265, 73],
              [226, 167],
              [172, 297],
            ],
            [
              [102, 179],
              [261, 162],
            ],
          ]
        : [
            [
              [166, 52],
              [173, 128],
              [184, 236],
              [187, 305],
            ],
          ];
    redraw();
  }

  const openNetwork = useEffectEvent(() => {
    if (window.location.hash !== "#network") return;
    setExpanded(true);
    if (!strokes.current.length) example(7);
  });
  useEffect(() => {
    const frame = requestAnimationFrame(openNetwork);
    window.addEventListener("hashchange", openNetwork);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openNetwork);
    };
  }, []);

  const trace = weights && pixels ? forward(pixels, weights) : null;
  return (
    <>
      <div
        id="network"
        className="mb-4 flex scroll-mt-72 flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[var(--muted)]">Examples</span>
          {([7, 1] as const).map((digit) => (
            <button
              key={digit}
              className={button + " min-w-11"}
              aria-label={"Try digit " + digit}
              onClick={() => example(digit)}
            >
              {digit}
            </button>
          ))}
        </div>
        <button
          className={expanded ? "button primary" : button}
          aria-pressed={expanded}
          onClick={() => {
            setExpanded(!expanded);
            if (!pixels && !expanded) example(7);
            const url = new URL(window.location.href);
            url.hash = expanded ? "" : "network";
            window.history.replaceState(null, "", url);
          }}
        >
          Inside the network
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
      </div>
      <div className="two-up">
        <section className="panel">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="panel-heading">
              {showPixels ? "28 × 28 input" : "Drawing pad"}
            </h2>
            <button
              className={button}
              disabled={!pixels}
              onClick={() => setShowPixels(!showPixels)}
            >
              {showPixels ? "Show sketch" : "Show pixels"}
            </button>
          </div>
          <div className="relative mx-auto max-w-[28rem] overflow-hidden rounded-lg bg-neutral-950 ring-1 ring-neutral-700">
            <canvas
              ref={pad}
              width={size}
              height={size}
              className="block aspect-square w-full touch-none cursor-crosshair"
              aria-label="Draw one digit using a mouse, pen or touch"
              aria-hidden={showPixels}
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
            <canvas
              ref={preview}
              width={28}
              height={28}
              className={
                showPixels
                  ? "absolute inset-0 w-full h-full bg-neutral-950 [image-rendering:pixelated]"
                  : "hidden"
              }
              aria-label="Normalized drawing in 28 by 28 pixels"
            />
            {!pixels && (
              <span className="pointer-events-none absolute inset-0 grid place-items-center text-lg text-neutral-400">
                Draw here
              </span>
            )}
          </div>
          <div className="mt-4 mx-auto max-w-[28rem] flex flex-wrap gap-2 justify-between">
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
        <section className="panel">
          <h2>Prediction</h2>
          <div className="mb-5 flex flex-wrap gap-2 items-center justify-between">
            <div role="status" className="flex flex-wrap items-baseline gap-2">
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
              ) : !trace ? (
                "Waiting for a digit"
              ) : (
                <>
                  <strong className="text-5xl font-medium">{trace.best}</strong>
                  <span className="text-2xl font-medium text-[var(--accent)]">
                    {(trace.scores[trace.best] * 100).toFixed(1)}%
                  </span>
                </>
              )}
            </div>
            <p className="max-w-xs text-sm text-[var(--muted)]">
              Best guess among digits 0–9. Even an unfinished stroke can get a
              high score.
            </p>
          </div>
          {expanded && trace ? (
            <Network trace={trace} />
          ) : (
            <Scores trace={trace} />
          )}
        </section>
      </div>
    </>
  );
}
