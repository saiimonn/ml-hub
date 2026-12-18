import { parseCsv } from "../shared/csv.ts";
import type { Point } from "./plot";

export type LabeledPoint = { x: number; y: number; label: "A" | "B" };
export const regressionLimit = 50;
export const pointFileLimit = 64 * 1024;

export function generate(pattern: "Clusters" | "Rings" | "XOR", seed: number): LabeledPoint[] {
  // A local 32-bit generator keeps examples repeatable across lessons and devices.
  let state = seed >>> 0;
  function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }

  const round = (value: number) => Math.round(value * 10) / 10;
  return Array.from({ length: 80 }, (_, i): LabeledPoint => {
    const label = i % 2 === 0 ? "A" : "B";
    const sign = label === "A" ? -1 : 1;
    if (pattern === "XOR") {
      const side = i % 4 < 2 ? 1 : -1;
      return {
        x: round(50 + side * (4 + 40 * random())),
        y: round(50 - sign * side * (4 + 40 * random())),
        label,
      };
    }
    // Stagger the angles to keep neighboring observations legible.
    const angle = (Math.floor(i / 2) + random() * 0.7) * Math.PI / 20;
    if (pattern === "Rings") {
      const radius = (label === "A" ? 16 : 39) + 10 * (random() - 0.5);
      return {
        x: round(50 + radius * Math.cos(angle)),
        y: round(50 + radius * Math.sin(angle)),
        label,
      };
    }
    const radius = 23 * Math.sqrt(random());
    return {
      x: round(50 + sign * 20 + radius * Math.cos(angle)),
      y: round(50 + sign * 15 + radius * Math.sin(angle)),
      label,
    };
  });
}

function rows(text: string, labeled: boolean) {
  const [header, ...data] = parseCsv(text);
  const expected = labeled ? ["x", "y", "label"] : ["x", "y"];
  if (header?.length !== expected.length ||
      expected.some((name, i) => header[i].trim().toLowerCase() !== name))
    throw new Error("Use the CSV header " + expected.join(",") + ".");

  const min = labeled ? 8 : 2;
  const max = labeled ? 150 : regressionLimit;
  if (data.length < min || data.length > max)
    throw new Error(`Use ${min} to ${max} data rows, excluding the header.`);

  return data.map((row, i) => {
    const record = i + 2;
    if (row.length !== expected.length)
      throw new Error(`Record ${record} needs ${expected.length} columns.`);
    const [x, y, label] = row.map(value => value.trim());
    return { x: coordinate(x, record), y: coordinate(y, record), label };
  });
}

function coordinate(value: string, record: number) {
  const n = Number(value);
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || !Number.isFinite(n) || n < 0 || n > 100)
    throw new Error(`Check record ${record}. X and Y must be numbers from 0 to 100.`);
  return n;
}

export function parsePointCSV(text: string): Point[] {
  return rows(text, false).map(({ x, y }) => ({ x, y }));
}

export function parseLabeledCSV(text: string): LabeledPoint[] {
  const points = rows(text, true).map(({ x, y, label }, i): LabeledPoint => {
    if (label !== "A" && label !== "B")
      throw new Error(`Check record ${i + 2}. Use A or B for the label.`);
    return { x, y, label };
  });
  const a = points.filter(point => point.label === "A").length;
  if (a < 2 || points.length - a < 2)
    throw new Error("Include at least two points each for A and B.");
  return points;
}
