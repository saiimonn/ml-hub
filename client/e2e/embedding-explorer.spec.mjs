import { expect, test } from "@playwright/test";

test("semantic search updates the ranking and highlights the selected sentence", async ({ page }) => {
  await page.goto("/models/embedding-explorer");
  await page.getByRole("button", { name: "Sweet dessert" }).click();
  await expect(page.getByText(/Selected · Bake a chocolate cake/)).toBeVisible();
  await page.getByRole("button", { name: "Show all 18" }).click();
  await page.getByRole("button", { name: /Practice guitar chords/ }).click();
  await expect(page.getByText(/Selected · Practice guitar chords/)).toBeVisible();
  await page.getByRole("searchbox").fill("qwertyx");
  await expect(page.getByRole("status")).toContainText("No familiar words");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.pageErrors()).toEqual([]);
});
