import { test, expect } from "@playwright/test";

test("KNN responds to distance, K, keyboard moves, placement and reset", async ({ page }) => {
  await page.goto("/models/knn");
  const status = page.getByRole("status");
  const metric = page.getByRole("combobox", { name: "Distance" });
  const k = page.getByRole("combobox", { name: "K", exact: true });
  const x = page.getByRole("slider", { name: "Query X" });
  await expect(status).toContainText("Class A wins");
  await metric.selectOption("Manhattan");
  await expect(status).toContainText("Class B wins");
  await metric.selectOption("Euclidean");
  await k.selectOption("2");
  await expect(status).toContainText("Tied vote");
  await expect(page.getByRole("row")).toHaveCount(3);
  await x.press("ArrowRight");
  await expect(x).toHaveValue("51");
  await page.getByRole("img", { name: /Decision regions with/ }).click({ position: { x: 10, y: 10 } });
  await expect(x).not.toHaveValue("51");
  await page.getByRole("button", { name: "Reset example" }).click();
  await expect(x).toHaveValue("50");
  await expect(k).toHaveValue("5");
  await expect(status).toContainText("Class A wins");
  await page.getByText("How it works and when to use it").click();
  await expect(page.getByRole("heading", { name: "Limitations" })).toBeVisible();
  expect(await page.pageErrors()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(0);
});
