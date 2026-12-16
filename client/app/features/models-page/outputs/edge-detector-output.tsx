import type { ModelOutput } from "../types/models-page.types";
import Image from "next/image";
import { useState } from "react";
import EdgeComparison from "@/app/components/edge-comparison";
export default function EdgeDetector({
  result,
  original,
}: {
  result: ModelOutput;
  original: string;
}) {
  const [compare, setCompare] = useState(false);
  const edges = "data:image/png;base64," + result.preview;
  return (
    <div>
      {result.preview &&
        (compare ? (
          <EdgeComparison
            original={original}
            edges={edges}
            label="Your photo"
          />
        ) : (
          <Image
            src={edges}
            alt="Edge detection result"
            width={800}
            height={600}
            unoptimized
            className="rounded-lg w-full h-auto max-h-96 object-contain"
          />
        ))}
      {result.edge_ratio != null && (
        <p className="measurement">
          Edge pixels <strong>{(result.edge_ratio * 100).toFixed(2)}%</strong>
        </p>
      )}
      {result.preview && (
        <button
          type="button"
          className="button secondary w-full"
          aria-pressed={compare}
          onClick={() => setCompare(!compare)}
        >
          {compare ? "Show edges only" : "Compare with original"}
        </button>
      )}
    </div>
  );
}
