import type { Project } from "./project";

export type Summary = Pick<Project, "id" | "name" | "savedAt">;

export function openProjects() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("ml-hub-classifier", 1);
    request.onupgradeneeded = () => {
      const projects = request.result.createObjectStore("projects", {
        keyPath: "id",
      });
      projects.createIndex("summary", ["savedAt", "name"]);
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

// Only read the project names and timestamps until a project is selected.
export function listProjects(db: IDBDatabase) {
  return new Promise<Summary[]>((resolve, reject) => {
    const result: Summary[] = [];
    const request = db
      .transaction("projects")
      .objectStore("projects")
      .index("summary")
      .openKeyCursor(null, "prev");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return resolve(result);
      const [savedAt, name] = cursor.key as [number, string];
      result.push({ savedAt, name, id: String(cursor.primaryKey) });
      cursor.continue();
    };
  });
}

export function readProject(db: IDBDatabase, id: string) {
  return new Promise<Project>((resolve, reject) => {
    const request = db.transaction("projects").objectStore("projects").get(id);
    request.onerror = () => reject(request.error);
    request.onsuccess = () =>
      request.result
        ? resolve(request.result)
        : reject(new Error("Missing project"));
  });
}

export function writeProject(
  db: IDBDatabase,
  project: Project | null,
  remove?: string,
) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("projects", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    const store = tx.objectStore("projects");
    if (project) store.put(project);
    if (remove) store.delete(remove);
  });
}
