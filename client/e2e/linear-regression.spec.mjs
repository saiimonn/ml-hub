import { test, expect } from "@playwright/test";

test("an outlier shifts the line and removing it restores the prediction", async ({ page }) => {
  await page.goto("/models/linear-regression");
  const button = name => page.getByRole("button", { name, exact: true });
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
