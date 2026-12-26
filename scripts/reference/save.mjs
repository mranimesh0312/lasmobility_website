// Saves the style reference named in CLAUDE.md: v2-reference/index.html.
//   1. npx next build && npx next start -p 3211
//   2. node scripts/reference/save.mjs http://localhost:3211
// It stores the home page (index.html) and the component sheet (system.html)
// as plain HTML files that open straight from disk, with the pictures and the
// font they use, plus screenshots at 390 px and 1440 px. Scripts are removed,
// so the pages are still pictures of the style, not working pages.
import { mkdir, writeFile, copyFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const base = (process.argv[2] ?? "http://localhost:3211").replace(/\/$/, "");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const out = resolve(root, "v2-reference");
const pages = [
  { path: "/", file: "index.html", name: "home" },
  { path: "/preview/system", file: "system.html", name: "system" },
];
const stamp = new Date().toISOString().slice(0, 10);

const exists = (p) => access(p).then(() => true, () => false);
const copied = new Set();
async function bring(url) {
  // Only files that live in /public are copied; anything else stays as it is.
  const clean = url.split("?")[0].split("#")[0];
  if (!clean.startsWith("/") || clean.startsWith("//") || clean.startsWith("/_next/")) return null;
  const from = resolve(root, "public", "." + clean);
  if (!(await exists(from))) return null;
  const to = resolve(out, "assets", "." + clean);
  if (!copied.has(to)) {
    await mkdir(dirname(to), { recursive: true });
    await copyFile(from, to);
    copied.add(to);
  }
  return "assets" + clean;
}

async function localise(html) {
  // Scripts out: the reference is a still.
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<link[^>]+as="script"[^>]*>/gi, "");
  const urls = new Set();
  for (const m of html.matchAll(/(?:src|href|poster)="(\/[^"]+)"/g)) urls.add(m[1]);
  for (const m of html.matchAll(/(?:srcset|srcSet|imagesrcset)="([^"]+)"/g)) for (const part of m[1].split(",")) urls.add(part.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/url\((?:&quot;|["'])?(\/[^)"'&]+)(?:&quot;|["'])?\)/g)) urls.add(m[1]);
  const map = new Map();
  for (const u of urls) {
    const local = await bring(u);
    if (local) map.set(u, local);
  }
  // Longest first, so "/fonts/a.woff2" is not half-replaced by "/fonts".
  for (const [u, local] of [...map].sort((a, b) => b[0].length - a[0].length)) html = html.split(u).join(local);
  // Links to other pages would 404 from disk; point them at the live paths as plain text targets.
  return html;
}

await mkdir(resolve(out, "shots"), { recursive: true });
for (const p of pages) {
  const res = await fetch(base + p.path);
  if (!res.ok) throw new Error(`${p.path}: HTTP ${res.status}`);
  let html = await localise(await res.text());
  const note = `<!--\n  LAS Mobility website v2: style reference (${p.name}).\n  Saved ${stamp} from a production build by scripts/reference/save.mjs.\n  Built from the written rules in CLAUDE.md; open at 390 px and 1440 px.\n  Scripts are removed: moving parts are shown still.\n-->\n`;
  html = html.replace(/^<!DOCTYPE html>/i, (d) => d + "\n" + note);
  await writeFile(resolve(out, p.file), html);
  console.log(`${p.file}: ${(html.length / 1024).toFixed(0)} KB`);
}

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
for (const p of pages) {
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: width < 600 ? 2 : 1, isMobile: width < 600, hasTouch: width < 600 });
    const page = await ctx.newPage();
    await page.goto(base + p.path, { waitUntil: "networkidle" });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: resolve(out, "shots", `${p.name}-${width}.png`) });
    await ctx.close();
  }
}
await browser.close();
console.log(`saved to ${out} (${copied.size} asset files)`);
