import { test, expect } from "@playwright/test";

test("step, pause and regroup edited points in K-means", async ({ page }) => {
  await page.goto("/models/k-means");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const select = (name) => page.getByRole("combobox", { name, exact: true });
  const phase = page.locator("main dd").last();
  const inertia = page.locator("main dd").nth(1);
  await expect(button("Run")).toBeInViewport();
  await button("Step").click();
  await expect(phase).toHaveText("assigned");
  const score = Number(await inertia.innerText());
  await button("Step").click();
  await expect(phase).toHaveText("moved");
  expect(Number(await inertia.innerText())).toBeLessThan(score);
  await button("Run").click();
  await button("Pause").click();
  await expect(button("Step")).toBeEnabled();
  await select("Groups (K)").selectOption("4");
  await expect(phase).toHaveText("ready");
  await select("Speed").selectOption("4");
  await button("Run").click();
  await expect(phase).toHaveText("converged");
  await expect(button("Run")).toBeDisabled();
  await button("Reset").click();
  await expect(inertia).toHaveText("—");
  const x = page.getByRole("spinbutton", { name: "X", exact: true });
  const y = page.getByRole("spinbutton", { name: "Y", exact: true });
  const point = select("Point");
  const before = await point.locator("option").count();
  await x.fill("9");
  await y.fill("99");
  await button("Add point").click();
  await expect(point.locator("option")).toHaveCount(before + 1);
  await point.selectOption(String(before - 1));
  await expect(y).toHaveValue("99");
  await x.fill("11");
  await button("Save point").click();
  await point.selectOption(String(before - 1));
  await expect(x).toHaveValue("11");
  await button("Remove").click();
  await expect(point.locator("option")).toHaveCount(before);
  expect((await page.pageErrors()).map((e) => e.message)).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});

test("editing the map stops playback and resetting preserves the speed", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("/models/k-means");
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const speed = page.getByRole("combobox", { name: "Speed" });
  const phase = page.locator("main dd").last();

  await expect(speed).toHaveValue("1");
  await speed.selectOption("0.5");
  await button("Run").click();
  await expect(button("Step")).toBeDisabled();
  await page.clock.runFor(1200);
  await expect(phase).toHaveText("ready");
  await speed.selectOption("4");
  await page.clock.runFor(300);
  await expect(phase).toHaveText("assigned");
  await button("Use map").click();
  await page.clock.runFor(2200);
  await expect(phase).toHaveText("assigned");
  await button("Run").click();
  await expect(button("Use map")).toBeVisible();
  await button("Reset").click();
  await page.clock.runFor(1000);
  await expect(phase).toHaveText("ready");
  await expect(speed).toHaveValue("4");
  await expect(button("Step")).toBeEnabled();
  expect(await page.pageErrors()).toEqual([]);
});
