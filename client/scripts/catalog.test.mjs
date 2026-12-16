import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, viewLink, views } from "../app/features/models-page/catalog.ts";

test("task changes retain compatible input filters", () => {
  assert.equal(viewLink("trainable", "Text"), "/models/trainable?input=Text");
  assert.equal(viewLink("visualize", "Camera"), "/models/visualize");
  assert.equal(viewLink("all", "Sketch"), "/models?input=Sketch");
});

test("text tools work without the analysis server and are filtered by task", () => {
  const text = catalog("all", "Text");
  assert.equal(text.includeServer, false);
  assert.deepEqual(text.models.map(m => m.id), ["sentiment-analysis", "text-classifier"]);
  assert.equal(catalog("trainable", "Text").models[0].id, "text-classifier");
  assert.equal(catalog("analytical", "Text").models[0].id, "sentiment-analysis");
  assert.equal(catalog("visualize", "Sketch").models[0].href, "/models/digit-recognition#network");
});

test("each offered filter has a local preview, even during outages", () => {
  for (const view of Object.keys(views)) {
    for (const input of catalog(view).inputs) {
      const { models } = catalog(view, input);
      assert.ok(models.length);
      assert.ok(models.every(m => m.inputs.includes(input)));
    }
  }
  assert.equal(catalog("analytical", "Camera").includeServer, true);
  assert.equal(catalog("trainable", "Photo").includeServer, false);
  assert.equal(catalog("visualize", "Camera").input, "");
});
