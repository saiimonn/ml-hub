"use client";
import { useState, useEffect, use, useCallback } from "react";
import Link from "next/link";
import type {
  Model,
  ModelOutput,
} from "@/app/features/models-page/types/models-page.types";
import { examples } from "@/app/features/models-page/catalog";
import ColorAnalyzer from "@/app/features/models-page/outputs/color-analyzer-output";
import EdgeDetector from "@/app/features/models-page/outputs/edge-detector-output";
import ColorDetector from "@/app/features/models-page/outputs/color-detector-output";
import ColorInput from "@/app/features/models-page/components/color-input";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

interface ModelPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ModelPage({ params }: ModelPageProps) {
  const unwrappedParams = use(params);
  const modelId = unwrappedParams.id;
  const query = useSearchParams();
  const sample = query.get("sample");
  const workbench = sample
    ? `/playground?sample=${encodeURIComponent(sample)}&split=${encodeURIComponent(query.get("split") ?? "50")}`
    : "/playground";
  const example = examples.find((item) => item.id === modelId);
  const endpoint = `/api/models/${encodeURIComponent(modelId)}`;
  const [attempt, setAttempt] = useState(0);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ModelOutput | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [model, setModel] = useState<Model | null>(null);
  const [loadingModel, setLoadingModel] = useState(true);
  const [textInput, setTextInput] = useState("");
  const [colorInput, setColorInput] = useState("#f97316");
  const [useCameraMode, setUseCameraMode] = useState(false);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );
  useEffect(() => {
    const controller = new AbortController();
    const fetchModel = async () => {
      try {
        const res = await fetch(endpoint, {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (!res.ok) throw new Error("Model does not exist");
        const data = await res.json();
        if (controller.signal.aborted) return;
        setModel(data);

        if (data.outputType === "camera") {
          setUseCameraMode(true);
        }
      } catch {
        if (!controller.signal.aborted)
          setError("Couldn’t reach this model. Retry the connection or explore saved examples.");
      } finally {
        if (!controller.signal.aborted) setLoadingModel(false);
      }
    };
    fetchModel();
    return () => controller.abort();
  }, [endpoint, attempt]);

  const [dragging, setDragging] = useState(false);
  const handleFileSelect = (file?: File) => {
    if (loading) return;
    if (file && !file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file) {
      setError("");
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResult(null);
    }
  };

  const handleRunModel = async () => {
    if (!model) return;
    setError("");
    setLoading(true);
    setResult(null);

    try {
      let response;
      const infer = endpoint + "/infer";

      if (model.inputType === "image") {
        if (!selectedFile) return;
        const formData = new FormData();
        formData.append("file", selectedFile);
        response = await fetch(infer, {
          signal: AbortSignal.timeout(45000),
          method: "POST",
          body: formData,
        });
      } else if (model.inputType === "color") {
        if (!selectedFile) return;
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("data", colorInput);
        response = await fetch(infer, {
          signal: AbortSignal.timeout(45000),
          method: "POST",
          body: formData,
        });
      } else {
        const payload = {
          data: model.inputType === "text" ? textInput : colorInput,
        };
        response = await fetch(infer, {
          signal: AbortSignal.timeout(45000),
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (response.status === 413) {
        setError("This file is too large. Choose a smaller image.");
        return;
      }
      if (!response.ok) throw new Error("Inference failed");
      const data = await response.json();
      setResult(data.output ?? data);
    } catch (error) {
      console.error("Error running model:", error);
      setError(
        "Couldn’t process that input. Try again or choose another file.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCameraFrame = useCallback(
    async (file: File) => {
      if (!model || loading) return;
      try {
        const formData = new FormData();
        formData.append("file", file);
        if (model.inputType === "color") {
          formData.append("data", colorInput);
        }
        const response = await fetch(endpoint + "/infer", {
          signal: AbortSignal.timeout(15000),
          method: "POST",
          body: formData,
        });
        if (response.ok) {
          setError("");
          const data = await response.json();
          setResult(data.output ?? data);
        } else setError("Camera analysis failed. Check the server connection.");
      } catch (error) {
        setError("Camera analysis failed. Check the server connection.");
        console.error("Error processing camera frame:", error);
      }
    },
    [model, endpoint, colorInput, loading],
  );

  const renderOutput = () => {
    if (!result && !useCameraMode) {
      return (
        <div className="flex rounded-lg bg-neutral-900 p-6 text-center items-center justify-center text-neutral-400 min-h-64">
          {loading
            ? "Processing..."
            : "Choose a photo and run the model to see the result."}
        </div>
      );
    }

    if (result && modelId === "color-analyzer")
      return <ColorAnalyzer result={result} />;
    if (result && modelId === "edge-detector")
      return <EdgeDetector result={result} original={previewUrl} />;
    if (modelId === "color-detector") {
      return (
        <ColorDetector result={result} onCameraFrame={handleCameraFrame} />
      );
    }

    return (
      <div className="flex-1 border rounded-lg bg-neutral-50 dark:bg-neutral-900 p-4">
        <pre className="text-xs overflow-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      </div>
    );
  };

  if (!model)
    return (
      <main className="wrap workspace">
        <header>
          <Link href="/models">← Model library</Link>
          <h1>{example?.name ?? "Model unavailable"}</h1>
          <p role={loadingModel ? "status" : "alert"}>
            {loadingModel ? "Connecting to the analysis server…" : error}
          </p>
        </header>
        <div className="flex flex-wrap gap-3">
          {!loadingModel && (
            <button className="button primary" onClick={() => {
              setLoadingModel(true);
              setError("");
              setAttempt(n => n + 1);
            }}>Retry connection</button>
          )}
          <Link className="button secondary" href={workbench}>Explore saved samples</Link>
        </div>
      </main>
    );
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>{example?.name ?? model.name}</h1>
        <p>{example?.description ?? model.description}</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-2 items-start">
        <section className="panel">
          <h2>{useCameraMode ? "Target color" : "Input"}</h2>
          {(model.inputType === "image" ||
            (!useCameraMode && model.inputType === "color")) && (
            <>
              {previewUrl && (
                <Image
                  className="mb-4 w-full max-h-96 object-contain rounded-lg"
                  width={800}
                  height={600}
                  src={previewUrl}
                  alt="Input preview"
                  unoptimized
                />
              )}
              <label
                className="photo-input"
                data-dragging={dragging}
                data-selected={!!selectedFile}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!loading) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFileSelect(e.dataTransfer.files[0]);
                }}
              >
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  disabled={loading}
                  onChange={(e) => {
                    handleFileSelect(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                {selectedFile ? (
                  "Change photo · " + selectedFile.name
                ) : (
                  <span>
                    Choose a photo<small>or drag an image here</small>
                  </span>
                )}
              </label>
            </>
          )}
          {model.inputType === "text" && (
            <textarea
              aria-label="Input text"
              className="w-full border p-4"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
          )}
          {model.inputType === "color" && (
            <ColorInput value={colorInput} onChange={setColorInput} />
          )}
          <p className="my-4 text-neutral-400">
            {useCameraMode
              ? "Starting the camera sends frames to the analysis server."
              : "Running this model sends your input to the analysis server."}
          </p>
          {!useCameraMode && (
            <button
              className="button primary w-full disabled:opacity-50"
              onClick={handleRunModel}
              disabled={
                loading ||
                (model.inputType === "text" ? !textInput.trim() : !selectedFile)
              }
            >
              {loading ? "Processing…" : "Run model"}
            </button>
          )}
          {error && (
            <div className="mt-3">
              <p role="alert" className="text-red-300">{error}</p>
              <Link className="button secondary mt-3" href={workbench}>Explore saved samples</Link>
            </div>
          )}
        </section>
        <section className="panel" aria-live={useCameraMode ? "off" : "polite"}>
          <h2>Result</h2>
          {renderOutput()}
        </section>
      </div>
    </main>
  );
}
