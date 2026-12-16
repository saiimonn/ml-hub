import { test, expect } from "@playwright/test";

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((e) => e.message)).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});

test("weather changes votes and selected tree paths", async ({ page }) => {
  await page.goto("/models/random-forest");
  const result = page.getByRole("status");
  await expect(result).toHaveText("Outdoors · 8/9");
  const path = page.getByRole("region", { name: "Decision path" });
  await expect(path.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("combobox", { name: "Outlook" }).selectOption("Rain");
  await expect(result).toHaveText("Indoors · 8/9");
  await expect(path.getByRole("listitem")).toHaveCount(2);
  await page.getByRole("button", { name: /Tree 2 / }).click();
  await expect(path.getByRole("heading")).toContainText("Tree 2");
  await page.getByRole("combobox", { name: "Max depth" }).selectOption("1");
  await page
    .getByRole("combobox", { name: "Trees", exact: true })
    .selectOption("5");
  await page.getByRole("button", { name: "Resample trees" }).click();
  await expect(page.getByText("Seed 2", { exact: true })).toBeVisible();
  await expect(result).toContainText("/5");
  await page.getByText("Feature importance").click();
});

test("user table replaces the sample and blank numeric input clears the vote", async ({
  page,
}) => {
  await page.goto("/models/random-forest");
  await page.getByText(/Change data/).click();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "trips.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Ride,Distance\nWalk,1\nWalk,2\nCycle,8\nCycle,9"),
    });
  await expect(page.getByText(/trips.csv/)).toBeVisible();
  await page
    .getByRole("combobox", { name: "Target" })
    .selectOption({ label: "Ride" });
  const distance = page.getByRole("spinbutton", { name: "Distance" });
  await distance.fill("");
  await expect(page.getByRole("status")).toHaveCount(0);
  await distance.fill("9");
  await expect(page.getByRole("status")).toContainText("Cycle");
  await expect(page.getByText(/No test score/)).toBeVisible();
});
