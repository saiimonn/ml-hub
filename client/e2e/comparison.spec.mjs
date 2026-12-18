import { test, expect } from "@playwright/test";

test("paired classifiers share coordinates, data and reset state", async ({ page }) => {
  await page.goto("/models/algorithm-comparison");
  const button = name => page.getByRole("button", { name, exact: true });
  const select = (name, label) => page.getByRole("combobox", { name, exact: true }).selectOption({ label });
  const maps = page.getByRole("img", { name: /predicts/ });
  await expect(maps).toHaveCount(2);
  await button("Find disagreement").click();
  await expect(page.getByText(/Models disagree · [AB] vs [AB] at/)).toBeVisible();
  const labels = await maps.evaluateAll(nodes => nodes.map(n => n.getAttribute("aria-label").split("predicts ")[1]));
  expect(labels[0][0]).not.toBe(labels[1][0]);
  expect(labels[0].slice(1)).toBe(labels[1].slice(1));
  await select("Second model", "K-nearest neighbors");
  await select("Second neighbors", "5");
  await expect(button("Identical maps")).toBeDisabled();
  await select("Second model", "Random forest");
  await select("Dataset", "XOR");
  await button("New sample").click();
  await expect(page.getByText(/Sample 2 · 64 training · 16 test/)).toBeVisible();
  await page.getByRole("slider", { name: "Query X" }).press("ArrowRight");
  for (const map of await maps.all()) await expect(map).toHaveAttribute("aria-label", /at \(51, 50\)/);
  await maps.first().click({ position: { x: 35, y: 35 } });
  const coordinates = await maps.evaluateAll(nodes => nodes.map(n => n.getAttribute("aria-label").split(" at ")[1]));
  expect(coordinates[0]).toEqual(coordinates[1]);
  expect(coordinates[0]).not.toEqual("(51, 50)");
  await page.getByText("Use your own CSV").click();
  const file = page.getByLabel("Import CSV");
  await expect(file).toBeEnabled();
  const upload = text => file.setInputFiles({
    name: "sample.csv", mimeType: "text/csv", buffer: Buffer.from(text),
  });
  await upload("x,y,label\n" + Array.from({ length: 8 }, (_, i) => [i, i, i < 4 ? "A" : "B"].join(",")).join("\n"));
  await expect(page.getByText("CSV · 6 training · 2 test")).toBeVisible();
  await upload("x,y\n10,20");
  await expect(page.getByRole("alert").filter({ hasText: /header/ })).toBeVisible();
  await expect(page.getByText("CSV · 6 training · 2 test")).toBeVisible();
  await button("Reset comparison").click();
  await expect(page.getByText(/Sample 1 · 64 training · 16 test/)).toBeVisible();
  await expect(page.getByText(/Use the CSV header/)).toHaveCount(0);
  await expect(button("Find disagreement")).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
