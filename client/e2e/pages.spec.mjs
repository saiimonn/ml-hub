import { test, expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

// The catalog assertion below makes adding a model without a smoke check fail.
const models = {
  "algorithm-comparison": ["Algorithm comparison", "Find disagreement"],
  "random-forest": ["Random forest", "Resample trees"],
  "k-means": ["K-means clustering", "Run"],
  "knn": ["K-nearest neighbors", "Reset example"],
  "linear-regression": ["Linear regression", "Add outlier"],
  "gradient-descent": ["Gradient descent", "Start descent"],
  "network-playground": ["Neural network playground", "Start training"],
  "audio-classifier": ["Audio classifier", "Train model"],
  "decision-tree": ["Decision tree", "Train tree"],
  "embedding-explorer": ["Embedding explorer", "Sweet dessert"],
  "sentiment-analysis": ["Sentiment analysis", "Write a review"],
  "text-classifier": ["Text classifier", "Train model"],
  "digit-recognition": ["Digit recognition", "Try digit 7"],
  "object-detection": ["Object detection", "Try car example"],
  "gesture-classifier": ["Gesture classifier", "Start camera"],
  "image-classifier": ["Image classifier", "Start camera"],
  "sign-language": ["ASL fingerspelling", "Start camera"],
  "edge-detector": ["Edge detector", "Run model"],
  "color-analyzer": ["Color analyzer", "Run model"],
  "color-detector": ["Color detector", "Start camera"],
};

const button = (page, name) => page.getByRole("button", { name, exact: true });

async function open(page, path, title) {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
}

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map(error => error.message)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0);
});

test("metadata and multipart inference through the frontend origin", async ({ baseURL }, info) => {
  test.skip(info.project.name !== "desktop", "One API check per run");
  test.setTimeout(200_000);
  await promisify(execFile)(process.execPath, ["scripts/check-analysis.mjs", baseURL]);
});

for (const [id, [title, control]] of Object.entries(models)) {
  test(id + " reaches a usable input", async ({ page }, info) => {
    await open(page, "/models/" + id, title);
    const action = button(page, control);
    await expect(action).toBeVisible();
    if (["algorithm-comparison", "random-forest", "k-means", "knn", "linear-regression", "gradient-descent"].includes(id)) {
      const guide = page.getByText("How it works and when to use it", { exact: true });
      await guide.click();
      for (const name of ["How it works", "Best uses", "Limitations", "Try this"]) {
        await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
      }
      await guide.click();
    }
    if (control === "Run model") {
      await expect(page.getByText("Choose a photo", { exact: false }).first()).toBeVisible();
      await expect(page.locator('input[type="file"]')).toBeEnabled();
    } else {
      await expect(action).toBeEnabled();
    }
    if (info.project.name !== "phone") return;
    if (id === "gesture-classifier") {
      await expect(action).toBeInViewport();
      const capture = button(page, "Capture pose").first();
      await expect(capture).toBeVisible();
      expect((await action.boundingBox()).y).toBeLessThan((await capture.boundingBox()).y);
    }
    if (id === "image-classifier") {
      await expect(action).toBeInViewport();
      await expect(button(page, "Upload photos").first()).toBeInViewport();
      const capture = button(page, "Capture frame").first();
      await expect(capture).toBeHidden();
      await action.click();
      await expect(capture).toBeEnabled();
      await capture.click();
      await expect(page.getByRole("button", { name: /^Remove photo 1 from/ })).toBeVisible();
      await button(page, "Stop camera").click();
      await expect(capture).toBeHidden();
    }
  });
}

test("home, catalog coverage and compatible filters", async ({ page }) => {
  await open(page, "/", "ML Hub");
  await page.getByRole("link", { name: "Explore models" }).click();
  await expect(page).toHaveURL(/\/models$/);
  const links = page.locator("main a:has(h2)");
  await expect(links).toHaveCount(Object.keys(models).length);
  expect(await links.evaluateAll(nodes => nodes.map(node => node.pathname).sort()))
    .toEqual(Object.keys(models).map(id => "/models/" + id).sort());
  await page.getByLabel("Filter by input").selectOption("Text");
  await expect(links).toHaveCount(3);
  for (const [label, path, titles] of [
    ["Explore", "analytical", ["Embedding explorer", "Sentiment analysis"]],
    ["Train", "trainable", ["Text classifier"]],
    ["Visualize", "visualize", ["Embedding explorer", "Sentiment analysis"]],
  ]) {
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL("/models/" + path + "?input=Text");
    await expect(links).toHaveCount(titles.length);
    for (const title of titles) await expect(links.filter({ hasText: title })).toHaveCount(1);
  }
  for (const [input, titles] of [
    ["Points", ["Algorithm comparison", "Neural network playground", "Linear regression", "K-means clustering", "K-nearest neighbors"]],
    ["CSV", ["Algorithm comparison", "Linear regression", "Decision tree", "Random forest"]],
    ["Parameters", ["Gradient descent"]],
    ["Audio", ["Audio classifier"]],
  ]) {
    await page.getByLabel("Filter by input").selectOption(input);
    await expect(links).toHaveCount(titles.length);
    for (const title of titles) await expect(links.getByRole("heading", { name: title, exact: true })).toHaveCount(1);
  }
});

test("outage preserves the sample and retry restores real analysis", async ({ page }) => {
  await open(page, "/playground", "Edge detector");
  await button(page, "Compare Car").click();
  await page.getByRole("slider").press("ArrowRight");
  const upload = page.getByRole("link", { name: "Use your photo" });
  await expect(upload).toHaveAttribute("href", "/models/edge-detector?sample=car&split=51");
  await page.route("**/api/models/edge-detector", route => route.fulfill({ status: 503 }));
  await upload.click();
  const retry = button(page, "Retry connection");
  await expect(retry).toBeVisible();
  await page.getByRole("link", { name: "Explore saved samples" }).click();
  await expect(button(page, "Compare Car")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("slider")).toHaveValue("51");
  await upload.click();
  await expect(retry).toBeVisible();
  await page.unroute("**/api/models/edge-detector");
  await retry.click();
  await page.locator('input[type="file"]').setInputFiles("public/examples/car.jpg");
  await button(page, "Run model").click();
  await expect(page.getByAltText("Edge detection result")).toBeVisible();
});

test("the visualizer follows a new digit", async ({ page }) => {
  await open(page, "/models/digit-recognition#network", "Digit recognition");
  await expect(page.getByText(/effect on digit 7/)).toBeVisible();
  await button(page, "Try digit 1").click();
  await expect(page.getByText(/effect on digit 1/)).toBeVisible();
  await button(page, "Show pixels").click();
  await expect(button(page, "Show sketch")).toBeVisible();
});

test("sentiment responds to edits and unknown vocabulary", async ({ page }) => {
  await open(page, "/models/sentiment-analysis", "Sentiment analysis");
  const result = page.getByRole("status");
  await expect(result).toContainText(/^Negative/);
  await button(page, "Remove “not”").click();
  await expect(result).toContainText(/^Positive/);
  await button(page, "Write a review").click();
  await page.getByRole("textbox", { name: "Your review" }).fill("purple violin");
  await expect(result).toContainText("No familiar words");
});

test("training and testing an unfamiliar message", async ({ page }) => {
  await open(page, "/models/text-classifier", "Text classifier");
  await button(page, "Train model").click();
  await expect(page.getByText("Closest class · Delivery")).toBeVisible();
  await page.getByRole("textbox", { name: "Test a message" }).fill("purple violin");
  await expect(page.getByText(/No words in common/)).toBeVisible();
});
