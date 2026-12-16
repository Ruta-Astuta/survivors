import { test as base, expect } from "@playwright/test";

/**
 * Fail a test on uncaught page errors or console.error output — a broken handler
 * or missing translation key often leaves the DOM looking fine while a section stays dead.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });
    await use(page);
    expect(errors, `Unexpected browser errors:\n${errors.join("\n")}`).toEqual([]);
  },
});

export { expect };
