// Exercise the public frontend path with a synthetic RGB image.
import assert from "node:assert/strict";

const origin = process.argv[2] ?? "http://localhost:3000";
const pixels = new Uint8Array(96 * 96 * 3);
for (let i = 0; i < pixels.length; i += 3) {
  pixels[i] = (i / 3) % 96 < 48 ? 255 : 0;
  pixels[i + 1] = Math.floor(i / 288) * 2;
}
const image = new Blob(["P6\n96 96\n255\n", pixels], {
  type: "image/x-portable-pixmap",
});

for (const id of ["edge-detector", "color-analyzer", "color-detector"]) {
  const url = new URL("/api/models/" + id, origin);
  const details = await fetch(url, { signal: AbortSignal.timeout(15000) });
  assert.equal(details.status, 200, id + " metadata");
  assert.equal((await details.json()).id, id);
  const body = new FormData();
  body.set("file", image, "gradient.ppm");
  if (id === "color-detector") body.set("data", "#ff0000");
  const response = await fetch(url + "/infer", {
    method: "POST",
    body,
    signal: AbortSignal.timeout(45000),
  });
  assert.equal(response.status, 200, id + " inference");
  const { output } = await response.json();
  if (id === "edge-detector") assert.ok(output.preview && output.edge_ratio > 0);
  if (id === "color-analyzer") assert.ok(output.colors.length > 0);
  if (id === "color-detector") {
    assert.equal(output.color_detected, "#FF0000");
    assert.ok(output.annotated_image);
  }
  console.log(id, "metadata and inference passed");
}
