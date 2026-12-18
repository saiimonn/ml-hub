"use client";

import { useId, useRef, useState } from "react";
import { useHydrated } from "../shared/use-hydrated";
import { parseLabeledCSV, parsePointCSV, pointFileLimit, regressionLimit, type LabeledPoint } from "./datasets";
import type { Point } from "./plot";

type Props =
  | { labeled: true; onLoad: (points: LabeledPoint[]) => void }
  | { labeled?: false; onLoad: (points: Point[]) => void };

// Change the React key when resetting a lesson to clear errors and discard pending reads.
export default function PointFile(props: Props) {
  const ready = useHydrated();
  const help = useId();
  const latest = useRef(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function read(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    const request = ++latest.current;
    setError("");
    setNotice("");
    if (file.size > pointFileLimit) {
      setError("Choose a CSV no larger than 64 KB.");
      return;
    }

    const text = await file.text().catch(() => null);
    if (!input.isConnected || request !== latest.current) return;
    if (text === null) {
      setError("Couldn’t read this file. Choose a readable CSV and try again.");
      return;
    }
    try {
      if (props.labeled) props.onLoad(parseLabeledCSV(text));
      else props.onLoad(parsePointCSV(text));
      setNotice("Imported " + file.name + ".");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Check the CSV format.");
    }
  }

  return (
    <div className="min-w-0">
      <label className="button secondary w-fit cursor-pointer has-disabled:cursor-wait has-disabled:opacity-50 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[var(--accent)]">
        Import CSV
        <input type="file" accept=".csv,text/csv" className="sr-only" disabled={!ready}
          aria-label="Import CSV" aria-describedby={help} onChange={e => read(e.currentTarget)} />
      </label>
      <p id={help} className="algo-note mt-2">
        {props.labeled
          ? "Use x,y,label with 8–150 rows and at least two points each for A and B."
          : `Use x,y with 2–${regressionLimit} rows.`}
        {" "}X and Y range from 0 to 100. Files stay on this device.
      </p>
      {error && <p role="alert" className="mt-2 text-[var(--accent)]">{error}</p>}
      <p aria-live="polite" className="wrap-anywhere">{notice}</p>
    </div>
  );
}
