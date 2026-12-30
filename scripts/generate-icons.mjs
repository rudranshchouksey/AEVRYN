#!/usr/bin/env node
/**
 * Rasterises the approved AEVRYN symbol into the PNG/ICO icons browsers and
 * home screens need. The source SVG is never edited: headless Chrome draws it
 * as-is, scaled to fit (aspect ratio preserved) and centred in a square.
 *
 *   node scripts/generate-icons.mjs
 *
 * Writes to public/brand/icons/ and public/favicon.ico. Re-run only if
 * public/brand/AEVRYN_symbol.svg changes.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const root = process.cwd();
const source = join(root, "public", "brand", "AEVRYN_symbol.svg");
const outDir = join(root, "public", "brand", "icons");
const IVORY = "#F4F0E8"; // approved brand Ivory, behind the Apple touch icon only

const svg = `data:image/svg+xml;base64,${readFileSync(source).toString("base64")}`;

/** size = square canvas in px; pad = fraction of the canvas left empty on each side. */
async function render(page, size, { pad = 0, background = "transparent" } = {}) {
  const inner = size * (1 - pad * 2);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:${background}">` +
      `<img src="${svg}" style="width:${inner}px;height:${inner}px;object-fit:contain;display:block"></body></html>`,
  );
  await page.waitForFunction(() => document.images[0]?.complete);
  return page.screenshot({ omitBackground: background === "transparent", type: "png" });
}

/** ICO container holding PNG images (supported by every current browser). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  mkdirSync(outDir, { recursive: true });

  const icoSizes = [16, 32, 48];
  const icoPngs = [];
  for (const size of icoSizes) icoPngs.push({ size, data: await render(page, size) });
  writeFileSync(join(root, "public", "favicon.ico"), ico(icoPngs));

  writeFileSync(join(outDir, "icon-192.png"), await render(page, 192, { pad: 0.06 }));
  writeFileSync(join(outDir, "icon-512.png"), await render(page, 512, { pad: 0.06 }));
  writeFileSync(join(outDir, "apple-touch-icon.png"), await render(page, 180, { pad: 0.14, background: IVORY }));

  console.log("✓ Icons written: public/favicon.ico (16/32/48), public/brand/icons/icon-192.png, icon-512.png, apple-touch-icon.png");
} finally {
  await browser.close();
}
