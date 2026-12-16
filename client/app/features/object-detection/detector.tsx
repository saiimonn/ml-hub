"use client";

import { useEffect, useRef, useState } from "react";
import type { DetectedObject } from "@tensorflow-models/coco-ssd";

type Source = "camera" | "sample" | File;
type Frame = { image: HTMLCanvasElement; detections: DetectedObject[] };

function snapshot(source: HTMLVideoElement | ImageBitmap) {
  const video = source instanceof HTMLVideoElement;
  const width = video ? source.videoWidth : source.width;
  const height = video ? source.videoHeight : source.height;
  const scale = Math.min(1, 1280 / Math.max(width, height));
  const image = document.createElement("canvas");
  image.width = Math.max(1, Math.round(width * scale));
  image.height = Math.max(1, Math.round(height * scale));
  image.getContext("2d")!.drawImage(source, 0, 0, image.width, image.height);
  return image;
}

function label(item: DetectedObject) {
  return item.class + " " + Math.round(item.score * 100) + "%";
}

function Preview({ frame, threshold }: { frame: Frame; threshold: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const output = canvas.current!;
    const context = output.getContext("2d")!;
    const { image, detections } = frame;
    const scale = Math.max(1, 720 / Math.max(image.width, image.height));
    output.width = image.width * scale;
    output.height = image.height * scale;
    context.drawImage(image, 0, 0, output.width, output.height);
    const size = Math.max(16, output.width / 43);
    context.font = "bold " + size + "px Arial";
    context.lineWidth = size / 6;
    for (const item of detections) {
      if (item.score * 100 < threshold) continue;
      const [x, y, w, h] = item.bbox.map((value) => value * scale);
      const text = label(item);
      const width = context.measureText(text).width + 16;
      const left = Math.min(output.width - width, Math.max(0, x));
      const top = Math.max(0, y - size - 10);
      context.fillStyle = context.strokeStyle = "#7e22ce";
      context.strokeRect(x, y, w, h);
      context.fillRect(left, top, width, size + 10);
      context.fillStyle = "white";
      context.fillText(text, left + 8, top + size + 1);
    }
  }, [frame, threshold]);
  return (
    <canvas
      ref={canvas}
      aria-label="Detected objects, listed in the results panel"
      className="max-h-[64vh] w-full object-contain"
    />
  );
}

function stop(stream?: MediaStream) {
  stream?.getTracks().forEach((track) => track.stop());
}

const button = "button secondary";

