"use client";
import { useState } from "react";
import { samples } from "./samples";
import Comparison from "./comparison";
import Library from "../models-page/library";

export default function Playground() {
  const [sample, setSample] = useState(samples[0]);
  return (
    <main className="wrap bench">
      <Comparison sample={sample} onSample={setSample} />
      <Library sample={sample} />
    </main>
  );
}
