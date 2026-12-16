"use client";

import { useEffect, useRef, useState } from "react";
import { blank, exportProject, importProject, type Project } from "./project";
import {
  listProjects,
  openProjects,
  readProject,
  writeProject,
  type Summary,
} from "./storage";
import Classifier from "./classifier";
import "./classifier.css";

export default function Workspace() {
  const [project, setProject] = useState<Project>();
  const [list, setList] = useState<Summary[]>([]);
  const [status, setStatus] = useState<"saving" | "saved" | "failed">("saved");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [projectsOpen, setProjectsOpen] = useState(false);
  const db = useRef<IDBDatabase | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const latest = useRef(0);

  useEffect(() => {
    let closed = false;
    async function load() {
      try {
        const connection = await openProjects();
        if (closed) return connection.close();
        db.current = connection;
        const items = await listProjects(connection);
        const active = items.length
          ? await readProject(connection, items[0].id)
          : blank();
        if (closed) return;
        setList(items);
        setProject(active);
      } catch {
        if (closed) return;
        setStatus("failed");
        setProject(blank());
      }
    }
    void load();
    return () => {
      closed = true;
      db.current?.close();
      db.current = null;
    };
  }, []);

  function save(next: Project, remove?: string) {
    const revision = ++latest.current;
    const current = { ...next, savedAt: Date.now() };
    setProject(current);
    setError("");
    if (!db.current) return setStatus("failed");
    setStatus("saving");
    writeProject(db.current, current, remove)
      .then(() => {
        const { id, name, savedAt } = current;
        setList((items) => [
          { id, name, savedAt },
          ...items.filter((item) => item.id !== id && item.id !== remove),
        ]);
        if (latest.current === revision) setStatus("saved");
      })
      .catch(() => {
        if (latest.current === revision) {
          setStatus("failed");
          if (remove) setError("Couldn’t delete the saved project.");
        }
      });
  }

  async function change(
    action: "new" | "delete" | "open" | "import",
    id?: string,
    zip?: File,
  ) {
    if (!project) return;
    if (
      status === "failed" &&
      !confirm("Your changes haven’t been saved. Continue without a backup?")
    )
      return;
    if (
      action === "delete" &&
      !confirm("Delete this project and its training photos from this browser?")
    )
      return;
    setBusy(action === "import" ? "Checking project…" : "Opening project…");
    setError("");
    try {
      const target =
        action === "delete" ? list.find((p) => p.id !== project.id)?.id : id;
      if (action === "delete" && !target) {
        await writeProject(db.current!, null, project.id);
        setList([]);
        setProject(blank());
        setStatus("saved");
        return;
      }
      const next = zip
        ? await importProject(zip)
        : target
          ? await readProject(db.current!, target)
          : blank();
      if (action === "new" || action === "import") {
        const name = next.name || "Untitled project";
        let suffix = 2;
        while (list.some((item) => item.name === next.name)) {
          const ending = ` (${suffix++})`;
          next.name = name.slice(0, 80 - ending.length) + ending;
        }
      }
      save(next, action === "delete" ? project.id : undefined);
    } catch {
      setError(
        zip
          ? "Couldn’t open this ZIP. Choose an ML Hub project export (up to 64 MB), not a model-only ZIP."
          : "Couldn’t open the saved project. Reload and try again.",
      );
    } finally {
      setBusy("");
    }
  }

  if (!project) return <p role="status">Opening projects…</p>;
  const saving = status === "saving";
  return (
    <fieldset className="classifier" disabled={!!busy}>
      <section
        aria-label="Project controls"
        className="mb-4 space-y-2 border-b border-neutral-300 pb-4 lg:mb-8 lg:space-y-3 lg:pb-5 dark:border-neutral-700"
      >
        <div className="flex items-center gap-2 lg:gap-3">
          <input
            aria-label="Project name"
            placeholder="Project name"
            maxLength={80}
            value={project.name}
            onChange={(e) => save({ ...project, name: e.target.value })}
          />
          <button
            className="lg:hidden"
            aria-controls="project-actions"
            aria-expanded={projectsOpen}
            onClick={() => setProjectsOpen(!projectsOpen)}
          >
            Projects {projectsOpen ? "−" : "+"}
          </button>
          <div
            id="project-actions"
            className={
              projectsOpen
                ? "flex w-full flex-wrap gap-2 lg:contents"
                : "hidden lg:contents"
            }
          >
            <select
              aria-label="Saved projects"
              value=""
              className="max-w-52 rounded-lg border border-neutral-400 bg-background px-3 py-3"
              disabled={saving || !list.length}
              onChange={(e) => change("open", e.target.value)}
            >
              <option value="" disabled>
                Saved projects ({list.length})
              </option>
              {list.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === project.id}>
                  {p.name || "Untitled"} · {new Date(p.savedAt).toLocaleString()}
                </option>
              ))}
            </select>
            <button disabled={saving} onClick={() => change("new")}>
              New project
            </button>
            <input
              ref={file}
              hidden
              type="file"
              accept=".zip,application/zip"
              onChange={(e) => {
                const zip = e.target.files?.[0];
                e.target.value = "";
                if (zip) void change("import", undefined, zip);
              }}
            />
            <button disabled={saving} onClick={() => file.current?.click()}>
              Import project
            </button>
            <button
              onClick={() => {
                try {
                  exportProject(project);
                } catch {
                  setError("Couldn’t export. Projects must be under 64 MB.");
                }
              }}
            >
              Export project
            </button>
            <button
              disabled={saving || !list.some((p) => p.id === project.id)}
              onClick={() => change("delete")}
            >
              Delete
            </button>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span role="status">
            {busy ||
              (saving
                ? "Saving…"
                : status === "failed"
                  ? "Autosave unavailable. Export a ZIP before leaving."
                  : list.some((p) => p.id === project.id)
                    ? "Saved in this browser"
                    : "Changes save in this browser")}
          </span>
          <p className={projectsOpen ? "" : "hidden lg:block"}>
            Project ZIPs include training photos.
          </p>
        </div>
        {error && <div role="alert">{error}</div>}
      </section>
      <Classifier
        key={project.id}
        project={project}
        onChange={save}
        busy={busy}
        onBusy={setBusy}
      />
    </fieldset>
  );
}