export default function Detector() {
  const file = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<Source>();
  const [frame, setFrame] = useState<Frame>();
  const [threshold, setThreshold] = useState(50);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function select(next?: Source) {
    setSource(next);
    setFrame(undefined);
    setError("");
    setStatus(
      next === "camera"
        ? "Requesting camera access…"
        : next
          ? "Opening photo…"
          : "",
    );
  }

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    const controller = new AbortController();
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let video: HTMLVideoElement | undefined;
    let model:
      | Awaited<ReturnType<typeof import("./model").loadDetector>>
      | undefined;
    let running = false;
    let message =
      source === "camera"
        ? "Camera unavailable. Allow camera access or choose a photo."
        : "Couldn’t open this photo. Try a JPEG or PNG.";
    function fail() {
      if (cancelled) return;
      stop(stream);
      setError(message);
      setSource(undefined);
      setStatus("");
      setFrame(undefined);
    }
    async function detect(image: HTMLCanvasElement) {
      if (cancelled || !model) return;
      running = true;
      try {
        const detections = await model.detect(image, 20, 0.25);
        if (cancelled) return;
        setFrame({ image, detections });
        setStatus(video ? "Live camera" : "Photo analyzed");
        if (video)
          timer = setTimeout(() => {
            if (cancelled || !video) return;
            try {
              void detect(snapshot(video));
            } catch {
              fail();
            }
          }, 80);
      } catch {
        fail();
      } finally {
        running = false;
        if (cancelled || !video) {
          model.dispose();
          model = undefined;
        }
      }
    }
    async function start(input: Source) {
      let photo: HTMLCanvasElement | undefined;
      if (input === "camera") {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 960 } },
          audio: false,
        });
        if (cancelled) return stop(stream);
        stream.getVideoTracks()[0].onended = () => {
          message = "Camera disconnected. Start it again or upload a photo.";
          fail();
        };
        video = document.createElement("video");
        video.playsInline = true;
        video.muted = true;
        video.srcObject = stream;
        await video.play();
      } else {
        let photoData: Blob;
        if (input === "sample") {
          message = "Couldn’t load the example. Try again or upload a photo.";
          const response = await fetch("/examples/car.jpg", {
            signal: controller.signal,
          });
          if (!response.ok) throw new Error(message);
          photoData = await response.blob();
        } else {
          photoData = input;
        }
        const bitmap = await createImageBitmap(photoData);
        try {
          photo = snapshot(bitmap);
        } finally {
          bitmap.close();
        }
      }
      if (cancelled) return;
      message = "Couldn’t load COCO-SSD. Check your connection and try again.";
      setStatus("Loading COCO-SSD…");
      const { loadDetector } = await import("./model");
      if (cancelled) return;
      model = await loadDetector();
      if (cancelled) return model.dispose();
      message = "Detection failed. Try another image or restart the camera.";
      setStatus("Finding objects…");
      await detect(photo ?? snapshot(video!));
    }
    void start(source).catch(fail);
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
      stop(stream);
      if (video) video.srcObject = null;
      if (!running) model?.dispose();
    };
  }, [source]);

  const results =
    frame?.detections.filter((item) => item.score * 100 >= threshold) ?? [];
  return (
    <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)] items-start gap-6">
      <section className="panel" aria-label="Image source">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            hidden
            ref={file}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const next = e.target.files?.[0];
              e.target.value = "";
              if (next) select(next);
            }}
          />
          <button
            className="button primary"
            onClick={() => file.current?.click()}
          >
            Upload photo
          </button>
          <button
            className={button}
            onClick={() => select(source === "camera" ? undefined : "camera")}
          >
            {source === "camera" ? "Stop camera" : "Start camera"}
          </button>
          {!source && (
            <button className={button} onClick={() => select("sample")}>
              Try car example
            </button>
          )}
          {source && source !== "camera" && (
            <button className={button + " ml-auto"} onClick={() => select()}>
              Clear
            </button>
          )}
        </div>
        <div className="inset grid min-h-72 place-items-center overflow-hidden rounded-lg">
          {frame ? (
            <Preview frame={frame} threshold={threshold} />
          ) : (
            <p
              className="max-w-sm p-6 text-center"
              role={error ? "alert" : "status"}
            >
              {error ||
                status ||
                "Try the example, upload a photo or use the camera to find objects."}
            </p>
          )}
        </div>
        <p className="mt-3 text-[var(--muted)]">
          {frame ? status + " · " : ""}COCO-SSD detects up to 20 objects per
          frame across 80 categories.
        </p>
      </section>
      <section className="panel">
        <label
          htmlFor="confidence"
          className="flex justify-between font-medium"
        >
          Minimum confidence <span className="tabular-nums">{threshold}%</span>
        </label>
        <input
          id="confidence"
          type="range"
          min="25"
          max="100"
          step="5"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="my-3 w-full cursor-pointer accent-[var(--accent)]"
        />
        <h2 className="mt-5 flex justify-between gap-2">
          Detected objects <span>{frame ? results.length : "—"}</span>
        </h2>
        {results.length ? (
          <ul className="max-h-[52vh] divide-y divide-neutral-300 overflow-y-auto dark:divide-neutral-700">
            {results.map((item, i) => (
              <li
                className="flex items-center justify-between py-3 capitalize"
                key={i}
              >
                <span>{item.class}</span>
                <strong className="tabular-nums">
                  {Math.round(item.score * 100)}%
                </strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[var(--muted)]">
            {frame
              ? "No matches at this confidence. Try a clearer view or lower the threshold."
              : "Results will appear here with a confidence score for each object."}
          </p>
        )}
      </section>
    </div>
  );
}
