// Generates docs/assets/demo-scrub.gif — a short looping GIF of the real 1,000-dot crowd
// for Colombia 1950 as the timeline is scrubbed from birth to 2026, encoded with gifenc.
//   cd e2e && node scripts/generate-demo-gif.mjs
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import pngjs from "pngjs";
import gifenc from "gifenc";

const { PNG } = pngjs;
const { GIFEncoder, quantize, applyPalette } = gifenc;
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const outDir = resolve(repoRoot, "docs/assets");
const outFile = resolve(outDir, "demo-scrub.gif");
const PORT = Number(process.env.DEMO_GIF_PORT || 4191);
const TARGET_W = 420;
const FRAMES = 22;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(url) {
  for (let i = 0; i < 60; i += 1) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch (_) { /* retry */ }
    await wait(100);
  }
  throw new Error(`Local server did not start at ${url}`);
}

function downscaleNearest(png, targetW) {
  const scale = png.width / targetW;
  const w = targetW;
  const h = Math.max(1, Math.round(png.height / scale));
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    const sy = Math.min(png.height - 1, Math.floor(y * scale));
    for (let x = 0; x < w; x += 1) {
      const sx = Math.min(png.width - 1, Math.floor(x * scale));
      const si = (sy * png.width + sx) * 4;
      const di = (y * w + x) * 4;
      out[di] = png.data[si];
      out[di + 1] = png.data[si + 1];
      out[di + 2] = png.data[si + 2];
      out[di + 3] = 255;
    }
  }
  return { data: out, width: w, height: h };
}

const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "-d", resolve(repoRoot, "prototype")], { stdio: "ignore" });
let browser;
try {
  const base = `http://127.0.0.1:${PORT}`;
  await waitForServer(`${base}/index.html`);
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${base}/?lang=es&theme=linear&c=CO&y=1950`, { waitUntil: "networkidle" });
  await wait(300);
  const maxAge = Number(await page.locator("#age-scrubber").getAttribute("max"));
  const canvas = page.locator("#crowd-canvas");
  const gif = GIFEncoder();
  let size = { width: TARGET_W, height: 0 };
  for (let i = 0; i < FRAMES; i += 1) {
    const age = Math.round((i * maxAge) / (FRAMES - 1));
    await page.locator("#age-scrubber").evaluate((el, value) => {
      el.value = String(value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, age);
    await wait(30);
    const shot = await canvas.screenshot({ type: "png" });
    const png = PNG.sync.read(shot);
    const frame = downscaleNearest(png, TARGET_W);
    size = { width: frame.width, height: frame.height };
    const palette = quantize(frame.data, 48, { format: "rgb444" });
    const index = applyPalette(frame.data, palette, "rgb444");
    gif.writeFrame(index, frame.width, frame.height, { palette, delay: 150, repeat: 0 });
  }
  gif.finish();
  await mkdir(outDir, { recursive: true });
  await writeFile(outFile, gif.bytes());
  console.log(`Wrote ${outFile} (${size.width}x${size.height}, ${FRAMES} frames, ${gif.bytes().length} bytes)`);
} finally {
  if (browser) await browser.close();
  server.kill();
}
