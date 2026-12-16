// Generates prototype/og-card.png (1200x630) from the real computed UN WPP 2024 data.
// Run from the repo root or e2e/: `node e2e/scripts/generate-og-card.mjs`
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const dataJs = await readFile(resolve(repoRoot, "prototype/data.js"), "utf8");
const jsonStart = dataJs.indexOf("{");
const jsonEnd = dataJs.lastIndexOf("}");
const data = JSON.parse(dataJs.slice(jsonStart, jsonEnd + 1));

const iso2 = "CO";
const year = "1950";
const c = data.countries[iso2].cohorts[year];
const last = c.l.length - 1;
const lo = c.l[last];
const hi = c.h[last];
const lo100 = Math.round(lo / 10);
const hi100 = Math.round(hi / 10);
const fmt = (n) => new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(n);

const cols = 25;
const rows = 4;
let dots = "";
for (let i = 0; i < 100; i += 1) {
  let cls = "departed";
  if (i === Math.floor(lo100 * 0.42)) cls = "subject";
  else if (i < lo100) cls = "alive";
  else if (i < hi100) cls = "uncertain";
  dots += `<i class="${cls}"></i>`;
}

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #fafafa; color: #09090b;
         font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
  .card { width: 1200px; height: 630px; padding: 52px 64px 44px; display: grid; grid-template-rows: auto 1fr auto; gap: 28px; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .brand { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 34px; font-weight: 700; letter-spacing: -0.01em; }
  .chips { display: flex; gap: 10px; }
  .chip { display: inline-block; padding: 8px 16px; border-radius: 999px; background: #f4f4f5; border: 1px solid #e4e4e7;
          color: #52525b; font-size: 17px; font-weight: 600; }
  .main { display: grid; grid-template-columns: 1.08fr 1fr; gap: 48px; align-items: center; }
  h1 { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 52px; line-height: 1.08; letter-spacing: -0.02em; font-weight: 700; }
  .answer { margin-top: 24px; font-size: 22px; line-height: 1.35; color: #3f3f46; max-width: 30em; }
  .answer strong { color: #0f766e; }
  .panel { background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; box-shadow: 0 1px 2px rgba(9,9,11,.05), 0 8px 24px -18px rgba(9,9,11,.14); padding: 26px 26px 22px; }
  .dots { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 8px; }
  .dots i { display: block; aspect-ratio: 1; border-radius: 50%; }
  .dots .alive { background: #0f766e; }
  .dots .subject { background: #b45309; box-shadow: 0 0 0 3px #ffffff, 0 0 0 5px #b45309; transform: scale(1.15); }
  .dots .uncertain { background: #d9f0ed; border: 2px dashed #5e9b97; }
  .dots .departed { background: #d4d4d8; }
  .legend { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 18px; font-size: 16px; color: #52525b; }
  .legend span { display: inline-flex; align-items: center; gap: 7px; }
  .key { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
  .key.alive { background: #0f766e; } .key.departed { background: #d4d4d8; }
  .key.uncertain { border: 2px dashed #5e9b97; } .key.subject { background: #b45309; }
  .foot { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e4e4e7; padding-top: 20px;
           font-size: 18px; color: #52525b; }
  .foot strong { color: #09090b; }
</style></head><body><div class="card">
  <div class="top">
    <div class="brand">Seguimos aquí</div>
    <div class="chips"><span class="chip">Datos a ${data.vintage.reference_year}</span><span class="chip">Vista previa · UN WPP 2024</span></div>
  </div>
  <div class="main">
    <div>
      <h1>¿Cuántos de tu generación siguen aquí hoy?</h1>
      <p class="answer">De cada 1.000 personas nacidas en <strong>Colombia</strong> en <strong>1950</strong>, entre <strong>${fmt(lo)} y ${fmt(hi)}</strong> siguen aquí en ${data.vintage.reference_year}.</p>
    </div>
    <div class="panel">
      <div class="dots">${dots}</div>
      <div class="legend">
        <span><i class="key subject"></i>Tú</span>
        <span><i class="key alive"></i>Siguen aquí</span>
        <span><i class="key uncertain"></i>Rango incierto</span>
        <span><i class="key departed"></i>Ya partieron</span>
      </div>
    </div>
  </div>
  <div class="foot">
    <span><strong>Explora tu propia generación</strong> · 10 países · ES / PT / EN</span>
    <span>Sin cuentas, cookies ni rastreadores</span>
  </div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: resolve(repoRoot, "prototype/og-card.png"), type: "png" });
await browser.close();
console.log(`Wrote prototype/og-card.png (${lo}–${hi} per 1,000, ${iso2} ${year})`);
