import { test, expect } from "./fixtures";

test.describe("Seguimos aquí preview", () => {
  test("@smoke loads cleanly with real computed answer and metadata", async ({ page }) => {
    await page.goto("/?lang=es");
    await expect(page).toHaveTitle(/Seguimos aquí/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /supervivencia|cuántas personas/i);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Seguimos aquí/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og-card\.png/);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "favicon.svg");
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");

    await expect(page.locator("#main-question")).toContainText("¿cuántas siguen aquí hoy?");
    await expect(page.locator("#cohort-headline")).toContainText("De cada 1.000 personas nacidas en Colombia en 1950");
    await expect(page.locator("#cohort-headline")).toContainText(/entre \d+ y \d+ siguen aquí en 2026/);

    // No "A y B" placeholder should be visible for a computed default view.
    await expect(page.locator("#cohort-subline")).toContainText("llegaron a cumplir 5 años");
    await expect.poll(() => page.url()).toContain("c=CO");
    await expect.poll(() => page.url()).toContain("y=1950");

    // Static social/favicon/style-swatch assets must exist (no broken preview cards or pickers).
    const og = await page.request.get("/og-card.png");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
    const fav = await page.request.get("/favicon.svg");
    expect(fav.status()).toBe(200);
    for (const gif of ["/style-claude.gif", "/style-linear.gif", "/style-shadcn.gif"]) {
      const resp = await page.request.get(gif);
      expect(resp.status()).toBe(200);
      expect(resp.headers()["content-type"]).toContain("image/gif");
    }
    for (const png of ["/style-claude-static.png", "/style-linear-static.png", "/style-shadcn-static.png", "/brand-logo-static.png"]) {
      const resp = await page.request.get(png);
      expect(resp.status()).toBe(200);
      expect(resp.headers()["content-type"]).toContain("image/png");
    }
    const logoGif = await page.request.get("/brand-logo.gif");
    expect(logoGif.status()).toBe(200);
    expect(logoGif.headers()["content-type"]).toContain("image/gif");
    const sitemap = await page.request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(sitemap.headers()["content-type"]).toMatch(/xml/);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain("https://ruta-astuta.github.io/survivors/?lang=es");
    expect(sitemapText).toContain('hreflang="pt"');
    expect(sitemapText).toContain('hreflang="x-default"');
    const robots = await page.request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Sitemap: https://ruta-astuta.github.io/survivors/sitemap.xml");
    await expect(page.locator("#canonical-link")).toHaveAttribute("href", /\?lang=es$/);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
    const brandColor = await page.locator("#brand-title").evaluate((el) => getComputedStyle(el).color);
    expect(brandColor).toBe("rgb(20, 20, 19)");
    await expect(page.locator("#footer-gate-note")).toContainText("Gate S");
    await expect(page.locator("#footer-gate-note")).toContainText("pendiente");
    await expect(page.locator("#footer-experimental-note")).toContainText("Spike B");
    await expect(page.locator("#footer-experimental-note")).toContainText("experimental");
    await expect(page.locator("#footer-experimental-note")).toContainText("pendiente");
  });

  test("language switch translates dynamic UI and dialogs", async ({ page }) => {
    await page.goto("/?lang=pt");
    await expect(page.locator("#main-question")).toContainText("quantas continuam aqui hoje");
    await expect(page.locator("#open-sources-link")).toContainText("Prévia");

    await page.locator('[data-lang="en"]').click();
    await expect(page.locator("#main-question")).toContainText("how many are still here today");
    await expect(page.locator("#open-sources-link")).toContainText("Preview");
    await expect(page.locator("#tab-widget")).toHaveText("Create a shareable card");

    // Dialog body + title must follow the active language too.
    await page.locator("#open-provenance-btn").click();
    await expect(page.locator("#sources-dialog")).toBeVisible();
    await expect(page.locator("#dialog-title")).toHaveText("Sources, certainty and limits of this preview");
    await expect(page.locator("#dialog-body")).toContainText("Exact formula (Lexis diagonal)");
    await page.locator("#close-dialog-btn").click();

    // Family tab static labels and placeholders.
    await page.locator("#tab-family").click();
    await expect(page.locator("#family-intro")).toContainText("Place up to 6 people");
    await expect(page.locator("#fam-label")).toHaveAttribute("placeholder", "e.g. Mom, Grandma");
    await expect(page.locator("#fam-add-btn")).toHaveText("Add person");
  });

  test("country, year bounds and Colombia backcast state work", async ({ page }) => {
    await page.goto("/?lang=es&c=BR&y=1960");
    await expect(page.locator("#cohort-headline")).toContainText("Brasil en 1960");
    const slider = page.locator("#birth-year-range");
    await expect(slider).toHaveAttribute("min", "1950");
    await expect(page.locator("#preset-1938")).toBeHidden();

    await page.locator('#country-quick-row button', { hasText: "Colombia" }).click();
    await expect(page.locator("#preset-1938")).toBeVisible();
    await expect(slider).toHaveAttribute("min", "1935");
    await page.locator("#preset-1938").click();
    await expect(page.locator("#cohort-headline")).toContainText("Colombia en 1938");
    await expect(page.locator("#cohort-headline")).toContainText(/entre \d+ y \d+ siguen aquí/);
    await expect(page.locator("#birth-year-out")).toHaveText("1938");
    await expect(page.locator("#age-chip")).toContainText("88 años en 2026");

    // Moving to a country without pre-1950 data clamps back to 1950 and hides 1938.
    await page.locator('#country-quick-row button', { hasText: "Japón" }).click();
    await expect(page.locator("#birth-year-out")).toHaveText("1950");
    await expect(page.locator("#preset-1938")).toBeHidden();
  });

  test("region roadmap note is non-interactive and no Phase 2 placeholder chips appear", async ({ page }) => {
    await page.goto("/?lang=es&c=CO");
    const regionBar = page.locator("#region-bar");
    await expect(regionBar).toBeVisible();
    await expect(page.locator("#region-roadmap-note")).toContainText("Antioquia");
    await expect(page.locator("#region-bar button")).toHaveCount(0);
    await expect(page.locator("#region-bar-label")).toHaveText("Regiones próximamente:");
  });

  test("share bar exposes WhatsApp/Telegram/copy link with current view state", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/?lang=es");
    await page.locator("#share-result-btn").click();
    await expect(page.locator("#share-result-bar")).toBeVisible();
    const wa = await page.locator("#res-share-wa").getAttribute("href");
    const tg = await page.locator("#res-share-tg").getAttribute("href");
    expect(wa).toContain("https://wa.me/?text=");
    expect(decodeURIComponent(wa || "")).toContain("Colombia en 1950");
    expect(decodeURIComponent(wa || "")).toContain("y=1950");
    expect(tg).toContain("https://t.me/share/url?url=");
    expect(decodeURIComponent(tg || "")).toContain("c=CO");

    await page.locator("#res-share-copy").click();
    await expect(page.locator("#res-share-toast")).toHaveText("Enlace copiado");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("c=CO");
    expect(copied).toContain("y=1950");
    expect(copied).toContain("lang=es");

    // Usage-data hooks record the share interaction in the zero-PII local monitor summary.
    const summary = await page.evaluate(() => (window as any).SURVIVORS_MONITOR.summary());
    expect(summary.counts["share_result_opened"]).toBe(1);
    expect(summary.counts["share_channel_clicked:copy"]).toBe(1);

    // Reload the copied URL in a clean state: the view is restored.
    const fresh = await context.newPage();
    await fresh.goto(copied);
    await expect(fresh.locator("#cohort-headline")).toContainText("Colombia en 1950");
  });

  test("unsupported country search shows honest GitHub links (no email/fake vote)", async ({ page }) => {
    await page.goto("/?lang=es");
    const input = page.locator("#place-search");
    await input.fill("Perú");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator('#search-results [role="option"]').first()).toBeVisible();
    await input.press("ArrowDown");
    await input.press("Enter");

    const sheet = page.locator("#request-sheet");
    await expect(sheet).toBeVisible();
    await expect(page.locator("#request-title")).toHaveText("Aún no hemos compilado este país");
    await expect(page.locator("#req-github-link")).toHaveAttribute("href", /github\.com\/Ruta-Astuta\/survivors\/issues\/new\?template=feature_request\.yml/);
    await expect(page.locator("#req-github-link")).toHaveAttribute("rel", /noopener/);
    await expect(page.locator("#req-csv-link")).toHaveAttribute("href", /country_submission_schema\.md/);
    await expect(sheet.locator('input[type="email"]')).toHaveCount(0);
    await expect(sheet).not.toContainText("Votar");
    await page.locator("#close-request-btn").click();
    await expect(sheet).toBeHidden();
  });

  test("feedback triggers stay quiet by default and open via header / usability mode", async ({ page }) => {
    await page.goto("/?lang=es");
    await expect(page.locator("#fb-btn-map")).toBeHidden();
    await expect(page.locator("#header-feedback-btn")).toBeVisible();
    await page.locator("#header-feedback-btn").click();
    await expect(page.locator("#feedback-dialog")).toBeVisible();
    await expect(page.locator("#fb-dialog-title")).toHaveText("Tu opinión mejora este prototipo");
    await expect(page.locator("#fb-surface-badge")).toContainText("Sección: Comentario general");
    await page.locator("#close-fb-btn").click();

    await page.goto("/?lang=es&usability=1&variants=1");
    await expect(page.locator("#fb-btn-map")).toBeVisible();
    await expect(page.locator("#variants-bar")).toBeVisible();
    await expect(page.locator("#variants-title-lbl")).toHaveText("Panel de pruebas");
  });

  test("tabs support arrow-key navigation and panels swap", async ({ page }) => {
    await page.goto("/?lang=es");
    await page.locator("#tab-compare").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#tab-family")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#panel-family")).toBeVisible();
    await expect(page.locator("#panel-compare")).toBeHidden();
    await page.keyboard.press("End");
    await expect(page.locator("#tab-widget")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#panel-widget")).toBeVisible();
  });

  test("three GIF-only style buttons switch Claude (warm paper), Linear (dark SaaS) and shadcn (zinc)", async ({ page }) => {
    await page.goto("/?lang=es");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "claude");
    const claude = page.locator("#btn-theme-claude");
    const linear = page.locator("#btn-theme-linear");
    const shadcn = page.locator("#btn-theme-shadcn");

    // No visible words in the style picker — just small animated colour GIFs with accessible names.
    for (const btn of [claude, linear, shadcn]) await expect(btn).toHaveText("");
    await expect(claude.locator("img")).toHaveAttribute("src", "style-claude.gif");
    await expect(linear.locator("img")).toHaveAttribute("src", "style-linear.gif");
    await expect(shadcn.locator("img")).toHaveAttribute("src", "style-shadcn.gif");
    await expect(claude).toHaveAttribute("aria-label", /Claude/);
    await expect(linear).toHaveAttribute("aria-label", /Linear/);
    await expect(shadcn).toHaveAttribute("aria-label", /shadcn/);
    for (const btn of [claude, linear, shadcn]) {
      await expect.poll(() => btn.locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }

    // Claude (default light): warm paper, serif display, dark primary.
    expect(await page.locator(".crowd-panel > .canvas-wrap").evaluate((el) => getComputedStyle(el).borderRadius)).toBe("9.5px");
    expect(await page.locator("#brand-title").evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Georgia");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(250, 249, 245)");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).toBe("none");
    expect(await page.locator('meta[name="theme-color"]').getAttribute("content")).toBe("#faf9f5");

    await linear.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "linear");
    await expect(linear).toHaveAttribute("aria-pressed", "true");
    await expect(shadcn).toHaveAttribute("aria-pressed", "false");
    const fill = await page.locator("#world-atlas .map-country[aria-pressed='true']").evaluate((el) => getComputedStyle(el).fill);
    expect(fill).toMatch(/^rgb\(/);
    expect(fill).not.toBe("rgb(0, 0, 0)");
    // Subtle ambient glow on the dark SaaS background.
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).toContain("radial-gradient");
    expect(await page.locator('meta[name="theme-color"]').getAttribute("content")).toBe("#08090a");

    // Canvas crowd should paint visible pixels (1,000-dot default) in either style.
    const painted = await page.locator("#crowd-canvas").evaluate((canvas) => {
      const ctx = canvas.getContext("2d");
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let n = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n += 1;
      return n;
    });
    expect(painted).toBeGreaterThan(5000);

    await shadcn.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "shadcn");
    await expect(shadcn).toHaveAttribute("aria-pressed", "true");
    await claude.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "claude");
    await expect(claude).toHaveAttribute("aria-pressed", "true");
  });

  test("interactive card creator → recipient player localizes and reveals", async ({ page }) => {
    await page.goto("/?lang=pt");
    await page.locator("#tab-widget").click();
    await page.locator("#wc-country").selectOption("BR");
    await page.locator("#wc-year").fill("1980");
    await page.locator("#wc-to").fill("Ana");
    await page.locator("#wc-msg").fill("Quantos continuam?");
    await page.locator("#wc-preview-btn").click();

    await expect(page.locator("#widget-player-stage")).toBeVisible();
    await expect(page.locator("#wp-question")).toContainText("Brasil em 1980");
    await expect(page.locator("#wp-greeting")).toContainText("Olá Ana");
    await expect(page.locator("#wp-disclosure")).toContainText("não deste site");
    await page.locator("#wp-reveal-btn").click();
    await expect(page.locator("#wp-verdict")).toContainText(/1\.000/);
    await expect(page.locator("#wp-bar-real-lbl")).toHaveText("Faixa real (ONU WPP 2024)");
  });

  test("timeline hover tooltip shows computed scrubbed values and projection tag", async ({ page }) => {
    await page.goto("/?lang=es&c=CO&y=1950");
    const svg = page.locator("#timeline-svg");
    await svg.scrollIntoViewIfNeeded();
    const box = await svg.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;
    const tip = page.locator("#timeline-tooltip");

    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await expect(tip).toBeVisible();
    await expect(tip).toContainText(/\(\d+ años\): entre \d+ y \d+ de cada 1\.000/);
    await expect(tip).not.toContainText("A y B");

    // Near the right edge (today, 2026) the computed cell is a UN projection and says so.
    await page.mouse.move(box.x + box.width * 0.93, box.y + box.height * 0.5);
    await expect(tip).toContainText("Proyección ONU · WPP 2024");

    await page.mouse.move(box.x - 30, box.y - 30);
    await expect(tip).toBeHidden();
  });

  test("shadow-card styling adapts per style (Claude paper vs shadcn subtle border vs Linear hairline+glow)", async ({ page }) => {
    await page.goto("/?lang=es");
    await page.locator("#tab-family").click();
    const card = page.locator(".wa-card");
    await expect(card).toBeVisible();
    await expect(card).toHaveClass(/shadow-card/);
    const claudeCard = await card.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: cs.borderRightWidth, radius: cs.borderRadius, shadow: cs.boxShadow };
    });
    expect(claudeCard.border).toBe("1px");
    expect(claudeCard.radius).toBe("9.5px");
    expect(claudeCard.shadow).not.toBe("none");

    await page.locator("#btn-theme-shadcn").click();
    const shadcnCard = await card.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: cs.borderRightWidth, radius: cs.borderRadius, shadow: cs.boxShadow };
    });
    expect(shadcnCard.border).toBe("1px");
    expect(shadcnCard.radius).toBe("10px");
    expect(shadcnCard.shadow).not.toBe("none");

    await page.locator("#btn-theme-linear").click();
    const linearCard = await card.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { border: cs.borderRightWidth, radius: cs.borderRadius, shadow: cs.boxShadow };
    });
    expect(linearCard.border).toBe("1px");
    expect(linearCard.radius).toBe("8px");
    expect(linearCard.shadow).not.toBe("none");
  });

  test("family view supports optional death year with marker, hash round-trip and usage event", async ({ page, context }) => {
    await page.goto("/?lang=es&c=CO");
    await page.locator("#tab-family").click();
    await page.locator("#fam-label").fill("Abuelo");
    await page.locator("#fam-year").fill("1950");
    await page.locator("#fam-death-year").fill("2018");
    await page.locator("#fam-add-btn").click();

    await expect(page.locator("#family-chips")).toContainText("Abuelo · 1950–2018");
    await expect(page.locator("#family-svg")).toContainText("Abuelo †2018");
    await expect(page.locator("#family-svg circle")).toHaveCount(1);

    // Invalid death year (before birth) is rejected by the form validation without adding a member.
    await page.locator("#fam-label").fill("Inválido");
    await page.locator("#fam-year").fill("1980");
    await page.locator("#fam-death-year").fill("1970");
    await page.locator("#fam-add-btn").click();
    await expect(page.locator("#family-chips")).not.toContainText("Inválido");
    const msg = await page.locator("#fam-death-year").evaluate((el: HTMLInputElement) => el.validationMessage);
    expect(msg.length).toBeGreaterThan(0);

    // Copy link -> #f=v1 payload carries the optional death year; opening it restores the member.
    await page.locator("#copy-family-link").click();
    await page.waitForFunction(() => window.location.hash.startsWith("#f=v1&"));
    const shared = await page.evaluate(() => window.location.href);
    expect(decodeURIComponent(shared)).toContain("Abuelo,1950,CO,2018");

    const summary = await page.evaluate(() => (window as any).SURVIVORS_MONITOR.summary());
    expect(summary.counts["family_member_added_with_death_year"]).toBe(1);

    const fresh = await context.newPage();
    await fresh.goto(shared);
    await expect(fresh.locator("#receiver-banner")).toBeVisible();
    await expect(fresh.locator("#family-chips")).toContainText("Abuelo · 1950–2018");
    await expect(fresh.locator("#family-svg")).toContainText("Abuelo †2018");
    await fresh.close();
  });

  test("Colombia family view allows 1899+ literature estimates with dashed pre-1950 segment", async ({ page, context }) => {
    await page.goto("/?lang=es&c=CO");
    await page.locator("#tab-family").click();
    const yearInput = page.locator("#fam-year");
    await expect(yearInput).toHaveAttribute("min", "1899");
    await expect(page.locator("#family-estimate-note")).toContainText("desde 1899");
    await expect(page.locator("#family-estimate-note")).toContainText("1950");

    // 1898 is below the family floor and rejected by native validation.
    await page.locator("#fam-label").fill("Bisabuelo");
    await yearInput.fill("1898");
    await page.locator("#fam-add-btn").click();
    await expect(page.locator("#family-chips")).not.toContainText("Bisabuelo");

    // A 1905 Colombian birth is accepted; its pre-1950 curve segment is dashed.
    await yearInput.fill("1905");
    await page.locator("#fam-add-btn").click();
    await expect(page.locator("#family-chips")).toContainText("Bisabuelo · 1905 · Colombia");
    await expect(page.locator("#family-svg")).toContainText("Bisabuelo");
    await expect(page.locator("#family-svg path[stroke-dasharray]").first()).toBeVisible();
    expect(await page.locator("#family-svg path[stroke-dasharray]").count()).toBeGreaterThan(0);

    // Shared #f=v1 link round-trips the 1905 birth year and dashed segment.
    await page.locator("#copy-family-link").click();
    await page.waitForFunction(() => window.location.hash.startsWith("#f=v1&"));
    const shared = await page.evaluate(() => window.location.href);
    expect(decodeURIComponent(shared)).toContain("Bisabuelo,1905,CO");
    const fresh = await context.newPage();
    await fresh.goto(shared);
    await expect(fresh.locator("#family-chips")).toContainText("Bisabuelo · 1905 · Colombia");
    expect(await fresh.locator("#family-svg path[stroke-dasharray]").count()).toBeGreaterThan(0);
    await fresh.close();

    // Non-Colombian countries keep the 1950 floor and clamp 1905 to 1950.
    await yearInput.fill("1905");
    await page.locator("#fam-country").selectOption("BR");
    await expect(yearInput).toHaveAttribute("min", "1950");
    await expect(yearInput).toHaveValue("1950");
  });

  test("Colombia timeline play expands slower and reveals historical highlights as the years advance", async ({ page }) => {
    await page.goto("/?lang=es&c=CO&y=1950");
    const timelinePanel = page.locator("#timeline-panel");
    const highlights = page.locator("#timeline-highlights");
    await expect(highlights).toBeHidden();

    await page.locator("#play-timeline-btn").click();
    await expect(page.locator("#play-timeline-btn")).toHaveText("Pausar");
    await expect(timelinePanel).toHaveClass(/is-expanded/);
    await expect(page.locator("#timeline-svg")).toHaveAttribute("viewBox", "0 0 560 318");
    await expect(highlights).toBeVisible();
    await expect(highlights).toHaveClass(/is-expanded/);
    await expect(page.locator("#timeline-highlights-title")).toContainText("Contexto histórico");
    await expect(page.locator("#timeline-highlights-list .timeline-event")).toHaveCount(7);
    await expect(page.locator("#timeline-highlights-list .timeline-event.is-visible")).toHaveCount(1);
    await expect(page.locator("#timeline-highlights-list .timeline-event.is-visible")).toContainText("Bogotazo");

    // Pause, then scrub to age 35 (1985): 1948, 1960 and 1985 are now visible highlights.
    await page.locator("#play-timeline-btn").click();
    await page.locator("#age-scrubber").evaluate((el: HTMLInputElement) => {
      el.value = "35";
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect(page.locator("#timeline-highlights-list .timeline-event.is-visible")).toHaveCount(3);
    await expect(page.locator("#timeline-highlights-list .timeline-event.is-visible", { hasText: "Tragedia de Armero" })).toBeVisible();

    // Non-Colombia countries keep the compact timeline for now (pilot scope).
    await page.goto("/?lang=es&c=BR&y=1950");
    await page.locator("#play-timeline-btn").click();
    await expect(page.locator("#timeline-highlights")).toBeHidden();
    await expect(page.locator("#timeline-panel")).not.toHaveClass(/is-expanded/);
  });

  test("notables rail uses the 98 human-approved peers (living + deceased) and hides under 21", async ({ page }) => {
    await page.goto("/?lang=es&c=CO&y=1950");
    await page.locator("#tab-notables").click();
    await expect(page.locator("#notables-policy")).toContainText("98 pares");
    await expect(page.locator("#living-list")).toContainText("Carolina Barco");
    await expect(page.locator("#deceased-list")).toContainText("Ricardo Londoño");
    // Old illustrative-only sample peers are no longer shown.
    await expect(page.locator("#panel-notables")).not.toContainText("Laura Restrepo");
    // Under-21 cohorts hide the rail with the calm explanation.
    await page.goto("/?lang=es&c=CO&y=2010");
    await page.locator("#tab-notables").click();
    await expect(page.locator("#notables-under21")).toBeVisible();
    await expect(page.locator("#notables-groups")).toBeHidden();
  });

  test("history mind map shows sourced pilot events, collapse and event drilldown", async ({ page }) => {
    await page.goto("/?lang=es&c=CO&y=1950");
    await page.locator("#tab-history").click();
    await expect(page.locator("#tab-history")).toHaveAttribute("aria-selected", "true");
    const map = page.locator("#history-mindmap");
    await expect(map).toBeVisible();
    await expect(map.locator(".mm-root")).toContainText("Colombia · 1950");
    await expect(map.locator(".mm-cat")).toHaveCount(3);
    await expect(map.locator(".mm-event")).toHaveCount(7);
    await expect(page.locator("#history-note")).toContainText("Muestra editorial piloto");

    await map.locator(".mm-event", { hasText: "Bogotazo" }).click();
    const detail = page.locator("#history-detail");
    await expect(detail).toBeVisible();
    await expect(detail.locator("h4")).toHaveText("Bogotazo");
    await expect(detail.locator(".history-detail-meta")).toContainText("1948 · Política · Antes de que nacieras (1948)");
    await expect(detail.locator('a[href*="wikipedia.org/wiki/Bogotazo"]')).toHaveAttribute("rel", /noopener noreferrer/);
    await expect(detail.locator("a")).toHaveAttribute("target", "_blank");

    // Drilldown: collapsing a branch hides its event nodes; the accessible list keeps all events.
    await map.locator('.mm-cat[data-cat="politics"]').click();
    await expect(map.locator('.mm-event[data-cat="politics"]')).toHaveCount(0);
    await expect(map.locator('.mm-cat[data-cat="politics"]')).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#history-list")).toContainText("Tragedia de Armero");

    const summary = await page.evaluate(() => (window as any).SURVIVORS_MONITOR.summary());
    expect(summary.counts["history_event_opened:co-1948-bogotazo"]).toBe(1);
    expect(summary.counts["history_category_toggled:politics"]).toBe(1);
    expect(summary.counts["tab_opened:history"]).toBe(1);
  });

  test("history mind map falls back to global pilot events for other countries", async ({ page }) => {
    await page.goto("/?lang=en&c=BR");
    await page.locator("#tab-history").click();
    await expect(page.locator("#history-mindmap .mm-root")).toContainText("Brazil · 1950");
    await expect(page.locator("#history-note")).toContainText("only global events");
    await expect(page.locator("#history-mindmap .mm-cat")).toHaveCount(1);
    await expect(page.locator("#history-mindmap .mm-event")).toHaveCount(2);
    await expect(page.locator("#history-mindmap .mm-event", { hasText: "COVID-19 pandemic" })).toBeVisible();
  });

  test("prefers-reduced-motion removes entrance animations while keeping canvas output", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/?lang=es");
    await expect(page.locator("#cohort-headline")).toContainText("Colombia en 1950");
    const animName = await page.locator(".cohort-stage").evaluate((el) => getComputedStyle(el).animationName);
    expect(animName).toBe("none");
    // Wordless style swatches also stop animating: the <picture> source swaps to static PNG frames.
    const swatchSrc = await page.locator("#btn-theme-linear img").evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(swatchSrc).toContain("style-linear-static.png");
    const claudeSwatchSrc = await page.locator("#btn-theme-claude img").evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(claudeSwatchSrc).toContain("style-claude-static.png");
    const logoSrc = await page.locator(".brand-logo img").evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(logoSrc).toContain("brand-logo-static.png");
    const painted = await page.locator("#crowd-canvas").evaluate((canvas) => {
      const ctx = canvas.getContext("2d");
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let n = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n += 1;
      return n;
    });
    expect(painted).toBeGreaterThan(5000);
    expect(errors).toEqual([]);
    await context.close();
  });
});
