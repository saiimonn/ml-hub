"use client";
import { useState } from "react";
import { samples } from "./samples";
import Comparison from "./comparison";
import Library from "../models-page/library";

export default function Playground({ file, split }: { file?: string; split?: number }) {
  const [sample, setSample] = useState(samples.find(s => s.file === file) ?? samples[0]);
  return (
    <main className="wrap bench">
      <Comparison sample={sample} onSample={setSample} initialPosition={split} />
      <Library sample={sample} />
    </main>
  );
}
