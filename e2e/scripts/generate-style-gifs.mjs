// Generates the tiny animated style-picker GIFs (Claude warm paper / Linear dark SaaS / shadcn zinc)
// using gifenc. No text/words in the image; they are pure colour previews.
//   cd e2e && node scripts/generate-style-gifs.mjs
import { writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import gifenc from "gifenc";
import pngjs from "pngjs";
const { GIFEncoder, quantize, applyPalette } = gifenc;
const { PNG } = pngjs;

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../../prototype");
const W = 64;
const H = 40;
const FRAMES = 6;

const clamp = (v, a = 0, b = 255) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t, 0, 1));

function inRoundedRect(px, py, x0, y0, x1, y1, r) {
  const qx = Math.max(x0 + r - px, 0, px - (x1 - r));
  const qy = Math.max(y0 + r - py, 0, py - (y1 - r));
  return qx * qx + qy * qy <= r * r;
}

function setPx(buf, x, y, rgb, alpha = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  const a = clamp(alpha, 0, 1);
  buf[i] = Math.round(buf[i] * (1 - a) + rgb[0] * a);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + rgb[1] * a);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + rgb[2] * a);
  buf[i + 3] = 255;
}

function makeFrame(kind, f) {
  const buf = new Uint8Array(W * H * 4);
  const t = f / FRAMES;
  const linear = kind === "linear";
  const claude = kind === "claude";
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      let col = linear ? [8, 9, 10] : claude ? [250, 249, 245] : [244, 244, 245];
      if (linear) {
        // subtle ambient indigo/cyan glow sweeping across the mini card
        const cx = 14 + t * 36;
        const g1 = Math.exp(-((px - cx) ** 2 + (py - 20) ** 2) / (2 * 13 ** 2));
        col = mix(col, [94, 106, 210], g1 * 0.62);
        const g2 = Math.exp(-((px - (58 - t * 30)) ** 2 + (py - 8) ** 2) / (2 * 10 ** 2));
        col = mix(col, [79, 209, 197], g2 * 0.18);
      } else if (claude) {
        const g = Math.exp(-((px - (10 + t * 44)) ** 2 + (py - 8) ** 2) / (2 * 16 ** 2));
        col = mix(col, [255, 253, 247], g * 0.65);
      } else {
        const g = Math.exp(-((px - (10 + t * 44)) ** 2 + (py - 8) ** 2) / (2 * 16 ** 2));
        col = mix(col, [255, 255, 255], g * 0.7);
      }
      setPx(buf, x, y, col);
    }
  }
  const c0 = [6, 5];
  const c1 = [58, 35];
  const r = 7;
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      if (inRoundedRect(px, py, c0[0], c0[1], c1[0], c1[1], r)) {
        const inner = inRoundedRect(px, py, c0[0] + 1, c0[1] + 1, c1[0] - 1, c1[1] - 1, r - 1);
        let col;
        if (linear) {
          const cx = 14 + t * 36;
          const g1 = Math.exp(-((px - cx) ** 2 + (py - 20) ** 2) / (2 * 13 ** 2));
          col = mix([16, 17, 20], [94, 106, 210], g1 * 0.5);
          if (!inner) col = mix(col, [70, 78, 140], 0.7);
        } else if (claude) {
          col = [255, 253, 248];
          if (!inner) col = [209, 207, 197];
          const sheen = Math.exp(-((px - (10 + t * 44)) ** 2) / (2 * 10 ** 2));
          col = mix(col, [255, 251, 242], inner ? sheen * 0.6 : 0);
        } else {
          col = [255, 255, 255];
          if (!inner) col = [228, 228, 231];
          const sheen = Math.exp(-((px - (10 + t * 44)) ** 2) / (2 * 10 ** 2));
          col = mix(col, [250, 250, 250], inner ? sheen * 0.6 : 0);
        }
        setPx(buf, x, y, col);
      }
    }
  }
  // Tiny skeleton bars + accent (no letters, pure colour swatch).
  const bar = (x0, x1, y0, y1, rgb, alpha) => {
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) setPx(buf, x, y, rgb, alpha);
  };
  if (linear) {
    bar(19, 45, 12, 15, [247, 248, 248], 0.86);
    bar(12, 38, 20, 22, [138, 143, 152], 0.55);
    bar(12, 30, 26, 28, [79, 209, 197], 0.75);
    // breathing teal accent dot
    const pulse = 0.55 + 0.35 * Math.sin(t * Math.PI * 2);
    for (let y = 9; y < 19; y += 1) for (let x = 9; x < 19; x += 1) {
      if ((x - 14) ** 2 + (y - 14) ** 2 <= 2.6 ** 2) setPx(buf, x, y, [79, 209, 197], pulse);
    }
  } else if (claude) {
    bar(19, 45, 12, 15, [20, 20, 19], 0.88);
    bar(12, 38, 20, 22, [100, 100, 98], 0.58);
    bar(12, 30, 26, 28, [198, 97, 63], 0.9);
    // breathing terracotta accent dot
    const pulse = 0.55 + 0.35 * Math.sin(t * Math.PI * 2);
    for (let y = 9; y < 19; y += 1) for (let x = 9; x < 19; x += 1) {
      if ((x - 14) ** 2 + (y - 14) ** 2 <= 2.6 ** 2) setPx(buf, x, y, [198, 97, 63], pulse);
    }
  } else {
    bar(20, 46, 12, 15, [9, 9, 11], 0.8);
    bar(12, 36, 20, 22, [113, 113, 122], 0.55);
    bar(12, 28, 26, 28, [15, 118, 110], 0.85);
    const pulse = 0.75 + 0.25 * Math.sin(t * Math.PI * 2);
    for (let y = 10; y < 20; y += 1) for (let x = 44; x < 54; x += 1) {
      if ((x - 49) ** 2 + (y - 15) ** 2 <= 2.4 ** 2) setPx(buf, x, y, [15, 118, 110], pulse);
    }
  }
  return buf;
}

async function encode(kind, name) {
  const gif = GIFEncoder();
  for (let f = 0; f < FRAMES; f += 1) {
    const rgba = makeFrame(kind, f);
    const palette = quantize(rgba, 64, { format: "rgb444" });
    const index = applyPalette(rgba, palette, "rgb444");
    gif.writeFrame(index, W, H, { palette, delay: 130, repeat: 0 });
  }
  gif.finish();
  await writeFile(resolve(outDir, name), gif.bytes());
}

await encode("claude", "style-claude.gif");
await encode("linear", "style-linear.gif");
await encode("shadcn", "style-shadcn.gif");

// Static first-frame PNGs for prefers-reduced-motion (WCAG 2.2.2: no auto-playing motion).
async function writeStatic(kind, name) {
  const frame = makeFrame(kind, 0);
  const png = new PNG({ width: W, height: H });
  png.data.set(Buffer.from(frame));
  await writeFile(resolve(outDir, name), PNG.sync.write(png));
}
await writeStatic("claude", "style-claude-static.png");
await writeStatic("linear", "style-linear-static.png");
await writeStatic("shadcn", "style-shadcn-static.png");
console.log("Wrote prototype/style-{claude,linear,shadcn}.gif and static PNG fallbacks");
