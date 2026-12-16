import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

test.describe("Accessibility smoke (axe-core)", () => {
  for (const lang of ["es", "en", "pt"]) {
    test(`landing and result have no serious/critical axe violations (${lang})`, async ({ page }) => {
      // Axe checks the settled UI: reduced motion avoids scanning mid-entrance (opacity < 1 gives false contrast hits).
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator("#cohort-headline")).not.toBeEmpty();
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(blocking, JSON.stringify(blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })), null, 2)).toEqual([]);
    });
  }

  test("history mind map, family death-year form and styles stay axe-clean (es)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?lang=es&c=CO&y=1950");
    await page.locator("#tab-history").click();
    await page.locator(".mm-event", { hasText: "Tragedia de Armero" }).click();
    let results = await new AxeBuilder({ page }).analyze();
    let blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(blocking, JSON.stringify(blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })), null, 2)).toEqual([]);

    await page.locator("#tab-family").click();
    await page.locator("#fam-death-year").fill("2018");
    results = await new AxeBuilder({ page }).analyze();
    blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(blocking, JSON.stringify(blocking.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })), null, 2)).toEqual([]);
  });
});
