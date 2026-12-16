import { test, expect } from "@playwright/test";

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});

test("train and follow a changing decision path", async ({ page }) => {
  await page.goto("/models/decision-tree");
  await page.getByRole("button", { name: "Train tree" }).click();
  const prediction = page.getByRole("region", { name: "Prediction" });
  const status = prediction.getByRole("status");
  await expect(status).toHaveText("Outdoors");
  await expect(prediction.getByRole("listitem")).toHaveCount(2);
  await prediction
    .getByRole("combobox", { name: "Outlook" })
    .selectOption("Rain");
  await expect(status).toHaveText("Indoors");
  await prediction.getByRole("spinbutton", { name: /Temperature/ }).fill("12");
  await expect(prediction.getByRole("listitem")).toHaveCount(1);
  await page.getByRole("combobox", { name: "Max depth" }).selectOption("1");
  await expect(status).toHaveCount(0);
});

test("train on an uploaded CSV and change the target column", async ({
  page,
}) => {
  await page.goto("/models/decision-tree");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "trips.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Ride,Distance\nWalk,1\nWalk,2\nCycle,8\nCycle,9"),
    });
  await expect(page.getByRole("heading", { name: "trips.csv" })).toBeVisible();
  await page
    .getByRole("combobox", { name: "Target" })
    .selectOption({ label: "Ride" });
  await page.getByRole("button", { name: "Train tree" }).click();
  const status = page
    .getByRole("region", { name: "Prediction" })
    .getByRole("status");
  await expect(status).toHaveText("Walk");
  await page.getByRole("spinbutton", { name: "Distance" }).fill("10");
  await expect(status).toHaveText("Cycle");
  await expect(page.getByText(/No test score/)).toBeVisible();
  await page.getByText(/Preview rows/).click();
});
