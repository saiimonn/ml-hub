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

test("speed changes reschedule descent and reset cancels a pending step", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("/models/gradient-descent");
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  const button = name => page.getByRole("button", { name, exact: true });
  const speed = page.getByRole("combobox", { name: "Speed" });
  const steps = page.locator("main dd").first();

  await expect(speed).toHaveValue("350");
  await speed.selectOption({ label: "Slow" });
  await button("Start descent").click();
  await expect(button("Step")).toBeDisabled();
  await page.clock.runFor(400);
  await expect(steps).toHaveText("0");
  await speed.selectOption({ label: "Fast" });
  await page.clock.runFor(100);
  await expect(steps).toHaveText("1");
  await button("Pause").click();
  await page.clock.runFor(1000);
  await expect(steps).toHaveText("1");
  await button("Resume").click();
  await button("Reset").click();
  await page.clock.runFor(1000);
  await expect(steps).toHaveText("0");
  await expect(speed).toHaveValue("90");
  await expect(button("Start descent")).toBeEnabled();
  expect(await page.pageErrors()).toEqual([]);
});
