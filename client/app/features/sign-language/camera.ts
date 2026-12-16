import { createReader, recognize } from "./recognize";
import poses from "./poses.json";

export async function openCamera(
  video: HTMLVideoElement,
  signal: AbortSignal,
  report: (frame: ReturnType<ReturnType<typeof createReader>>) => void,
  failed: () => void,
) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  });
  if (signal.aborted) {
    stream.getTracks().forEach((t) => t.stop());
    return;
  }
  signal.addEventListener(
    "abort",
    () => {
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    },
    { once: true },
  );
  stream.getVideoTracks()[0].addEventListener("ended", failed, { signal });
  video.srcObject = stream;
  await video.play();
  const { FilesetResolver, HandLandmarker } = await import(
    "@mediapipe/tasks-vision"
  );
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm",
  );
  if (signal.aborted) return;
  const tracker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
    },
    runningMode: "VIDEO",
    numHands: 1,
    minHandDetectionConfidence: 0.65,
    minTrackingConfidence: 0.6,
  });
  if (signal.aborted) {
    tracker.close();
    return;
  }
  const read = createReader();
  let timer = 0,
    lastTime = -1;
  signal.addEventListener(
    "abort",
    () => {
      window.clearTimeout(timer);
      tracker.close();
    },
    { once: true },
  );
  function tick() {
    if (signal.aborted) return;
    try {
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        const now = performance.now();
        const points = tracker.detectForVideo(video, now).landmarks[0];
        report(read(points ? recognize(points, poses) : "", !!points, now));
      }
      timer = window.setTimeout(tick, 70);
    } catch {
      failed();
    }
  }
  tick();
}
