import { test, expect } from "@playwright/test";

test("train with synthetic clips, compare pitches and invalidate stale results", async ({ page }, info) => {
  const button = name => page.getByRole("button", { name, exact: true });
  await page.goto("/models/audio-classifier");
  await expect(page.getByRole("heading", { name: "Audio classifier" })).toBeVisible();
  await button("Train model").click();
  await expect(page.getByText("Closest class · Low chime")).toBeVisible();
  await button("Try 870 Hz").click();
  await expect(page.getByText("Closest class · High chime")).toBeVisible();
  await page.getByRole("textbox", { name: "Class 2" }).fill("Bell");
  await expect(page.getByText("Closest class · High chime")).toHaveCount(0);
  await button("Train model").click();
  await expect(page.getByText("Closest class · Bell")).toBeVisible();
  await page.getByLabel("Audio file for test").setInputFiles({
    name: "broken.wav", mimeType: "audio/wav", buffer: Buffer.from("broken"),
  });
  await expect(page.getByRole("alert").filter({ hasText: "Couldn’t read" })).toBeVisible();
  await button("Try 195 Hz").click();
  await expect(page.getByText("Closest class · Low chime")).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Couldn’t read" })).toHaveCount(0);
  // Only the phone project uses Chromium's simulated media devices.
  if (info.project.name === "phone") {
    const record = button("Record 2 seconds for test");
    await record.click();
    await expect(page.getByText("Recording for 2 seconds…")).toBeVisible();
    await button("Cancel").click();
    await expect(record).toBeEnabled();
    await record.click();
    await expect(page.getByText("Recording", { exact: true })).toBeVisible();
    await expect(record).toBeEnabled();
  }
  expect(await page.pageErrors()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
