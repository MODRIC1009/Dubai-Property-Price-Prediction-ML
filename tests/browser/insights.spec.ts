import { test, expect } from "@playwright/test";
test("research and portfolio workflows", async ({ page }) => {
  await page.goto("/insights");
  await page.getByLabel("Search registered areas").fill("business bay");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page
    .getByRole("combobox", { name: /Evaluation/ })
    .selectOption("spatial");
  await expect(page.getByText(/6,896 test rows/)).toBeVisible();
  await page
    .getByRole("combobox", { name: /Number of groups/ })
    .selectOption("3");
  await expect(page.getByText(/Group 4/)).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.goto("/research");
  await page.getByText("Run research experiment", { exact: true }).click();
  await expect(page.getByText("What shaped this estimate?")).toBeVisible();
  await page.goto("/calculator");
  const add = page.getByText("Add property to portfolio");
  await add.click();
  await add.click();
  await page.getByText("Remove #1").click();
  const download = page.waitForEvent("download");
  await page.getByText("Download portfolio PDF").click();
  const pdf = await download;
  expect(await pdf.failure()).toBeNull();
  const bytes = await (
    await import("node:fs/promises")
  ).readFile(await pdf.path());
  const parsed = await (await import("pdf-lib")).PDFDocument.load(bytes);
  expect(parsed.getPageCount()).toBe(1);
});
