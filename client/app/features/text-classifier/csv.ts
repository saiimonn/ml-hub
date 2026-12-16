import { parseCsv } from "../shared/csv.ts";
import type { Group } from "./model";

export const maxCsvBytes = 512 * 1024;
export function importExamples(source: string): Group[] {
  const [header, ...rows] = parseCsv(source);
  const columns = header?.map(s => s.trim().toLowerCase()) ?? [];
  const nameIndex = columns.indexOf("class");
  const textIndex = columns.indexOf("message");
  if (columns.length !== 2 || nameIndex < 0 || textIndex < 0)
    throw new Error("Expected two columns named class and message.");
  if (!rows.length || rows.length > 5000)
    throw new Error("Choose a CSV with 1 to 5,000 messages.");
  const groups = new Map<string, string[]>();
  for (const [i, row] of rows.entries()) {
    const values = row.map(value => value.trim().replace(/^'(?=[=+@'\-])/, ""));
    const name = values[nameIndex];
    const message = values[textIndex];
    if (row.length !== 2 || !name || name.length > 40 || !message || values.some(value => /[\r\n]/.test(value)))
      throw new Error("Check record " + (i + 2) + ". Use a class up to 40 characters and one nonempty message per line.");
    if (!groups.has(name)) groups.set(name, []);
    if (groups.size > 50) throw new Error("Use at most 50 classes.");
    groups.get(name)!.push(message);
  }
  return [...groups].map(([name, lines]) => ({ name, examples: lines.join("\n") }));
}

function cell(value: string) {
  const safe = value.trim().replace(/^[=+@'\-]/, "'$&");
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function exportExamples(groups: Group[]) {
  const rows = groups.flatMap(({ name, examples }) =>
    examples.split(/\r?\n/).filter(line => line.trim()).map(line => cell(name) + "," + cell(line))
  );
  const csv = "\uFEFFclass,message\r\n" + rows.join("\r\n");
  if (new Blob([csv]).size > maxCsvBytes)
    throw new Error("CSV exceeds 512 KB. Export a smaller set of examples.");
  importExamples(csv);
  return csv;
}
