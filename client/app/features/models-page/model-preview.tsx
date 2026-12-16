import Image from "next/image";
import type { Sample } from "../landing-page/samples";
import Preview from "./preview";

export default function ModelPreview({
  id,
  sample,
}: {
  id: string;
  sample: Sample;
}) {
  const { file, label, palette, detection: d } = sample;
  switch (id) {
    case "sentiment-analysis":
    case "digit-recognition":
      return (
        <span className="model-preview" aria-hidden="true">
          <Preview id={id} />
        </span>
      );
    case "edge-detector":
      return (
        <Image
          className="model-preview"
          width={80}
          height={64}
          unoptimized
          src={"/examples/" + file + ".png"}
          alt={label + " edge map"}
        />
      );
    case "color-analyzer":
      return (
        <span
          className="model-preview swatches"
          role="img"
          aria-label={label + " color palette"}
        >
          {palette.map((color) => (
            <span key={color} style={{ backgroundColor: color }} />
          ))}
        </span>
      );
    case "color-detector":
      return (
        <svg
          className="model-preview"
          viewBox={`0 0 ${d.width} ${d.height}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={label + " region matching " + d.color}
        >
          <image
            href={"/examples/" + file + ".jpg"}
            width={d.width}
            height={d.height}
            preserveAspectRatio="none"
          />
          <rect
            x={d.x}
            y={d.y}
            width={d.w}
            height={d.h}
            stroke={d.color}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
        </svg>
      );
    case "image-classifier":
      return (
        <span
          className="model-preview score-example"
          role="img"
          aria-label="Illustration of class scores"
        >
          {[76, 18, 6].map((score) => (
            <span key={score}>
              <span style={{ width: score + "%" }} />
            </span>
          ))}
        </span>
      );
    default:
      return null;
  }
}
