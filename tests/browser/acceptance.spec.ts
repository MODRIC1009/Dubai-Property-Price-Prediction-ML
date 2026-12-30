import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = ["/", "/explore", "/insights", "/research", "/research/activity", "/guide", "/rentals", "/market",
  "/market/abu-dhabi", "/market/ajman", "/market/sharjah", "/market/fujairah", "/market/housing-support",
  "/valuation", "/calculator", "/match", "/saved",
  "/compare?ids=dubai-marina,yas-island", "/methodology", "/communities/al-ain"];

for (const route of routes) {
  test(`accessible page and responsive layout: ${route}`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    await testInfo.attach("accessibility", {
      body: JSON.stringify({ url: page.url(), violations: result.violations, incomplete: result.incomplete }, null, 2),
      contentType: "application/json",
    });
    expect(result.violations.map(v => ({ id: v.id, targets: v.nodes.slice(0, 5).map(n => n.target), count: v.nodes.length }))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("filter, save two communities, persist and compare", async ({ page }) => {
  await page.goto("/explore");
  await page.getByLabel("Filter by emirate").selectOption("dubai");
  await page.getByLabel("Search communities").fill("Dubai Marina");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Save community", exact: true }).click();
  await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Filter by emirate").selectOption("abu-dhabi");
  await page.getByLabel("Search communities").fill("Yas Island");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Save community", exact: true }).click();
  await page.goto("/saved");
  await page.reload();
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByRole("link", { name: "Compare 2 saved communities" }).click();
  await expect(page.getByRole("columnheader", { name: /Dubai Marina/ })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: /Yas Island/ })).toBeVisible();
});

test("calculator rejects invalid inputs and recovers", async ({ page }) => {
  await page.goto("/calculator");
  const price = page.getByLabel(/Purchase price/);
  await price.fill("0");
  await expect(page.locator("main").getByRole("alert")).toContainText("Enter valid values");
  await page.getByRole("button", { name: "Reset calculator assumptions" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
  await expect(page.getByText("MONTHLY MORTGAGE PAYMENT", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Rent vs buy", exact: true }).click();
  await expect(page.getByText("BUYER NET WEALTH ADVANTAGE AT EXIT", { exact: true })).toBeVisible();
});

test("keyboard skip link reaches main content", async ({ page }) => {
  await page.goto("/explore");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("mobile navigation traps focus and restores it on Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile drawer is absent on desktop.");
  await page.goto("/explore");
  const open = page.getByRole("button", { name: "Open navigation", exact: true });
  await open.click();
  await expect(open).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Close navigation", exact: true })).toBeFocused();
  const drawer = page.locator("#atlas-navigation");
  const links = drawer.locator("a[href],button");
  await links.last().focus();
  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(links.last()).toBeFocused();
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await expect(open).toHaveAttribute("aria-expanded", "false");
});

test("evidence guide answers coverage, abstains and clears", async ({ page }) => {
  await page.goto("/guide");
  await page.getByRole("button", { name: "Which emirates have data?", exact: true }).click();
  await expect(page.getByRole("region", { name: "Guide answers" })).toContainText("still missing");
  await page.getByLabel("Your question").fill("Tomorrow's lottery numbers");
  await page.getByRole("button", { name: "Find answers", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("No supported answer");
  await page.getByRole("button", { name: "Clear question", exact: true }).click();
  await expect(page.getByLabel("Your question")).toHaveValue("");
  await expect(page.getByRole("region", { name: "Guide answers" })).toHaveCount(0);
});


test("property research offers working tools instead of a valuation form", async ({ page }) => {
  await page.goto("/valuation");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Property valuations are not included.");
  await expect(page.locator("main form")).toHaveCount(0);
  await page.getByRole("link", { name: "Build a cost scenario", exact: true }).click();
  await expect(page).toHaveURL(/\/calculator$/);
});


test("investment stress controls update results and export a CSV", async ({ page }) => {
  await page.goto("/calculator");
  const panel = page.locator(".stress-panel");
  await expect(panel.getByRole("heading", { name: "Stress-test your investment" })).toBeVisible();
  const before = await panel.locator(".stress-summary").innerText();
  const rentSlider = page.getByLabel("Stress rent change", { exact: true });
  await rentSlider.focus();
  await rentSlider.press("Home");
  for (let step = 0; step < 4; step++) await rentSlider.press("ArrowRight");
  await expect(panel.locator(".stress-summary")).not.toHaveText(before);
  const download = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Download sensitivity CSV" }).click();
  expect((await download).suggestedFilename()).toBe("atlas-sensitivity.csv");
  await panel.getByRole("button", { name: "Reset stress assumptions" }).click();
  await expect(page.getByLabel("Stress rent change", { exact: true })).toHaveValue("-10");
});

test("community photo failure preserves attribution and regional context", async ({ page }) => {
  await page.route(/^https:\/\/(?:thumb|upload)\.wikimedia\.org\//, route => route.abort());
  await page.goto("/communities/jvc");
  const photo = page.locator(".photo-hero");
  await expect(photo.getByText("Regional context", {exact:true})).toBeVisible();
  await expect(photo.locator("figcaption")).toContainText("not Jumeirah Village Circle");
  await expect(photo.locator(".photo-unavailable")).toBeVisible();
  await photo.getByText("Photo credit", {exact:true}).click();
  await expect(photo.getByRole("link", {name:"Original image"})).toBeVisible();
});
