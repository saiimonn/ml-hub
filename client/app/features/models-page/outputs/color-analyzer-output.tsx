import type { ModelOutput } from "../types/models-page.types";
import Image from "next/image";
export default function ColorAnalyzer({ result }: { result: ModelOutput }) {
  return (
    <>
      {result.preview && (
        <Image
          src={"data:image/png;base64," + result.preview}
          alt="Color distribution"
          width={800}
          height={80}
          unoptimized
          className="w-full h-16 rounded-lg"
        />
      )}
      <p className="measurement">
        Detected colors <strong>{result.total_colors_detected}</strong>
      </p>
      {result.colors?.map((c, i) => (
        <div className="color-row" key={i}>
          <span style={{ background: c.hex }} />
          <div>
            {c.hex}
            {i === 0 && c.hex === result.dominant_color ? " · Dominant" : ""}
            <small>RGB {c.rgb.join(", ")}</small>
          </div>
          <strong>{c.percentage.toFixed(2)}%</strong>
        </div>
      ))}
    </>
  );
}
