"use client";

import { useEffect, useRef, useState } from "react";
import type { createReader } from "./recognize";
import styles from "./composer.module.css";

type Reading = ReturnType<ReturnType<typeof createReader>>;
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function Composer() {
  const video = useRef<HTMLVideoElement>(null);
  const session = useRef<AbortController | null>(null);
  const [running, setRunning] = useState(false);
  const [frame, setFrame] = useState<Reading>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => () => session.current?.abort(), []);

  function stop() {
    session.current?.abort();
    setRunning(false);
    setFrame(undefined);
  }
  async function start() {
    setError("");
    setRunning(true);
    const controller = new AbortController();
    session.current = controller;
    const failed = () => {
      if (controller.signal.aborted) return;
      stop();
      setError(
        "Camera or hand tracker unavailable. Check camera permissions and internet access, then retry.",
      );
    };
    try {
      const { openCamera } = await import("./camera");
      if (controller.signal.aborted) return;
      await openCamera(
        video.current!,
        controller.signal,
        (reading) => {
          setFrame(reading);
          if (reading.append) {
            setCopied(false);
            setMessage((text) => text + reading.letter);
          }
        },
        failed,
      );
    } catch {
      failed();
    }
  }
  function edit(value: string | ((value: string) => string)) {
    setCopied(false);
    setMessage(value);
  }

  const hint = !running
    ? "Start the camera to sign."
    : !frame
      ? "Loading the hand tracker…"
      : !frame.hand
        ? "Show one hand in the frame."
        : frame.locked
          ? "Added. Change signs or lower your hand."
          : frame.letter
            ? "Hold the sign steady…"
            : "Try adjusting your hand angle.";
  return (
    <div className={styles.container}>
      <section className="panel">
        <div className={styles.row}>
          <h2 className="panel-heading">Camera</h2>
          <button
            className={styles.primary}
            aria-describedby="camera-letters"
            onClick={running ? stop : start}
          >
            {running ? "Stop camera" : "Start camera"}
          </button>
        </div>
        <p id="camera-letters" className="mb-4">
          The camera reads 24 static letters. Use the keys below for J and Z,
          which require motion.
        </p>
        <div className={styles.camera}>
          <video
            muted
            playsInline
            ref={video}
            aria-label="Mirrored webcam preview"
          />
          {!running && <p>Video stays on this device</p>}
          {frame?.letter && <strong>{frame.letter}</strong>}
          <div
            className={styles.progress}
            style={{ transform: `scaleX(${frame?.progress ?? 0})` }}
          />
        </div>
        <p role="status">{hint}</p>
        {error && <p role="alert">{error}</p>}
      </section>
      <section className="panel">
        <div className={styles.row}>
          <h2 className="panel-heading">
            <label htmlFor="message">Message</label>
          </h2>
          <button
            disabled={!message}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(message);
                setCopied(true);
              } catch {
                setError(
                  "Select the text in the message box to copy it manually.",
                );
              }
            }}
          >
            {copied ? "Copied" : "Copy text"}
          </button>
        </div>
        <textarea
          id="message"
          placeholder="Your letters will appear here…"
          value={message}
          onChange={(e) => edit(e.target.value)}
        />
        <div className={styles.actions}>
          <button onClick={() => edit((text) => text + " ")}>Space</button>
          <button
            disabled={!message}
            onClick={() =>
              edit((text) => Array.from(text).slice(0, -1).join(""))
            }
          >
            Backspace
          </button>
          <button
            disabled={!message}
            onClick={() => {
              if (confirm("Clear your message?")) edit("");
            }}
          >
            Clear
          </button>
        </div>
        <h3>Insert a letter</h3>
        <div className={styles.keys}>
          {Array.from(alphabet, (letter) => (
            <button
              key={letter}
              onClick={() => edit((text) => text + letter)}
              aria-label={`Insert ${letter}`}
              className={frame?.letter === letter ? styles.primary : undefined}
            >
              {letter}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
