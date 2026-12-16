import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";

export type Group = { id: number; name: string; samples: string[] };
export type Model = { json: Uint8Array; weights: Uint8Array };
export type Project = {
  id: string;
  name: string;
  groups: Group[];
  model?: Model;
  savedAt: number;
};

export const settings = {
  mobilenet: { version: 1, alpha: 0.5 },
  epochs: 20,
} as const;
export const limit = 100;
export const group = (id: number): Group => ({
  id,
  name: `Class ${id}`,
  samples: [],
});
export function blank(): Project {
  return {
    id: crypto.randomUUID(),
    name: "Untitled project",
    groups: [group(1), group(2)],
    savedAt: Date.now(),
  };
}

function download(files: Record<string, Uint8Array>, name: string) {
  const bytes = zipSync(files, { level: 0 });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
  );
  link.download = name + ".zip";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

function modelFiles(model: Model) {
  return { "model.json": model.json, "weights.bin": model.weights };
}

export function exportModel(model: Model) {
  download(modelFiles(model), "ml-hub-classifier");
}

const prefix = "data:image/jpeg;base64,";
const maxBytes = 64 * 1024 * 1024;

export function exportProject(project: Project) {
  const files: Record<string, Uint8Array> = {};
  const classes = project.groups.map(({ name, samples }, i) => {
    samples.forEach((sample, j) => {
      files[`images/${i + 1}/${j + 1}.jpg`] = Uint8Array.from(
        atob(sample.slice(prefix.length)),
        (c) => c.charCodeAt(0),
      );
    });
    return { name, count: samples.length };
  });
  files["project.json"] = strToU8(
    JSON.stringify(
      {
        version: 1,
        name: project.name,
        settings,
        classes,
        trained: !!project.model,
      },
      null,
      2,
    ),
  );
  if (project.model) {
    for (const [key, bytes] of Object.entries(modelFiles(project.model)))
      files["model/" + key] = bytes;
  }
  if (Object.values(files).reduce((n, f) => n + f.length, 0) > maxBytes)
    throw new Error("Project exceeds 64 MB");
  download(
    files,
    project.name.trim().replace(/[^a-z0-9_-]+/gi, "-") || "ml-hub-project",
  );
}

function check(valid: unknown): asserts valid {
  if (!valid) throw new Error("Invalid ML Hub project");
}

async function jpeg(bytes: Uint8Array) {
  check(bytes && bytes[0] === 255 && bytes[1] === 216);
  const image = await createImageBitmap(
    new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }),
  );
  const square = image.width === 224 && image.height === 224;
  image.close();
  check(square);
  let data = "";
  for (let i = 0; i < bytes.length; i += 8192)
    data += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return prefix + btoa(data);
}

export async function importProject(file: File): Promise<Project> {
  check(file.size <= maxBytes + 1024 * 1024);
  let total = 0;
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(entry) {
      total += entry.originalSize;
      check(total <= maxBytes);
      return /^(project\.json|model\/(model\.json|weights\.bin)|images\/\d+\/\d+\.jpg)$/.test(
        entry.name,
      );
    },
  });
  check(files["project.json"]);
  const info = JSON.parse(strFromU8(files["project.json"]));
  check(
    info.version === 1 &&
      typeof info.trained === "boolean" &&
      typeof info.name === "string" &&
      info.name.length <= 80,
  );
  check(
    info.settings?.epochs === settings.epochs &&
      info.settings.mobilenet?.version === settings.mobilenet.version &&
      info.settings.mobilenet.alpha === settings.mobilenet.alpha,
  );
  check(Array.isArray(info.classes) && info.classes.length >= 2);
  const project = blank();
  project.name = info.name;
  project.groups = [];
  for (const [index, item] of info.classes.entries()) {
    check(
      typeof item.name === "string" &&
        item.name.length <= 40 &&
        Number.isInteger(item.count) &&
        item.count >= 0 &&
        item.count <= limit,
    );
    const samples: string[] = [];
    for (let i = 1; i <= item.count; i++)
      samples.push(await jpeg(files[`images/${index + 1}/${i}.jpg`]));
    project.groups.push({ id: index + 1, name: item.name, samples });
  }
  if (info.trained) {
    const json = files["model/model.json"],
      weights = files["model/weights.bin"];
    const definition = JSON.parse(strFromU8(json));
    const metadata = definition.userDefinedMetadata;
    const layers = definition.modelTopology?.config?.layers;
    const count = project.groups.length;
    check(
      layers?.length === 1 &&
        layers[0].class_name === "Dense" &&
        layers[0].config.units === count &&
        layers[0].config.activation === "softmax",
    );
    const manifest = definition.weightsManifest;
    check(
      manifest?.length === 1 &&
        manifest[0].paths?.length === 1 &&
        manifest[0].paths[0] === "weights.bin",
    );
    const specs = manifest[0].weights;
    check(
      specs?.length === 2 &&
        specs[0].dtype === "float32" &&
        specs[1].dtype === "float32",
    );
    check(
      JSON.stringify(specs[0].shape) === JSON.stringify([512, count]) &&
        JSON.stringify(specs[1].shape) === JSON.stringify([count]),
    );
    const labels = project.groups.map((g) => g.name.trim());
    check(
      labels.every(Boolean) &&
        new Set(labels.map((n) => n.toLowerCase())).size === labels.length,
    );
    check(project.groups.every((g) => g.samples.length >= 2));
    check(
      JSON.stringify(metadata.labels) === JSON.stringify(labels) &&
        metadata.mobilenet.version === settings.mobilenet.version &&
        metadata.mobilenet.alpha === settings.mobilenet.alpha,
    );
    check(
      weights.length === 513 * 4 * labels.length &&
        new Float32Array(weights.slice().buffer).every(Number.isFinite),
    );
    project.model = { json, weights };
  }
  return project;
}
