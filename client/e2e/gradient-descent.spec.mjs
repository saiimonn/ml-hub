import { test, expect } from "@playwright/test";

test("change rate, see overshoot and restart descent", async ({ page }) => {
  await page.goto("/models/gradient-descent");
  const button = name => page.getByRole("button", { name, exact: true });
  const loss = page.locator("dd").nth(1);
  const initial = Number(await loss.innerText());
  await button("Step").click();
  await expect(loss).not.toHaveText(String(initial));
  expect(Number(await loss.innerText())).toBeLessThan(initial);
  await button("Reset").click();
  await button("0.30").click();
  await button("Step").click();
  await button("Step").click();
  await expect(page.getByRole("status")).toContainText("Outside the plot");
  await button("Reset").click();
  await button("Top view").click();
  await expect(button("3D view")).toBeVisible();
  await button("0.10").click();
  await button("Start descent").click();
  await expect(page.locator("dd").first()).not.toHaveText("0");
  await button("Pause").click();
  await expect(button("Resume")).toBeEnabled();
  expect(await page.pageErrors()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
