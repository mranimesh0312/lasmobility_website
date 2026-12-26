// Draws the share card (the picture a link shows in chat apps and on social
// networks): public/og/las-mobility.png, 1200 x 630.
//   node scripts/og/make.mjs
// Colours are the standard theme's dark set (styles/v2/tokens.css): deep
// surface #191C21, text #E9ECF1, accent #6CABAE.
// Uses the hero picture, the logo and the site font from this repo, and the
// Chrome already installed on the machine. Re-run after the hero or logo changes.
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const file = (p) => pathToFileURL(resolve(root, p)).href;
const logo = readFileSync(resolve(root, "public/brand/las-mobility-on-dark.svg"), "utf8");

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face { font-family: "Archivo"; src: url("${file("public/fonts/Archivo-v2.woff2")}") format("woff2"); font-weight: 400 800; font-stretch: 100% 116%; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #191C21; font-family: "Archivo", sans-serif; color: #fff; position: relative; }
.city { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 70% 46%; }
.shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(25 28 33 / 0.96) 0%, rgb(25 28 33 / 0.86) 34%, rgb(25 28 33 / 0.35) 62%, rgb(25 28 33 / 0) 82%); }
.copy { position: absolute; left: 72px; top: 72px; bottom: 72px; width: 640px; display: flex; flex-direction: column; justify-content: space-between; }
.logo svg { height: 54px; width: auto; display: block; }
h1 { font-size: 78px; line-height: 1.02; font-weight: 700; font-stretch: 116%; letter-spacing: -0.01em; }
p { margin-top: 26px; font-size: 30px; line-height: 1.3; color: #E9ECF1; max-width: 560px; }
.site { font-size: 26px; font-weight: 600; color: #6CABAE; }
</style></head><body>
<img class="city" src="${file("public/v2/hero/city-wide-1600.webp")}" alt="">
<div class="shade"></div>
<div class="copy">
  <div class="logo">${logo}</div>
  <div><h1>Every vehicle,<br>on one screen.</h1><p>Fleet tracking and rental management.</p></div>
  <div class="site">lasmobility.com</div>
</div>
</body></html>`;

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const tmp = resolve(root, ".hero-preview/og.html");
mkdirSync(dirname(tmp), { recursive: true });
const { writeFileSync } = await import("node:fs");
writeFileSync(tmp, html);
await page.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const png = await page.screenshot({ type: "png" });
await browser.close();

const out = resolve(root, "public/og/las-mobility.png");
mkdirSync(dirname(out), { recursive: true });
// A share card does not need lossless colour; an adaptive palette keeps it small.
const info = await sharp(png).png({ palette: true, colours: 256, quality: 90, effort: 9 }).toFile(out);
console.log(`${out}: ${info.width} x ${info.height}, ${Math.round(info.size / 1024)} KB`);
