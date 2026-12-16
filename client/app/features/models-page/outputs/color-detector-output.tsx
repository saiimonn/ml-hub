"use client";
import { useRef, useEffect, useState, useCallback } from "react";
import type { ModelOutput } from "../types/models-page.types";
import Image from "next/image";

interface ColorDetectorProps {
  result: ModelOutput | null; // detection result object

  onCameraFrame: (file: File) => Promise<void>; // callback for sending frames to model
}

export default function ColorDetector({
  result,
  onCameraFrame,
}: ColorDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const lastCaptureRef = useRef<number>(0);
  const isProcessingRef = useRef(false);

  const captureFrame = useCallback(() => {
    if (!canvasRef.current || !onCameraFrame || !videoRef.current) return;
    if (isProcessingRef.current) return;

    const now = Date.now();
    if (now - lastCaptureRef.current < 100) return; // ~10 FPS
    lastCaptureRef.current = now;
    isProcessingRef.current = true;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      isProcessingRef.current = false;
      return;
    }

    const video = videoRef.current;
    if (video.readyState < 2) {
      isProcessingRef.current = false;
      return;
    }

    const scale = 0.75;
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      async (blob) => {
        try {
          if (blob && streamRef.current) {
            await onCameraFrame(
              new File([blob], "frame.jpg", { type: "image/jpeg" }),
            );
          }
        } finally {
          isProcessingRef.current = false;
        }
      },
      "image/jpeg",
      0.75,
    );
  }, [onCameraFrame]);

  useEffect(() => {
    if (!isCameraActive) return;
    const timer = setInterval(captureFrame, 110);
    return () => clearInterval(timer);
  }, [captureFrame, isCameraActive]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
      });

      if (!videoRef.current || streamRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      videoRef.current.srcObject = stream;
      streamRef.current = stream;
      await videoRef.current.play();
      if (streamRef.current !== stream) return;
      setIsCameraActive(true);
      setCameraError(null);
    } catch (err) {
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      console.error("Camera error:", err);
      setCameraError("Unable to access camera. Check permissions.");
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    isProcessingRef.current = false;
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className="flex-1 space-y-4">
      <div className="rounded-lg bg-neutral-900 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Camera feed</h3>
          {isCameraActive ? (
            <button
              onClick={stopCamera}
              className="px-4 py-2 text-sm font-semibold bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              Stop camera
            </button>
          ) : (
            <button
              onClick={startCamera}
              className="px-4 py-2 text-sm font-semibold primary rounded-lg min-h-11 transition"
            >
              Start camera
            </button>
          )}
        </div>

        <p className="mb-3 text-sm text-neutral-300">
          {isCameraActive ? "Sending frames to the analysis server." : "Starting the camera sends frames to the analysis server."}
        </p>
        {cameraError && (
          <div className="p-3 text-red-300 text-sm">{cameraError}</div>
        )}

        {/* Hidden video element as source for canvas */}
        <video ref={videoRef} className="hidden" autoPlay playsInline muted />

        {/* Canvas (HIDDEN) */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Detection Result */}
        {result && isCameraActive ? (
          <div
            className={`p-4 mt-4 border rounded-lg ${
              result.detection_found
                ? "text-green-300 border-neutral-700"
                : "text-neutral-300 border-neutral-700"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold ">
                  {result.detection_found
                    ? "Color detected"
                    : "Color not found"}
                </p>
                <p className="text-xs ">
                  Searching for:{" "}
                  <span className="font-mono font-bold">
                    {result.color_detected}
                  </span>
                </p>
              </div>

              <div
                className="w-8 h-8 rounded-md border-2 shadow-sm"
                style={{ backgroundColor: result.color_detected }}
              />
            </div>

            {result.annotated_image && (
              <div className="border rounded-lg overflow-hidden bg-white mt-3">
                <Image
                  src={`data:image/jpeg;base64,${result.annotated_image}`}
                  alt="Detection Result"
                  width={800}
                  height={600}
                  unoptimized
                  className="w-full h-auto"
                />
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-auto">
            <p className="py-16 text-center">
              {isCameraActive
                ? "Waiting for frames…"
                : "Start the camera to see tracked colors."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
