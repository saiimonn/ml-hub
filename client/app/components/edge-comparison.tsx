"use client";
import Image from "next/image";
import { useState } from "react";

export default function EdgeComparison({
  original,
  edges,
  label,
  variant = "uploaded",
  initialPosition = 50,
  onPositionChange,
}: {
  original: string;
  edges: string;
  label: string;
  variant?: string;
  initialPosition?: number;
  onPositionChange?: (position: number) => void;
}) {
  const [position, setPosition] = useState(initialPosition);
  return (
    <div className={"comparison " + variant}>
      <Image
        priority={variant !== "uploaded"}
        unoptimized
        fill
        src={original}
        alt={label}
      />
      <Image
        priority={variant !== "uploaded"}
        unoptimized
        fill
        src={edges}
        alt="Detected edges"
        style={{ clipPath: "inset(0 0 0 " + position + "%)" }}
      />
      {position >= 25 && <span className="tag">Original</span>}
      {position <= 75 && <span className="tag right">Edges</span>}
      <div className="divider" style={{ left: position + "%" }}>
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden>
          <circle cx="20" cy="20" r="20" fill="currentColor" />
          <path
            d="m16 15-5 5 5 5m8-10 5 5-5 5"
            stroke="#161716"
            strokeWidth="1.75"
            fill="none"
          />
        </svg>
      </div>
      <input
        aria-label="Compare original and detected edges"
        aria-valuetext={position + "% original"}
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(e) => {
          setPosition(+e.target.value);
          onPositionChange?.(+e.target.value);
        }}
      />
    </div>
  );
}
