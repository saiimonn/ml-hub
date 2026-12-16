import { useEffect, useRef, useState } from "react";
import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { features } from "./model";

const wasm =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm";
const modelAssetPath =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export default function Camera({
  update,
}: {
  update: (sample: number[] | null) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState(
    "Show one hand, including your wrist.",
  );

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let stream: MediaStream | undefined;
    let detector: HandLandmarker | undefined;
    let frame = 0,
      previous = -1;
    const player = video.current!;
    const overlay = canvas.current!;
    const ctx = overlay.getContext("2d")!;
    function stop(reason: string) {
      setMessage(reason);
      setActive(false);
      update(null);
    }
    async function start() {
      try {
        const input = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        if (stopped) {
          input.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = input;
        stream.getVideoTracks()[0].onended = () =>
          stop("Camera disconnected. Reconnect and try again.");
        player.srcObject = input;
        await player.play();
      } catch {
        if (!stopped) stop("Camera unavailable. Allow access and try again.");
        return;
      }
      if (stopped) return;
      setMessage("Loading the hand tracker…");
      try {
        const { HandLandmarker, FilesetResolver } = await import(
          "@mediapipe/tasks-vision"
        );
        const vision = await FilesetResolver.forVisionTasks(wasm);
        if (stopped) return;
        const tracker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath },
          runningMode: "VIDEO",
          numHands: 1,
        });
        if (stopped) {
          tracker.close();
          return;
        }
        detector = tracker;
        function tick(time: number) {
          if (stopped) return;
          if (player.readyState >= 2 && previous !== player.currentTime) {
            previous = player.currentTime;
            try {
              const result = tracker.detectForVideo(player, time);
              overlay.width = player.videoWidth;
              overlay.height = player.videoHeight;
              const points = result.landmarks[0];
              const sample = features(result.worldLandmarks[0] ?? []);
              if (points && sample) {
                ctx.lineWidth = 3;
                ctx.strokeStyle = "#c084fc";
                for (const { start, end } of HandLandmarker.HAND_CONNECTIONS) {
                  ctx.beginPath();
                  ctx.moveTo(
                    points[start].x * overlay.width,
                    points[start].y * overlay.height,
                  );
                  ctx.lineTo(
                    points[end].x * overlay.width,
                    points[end].y * overlay.height,
                  );
                  ctx.stroke();
                }
                ctx.fillStyle = "white";
                for (const point of points) {
                  ctx.beginPath();
                  ctx.arc(
                    point.x * overlay.width,
                    point.y * overlay.height,
                    4,
                    0,
                    Math.PI * 2,
                  );
                  ctx.fill();
                }
              }
              setMessage(
                sample
                  ? "Hand detected"
                  : "Show one hand, including your wrist.",
              );
              update(sample);
            } catch {
              stop("Tracking paused. Restart the camera to retry.");
              return;
            }
          }
          frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
      } catch {
        if (!stopped)
          stop("Couldn’t load MediaPipe. Check your connection and retry.");
      }
    }
    void start();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      player.srcObject = null;
      detector?.close();
      ctx.clearRect(0, 0, overlay.width, overlay.height);
    };
  }, [active, update]);

  return (
    <>
      <div className="flex items-center justify-between">
        <h2>Live preview</h2>
        <button
          onClick={() => {
            update(null);
            setMessage(
              active ? "Restart the camera to continue." : "Opening camera…",
            );
            setActive(!active);
          }}
        >
          {active ? "Stop camera" : "Start camera"}
        </button>
      </div>
      <div
        data-active={active}
        className="relative grid aspect-video max-h-[28dvh] w-full place-items-center rounded-xl bg-neutral-100 max-lg:data-[active=false]:hidden lg:max-h-none dark:bg-neutral-900"
      >
        <video
          muted
          playsInline
          ref={video}
          className="absolute size-full -scale-x-100 object-contain"
        />
        <canvas
          ref={canvas}
          className="absolute size-full -scale-x-100 object-contain"
        />
        {!active && <p>Camera off</p>}
      </div>
      <p role="status">{message}</p>
      {!active && <p className="text-sm">Only hand landmarks are collected.</p>}
    </>
  );
}
