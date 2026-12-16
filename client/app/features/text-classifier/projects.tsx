import { useRef, useState } from "react";
import { exportExamples, importExamples, maxCsvBytes } from "./csv";
import { starter, validate, type Group } from "./model";

type Draft = { groups: Group[]; message: string; trained: boolean };
const prefix = "mlhub:text:v1:";
const initial = { groups: starter, message: "Where is my package tracking number?", trained: false };
const field = "w-full min-w-0 rounded-lg border border-neutral-500 bg-background p-3";

function readProject(name: string): Draft {
  const data = JSON.parse(localStorage.getItem(prefix + name) ?? "null");
  if (!data || typeof data.message !== "string" || typeof data.trained !== "boolean" ||
      !Array.isArray(data.groups) || data.groups.length < 2 ||
      !data.groups.every((g: Group) => typeof g?.name === "string" && typeof g.examples === "string") ||
      (data.trained && validate(data.groups))) throw new Error("This project is missing or unreadable.");
  return data;
}

export default function Projects({ draft, restore }: { draft: Draft; restore: (data: Draft) => void }) {
  const [name, setName] = useState("Support messages");
  const [names, setNames] = useState<string[]>([]);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [note, setNote] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const snapshot = JSON.stringify(draft);
  const changed = saved !== snapshot;

  function refresh() {
    try {
      setNames(Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)).sort());
    } catch {
      setNote("Storage unavailable. You can still import or export CSV.");
    }
  }

  function save() {
    const title = name.trim();
    if (!title) return;
    try {
      const existing = localStorage.getItem(prefix + title);
      if (existing && existing !== snapshot && !confirm("Replace the saved project “" + title + "”?")) return;
      localStorage.setItem(prefix + title, snapshot);
      setSaved(snapshot);
      setName(title);
      refresh();
      setNote("Saved “" + title + "” in this browser.");
    } catch {
      setNote("Could not save. Check browser storage or export your examples as CSV.");
    }
  }

  function replace(next: Draft, title: string, imported = false) {
    if (changed && !confirm("Discard unsaved edits and open “" + title + "”?")) return;
    setName(title);
    restore(next);
    setSaved(imported ? "" : JSON.stringify(next));
    setNote(imported ? "Imported examples. Review the classes, then train and save." : "Opened “" + title + "”.");
  }

  async function upload(file: File) {
    try {
      if (file.size > maxCsvBytes) throw new Error("Choose a CSV up to 512 KB.");
      const groups = importExamples(await file.text());
      const invalid = validate(groups);
      if (invalid) throw new Error(invalid);
      replace({ groups, message: "", trained: false }, file.name.replace(/\.csv$/i, "").slice(0, 60) || "Imported", true);
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Cannot read this file.");
    }
  }

  function download() {
    try {
      const invalid = validate(draft.groups);
      if (invalid) throw new Error(invalid);
      const blob = new Blob([exportExamples(draft.groups)], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = (name.trim() || "examples") + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setNote("Exported training examples only.");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Cannot export examples.");
    }
  }

  return (
    <details className="mb-5 border-y border-[var(--line)] [overflow-wrap:anywhere]"
      onToggle={e => { if (e.currentTarget.open) refresh(); }}>
      <summary className="cursor-pointer py-3 font-medium">
        Projects and CSV {changed && <span className="text-[var(--accent)]">· Unsaved changes</span>}
      </summary>
      <div className="mb-5 grid items-start gap-6 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <label className="block">Project name
            <input className={field} maxLength={60} value={name} onChange={e => setName(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="button primary disabled:opacity-50" disabled={!name.trim()} onClick={save}>Save project</button>
            <button className="button secondary" onClick={() => replace(initial, "Support messages")}>Reset examples</button>
          </div>
          <p className="text-sm text-[var(--muted)]">Save the classes, examples and test message in this browser. Change the name to save a copy. Reopening a trained project retrains it locally.</p>
          {names.map(title => (
            <div key={title} className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2">
              <button className="min-h-11 text-left underline underline-offset-4" onClick={() => {
                try { replace(readProject(title), title); }
                catch { setNote("Cannot open this project. Your current edits are unchanged."); }
              }}>Open {title}</button>
              <button className="button secondary" aria-label={"Delete " + title} onClick={() => {
                if (!confirm("Delete “" + title + "” from this browser?")) return;
                try {
                  localStorage.removeItem(prefix + title);
                  if (name.trim() === title) setSaved("");
                  refresh();
                  setNote("Deleted the saved copy. The editor is unchanged.");
                } catch { setNote("Could not delete this project."); }
              }}>Delete</button>
            </div>
          ))}
        </div>
        <div className="min-w-0 space-y-3">
          <h2 className="text-lg font-medium">Training data</h2>
          <p>Use two columns named <code>class</code> and <code>message</code>. Include at least two classes with two distinct messages each.</p>
          <div className="flex flex-wrap gap-2">
            <input ref={picker} type="file" hidden accept=".csv,text/csv" onChange={e => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void upload(file);
            }} />
            <button className="button secondary" onClick={() => picker.current?.click()}>Import CSV</button>
            <button className="button secondary" onClick={download}>Export CSV</button>
          </div>
          <p className="text-sm text-[var(--muted)]">One message per line · 50 classes · 5,000 messages · 512 KB maximum. Export the starter examples for a template.</p>
        </div>
      </div>
      <p role="status" className="mb-4 text-[var(--accent)]">{note}</p>
    </details>
  );
}
