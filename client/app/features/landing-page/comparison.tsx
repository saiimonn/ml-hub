"use client";
import Image from "next/image";
import Link from "next/link";
import EdgeComparison from "@/app/components/edge-comparison";
import { useState } from "react";

import { samples, type Sample } from "./samples";
export default function Comparison({
  sample,
  onSample,
  initialPosition = 50,
}: {
  sample: Sample;
  onSample: (sample: Sample) => void;
  initialPosition?: number;
}) {
  const [position, setPosition] = useState(initialPosition);
  return (
    <section className="demo">
      <header>
        <h1>Edge detector</h1>
        <Link
          href={`/models/edge-detector?sample=${sample.file}&split=${position}`}
          prefetch={false}
          className="button primary"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M10 13V3m-4 4 4-4 4 4M3 12v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
          </svg>
          Use your photo
        </Link>
      </header>
      <figure>
        <EdgeComparison
          original={"/examples/" + sample.file + ".jpg"}
          edges={"/examples/" + sample.file + ".png"}
          label={sample.label}
          variant={sample.file}
          initialPosition={initialPosition}
          onPositionChange={setPosition}
        />
        <figcaption>
          <div className="filmstrip" role="group" aria-label="Sample photos">
            {samples.map((s) => (
              <button
                key={s.file}
                onClick={() => onSample(s)}
                aria-label={"Compare " + s.label}
                aria-pressed={s === sample}
              >
                <Image
                  width={72}
                  height={48}
                  unoptimized
                  src={"/examples/" + s.file + ".jpg"}
                  alt=""
                />
              </button>
            ))}
          </div>
          <p role="status">
            Edge pixels <strong>{(sample.edges * 100).toFixed(2)}%</strong>
          </p>
        </figcaption>
      </figure>
    </section>
  );
}
