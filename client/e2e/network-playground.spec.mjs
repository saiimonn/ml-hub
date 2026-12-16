import { test, expect } from "@playwright/test";

test("train, pause and edit a point in the network playground", async ({
  page,
}) => {
  await page.goto("/models/network-playground");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const epoch = page.locator("dd").first();
  const loss = page.locator("dd").nth(1);
  await expect(button("Start training")).toBeInViewport();
  await page.getByRole("combobox", { name: "Dataset", exact: true }).selectOption("XOR");
  await page.getByRole("combobox", { name: "Hidden layers", exact: true }).selectOption("1");
  await page.getByRole("combobox", { name: "Neurons per layer", exact: true }).selectOption("8");
  await page.getByRole("combobox", { name: "Learning rate", exact: true }).selectOption("0.5");
  const start = await loss.innerText();
  await button("Step").click();
  await expect(epoch).toHaveText("1");
  await button("Resume").click();
  await expect(epoch).not.toHaveText("1");
  await button("Pause").click();
  await expect(loss).not.toHaveText(start);
  const paused = Number(await epoch.innerText());
  await button("Step").click();
  await expect(epoch).toHaveText(String(paused + 1));
  await button("Reset").click();
  await expect(loss).toHaveText(start);
  await button("Start training").click();
  await expect(epoch).not.toHaveText("0");
  await page.getByRole("spinbutton", { name: "X", exact: true }).fill("0.4");
  await page.getByRole("spinbutton", { name: "Y", exact: true }).fill("-0.8");
  await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("1");
  await button("Add point").click();
  await expect(epoch).toHaveText("0");
  await expect(page.getByText("65 points.", { exact: false })).toBeVisible();
  const point = page.getByRole("combobox", { name: "Point", exact: true });
  await point.selectOption("64");
  await page.getByRole("spinbutton", { name: "X", exact: true }).fill("-0.4");
  await button("Save point").click();
  await point.selectOption("64");
  await expect(page.getByRole("spinbutton", { name: "X", exact: true })).toHaveValue("-0.4");
  await button("Remove").click();
  await expect(page.getByText("64 points.", { exact: false })).toBeVisible();
  expect((await page.pageErrors()).map((e) => e.message)).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});
