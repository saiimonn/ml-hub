import { test } from "node:test";
import assert from "node:assert/strict";
import { algorithms, catalog, viewLink, views } from "../app/features/models-page/catalog.ts";

test("every guided algorithm is reachable by input under Visualize", () => {
  const all = catalog("all").models;
  assert.equal(new Set(all.map(model => model.id)).size, all.length);
  for (const { id, inputs } of algorithms) {
    const view = catalog("visualize", inputs[0]);
    assert.equal(view.input, inputs[0]);
    assert.ok(view.models.some(model => model.id === id));
    assert.equal(view.includeServer, false);
  }
});

test("task changes retain compatible input filters", () => {
  assert.equal(viewLink("trainable", "Text"), "/models/trainable?input=Text");
  assert.equal(viewLink("visualize", "Camera"), "/models/visualize");
  assert.equal(viewLink("all", "Sketch"), "/models?input=Sketch");
});

test("text tools work without the analysis server and are filtered by task", () => {
  const text = catalog("all", "Text");
  assert.equal(text.includeServer, false);
  assert.deepEqual(text.models.map(m => m.id).sort(), ["embedding-explorer", "sentiment-analysis", "text-classifier"]);
  assert.equal(catalog("trainable", "Text").models[0].id, "text-classifier");
  assert.deepEqual(catalog("analytical", "Text").models.map(m => m.id).sort(), ["embedding-explorer", "sentiment-analysis"]);
  assert.equal(catalog("visualize", "Sketch").models[0].href, "/models/digit-recognition#network");
});

test("the new inputs lead to local labs with both training and visualization", () => {
  for (const [input, id] of [["Audio", "audio-classifier"], ["CSV", "decision-tree"], ["Points", "network-playground"]]) {
    for (const view of ["trainable", "visualize"]) {
      assert.ok(catalog(view, input).models.some(model => model.id === id));
      assert.equal(catalog(view, input).includeServer, false);
    }
  }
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
