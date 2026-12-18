import { test, expect } from "@playwright/test";

test("an outlier shifts the line and removing it restores the prediction", async ({ page }) => {
  await page.goto("/models/linear-regression");
  const button = name => page.getByRole("button", { name, exact: true });
  await expect(page.getByLabel("Import CSV", { exact: true })).toBeEnabled();
  const result = page.getByRole("status");
  const initial = await result.innerText();
  await button("Add outlier").click();
  await expect(result).not.toHaveText(initial);
  await button("Remove").click();
  await expect(result).toHaveText(initial);
  await page.getByRole("combobox", { name: "Dataset" }).selectOption("Curved");
  await button("Hide residuals").click();
  await expect(button("Show residuals")).toBeVisible();
  await page.getByRole("slider", { name: "Input X" }).press("Home");
  await expect(page.getByText(/outside the observed range/)).toBeVisible();
  expect(await page.pageErrors()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});


const csv = (text, name = "points.csv") => ({
  name, mimeType: "text/csv", buffer: Buffer.from(text),
});

test("CSV import keeps the last valid dataset and reset restores it", async ({ page }) => {
  await page.goto("/models/linear-regression");
  const file = page.getByLabel("Import CSV", { exact: true });
  const result = page.getByRole("status");
  const dataset = page.getByRole("combobox", { name: "Dataset" });
  const reset = page.getByRole("button", { name: "Reset", exact: true });
  await expect(file).toBeEnabled();
  await file.setInputFiles(csv("x,y\n0,0\n100,100"));
  await expect(result).toHaveText("Predicted Y · 60.00");
  await expect(dataset).toHaveValue("Imported");
  await expect(page.getByRole("button", { name: "Remove" })).toBeDisabled();
  await file.setInputFiles(csv("a".repeat(65537)));
  await expect(page.getByRole("main").getByRole("alert")).toContainText("64 KB");
  await file.setInputFiles(csv("x,y\n0,\n100,15"));
  await expect(page.getByRole("main").getByRole("alert")).toContainText("record 2");
  await expect(result).toHaveText("Predicted Y · 60.00");
  await page.getByRole("button", { name: "Add outlier" }).click();
  await expect(result).not.toHaveText("Predicted Y · 60.00");
  await reset.click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await expect(result).toHaveText("Predicted Y · 60.00");
  await file.setInputFiles(csv("x,y\n" + "1,2\n".repeat(50)));
  await expect(result).toContainText("at least two different X values");
  await expect(page.getByRole("button", { name: "Add point" })).toBeDisabled();
  await dataset.selectOption("Falling");
  await expect(result).toContainText("Predicted Y");
  expect(await page.pageErrors()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("reset and newer files supersede pending reads", async ({ page }) => {
  await page.addInitScript(() => {
    const read = File.prototype.text;
    File.prototype.text = function () {
      if (this.name !== "slow.csv") return read.call(this);
      return new Promise(resolve => {
        window.finishRead = () => resolve("x,y\n0,100\n100,0");
      });
    };
  });
  await page.goto("/models/linear-regression");
  const file = page.getByLabel("Import CSV", { exact: true });
  const result = page.getByRole("status");
  await expect(file).toBeEnabled();
  const initial = await result.innerText();
  await file.setInputFiles(csv("", "slow.csv"));
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.evaluate(() => window.finishRead());
  await expect(result).toHaveText(initial);
  await file.setInputFiles(csv("", "slow.csv"));
  await file.setInputFiles(csv("x,y\n0,10\n100,10"));
  await expect(result).toHaveText("Predicted Y · 10.00");
  await page.evaluate(() => window.finishRead());
  await expect(result).toHaveText("Predicted Y · 10.00");
  expect(await page.pageErrors()).toEqual([]);
});

test.describe("before the lesson scripts load", () => {
  test.use({ javaScriptEnabled: false });
  test("the CSV picker cannot discard an early file selection", async ({ page }) => {
    await page.goto("/models/linear-regression");
    await expect(page.locator('input[type="file"][aria-label="Import CSV"]')).toBeDisabled();
  });
});
