/**
 * Renders the hero city, the overlay that hides vehicles behind buildings,
 * the vehicle sprite sheets and data/heroWorld.ts.
 *
 *   node scripts/hero/render.mjs preview wide --scale=0.5 --out=<folder>
 *   node scripts/hero/render.mjs sprite truck --out=<folder>
 *   node scripts/hero/render.mjs all
 *   node scripts/hero/render.mjs encode      (city pictures again from the kept lossless copies; no rendering)
 *
 * Needs Google Chrome (used headless, with the GPU) and the repo's own
 * three, sharp and playwright-core packages. Nothing is uploaded anywhere.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json", ".map": "application/json" };

const args = process.argv.slice(2);
const mode = args[0] || "preview";
const flag = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const file = path.join(ROOT, url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

export async function open() {
  const server = await serve();
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--disable-background-timer-throttling"],
  });
  const page = await browser.newPage();
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") console.log(`[page ${m.type()}]`, m.text().slice(0, 600));
  });
  page.on("pageerror", (e) => console.log("[page error]", String(e).slice(0, 1200)));
  await page.goto(`http://127.0.0.1:${server.address().port}/scripts/hero/index.html`);
  await page.waitForFunction(() => window.heroReady === true, null, { timeout: 120000 });
  const close = async () => {
    await browser.close();
    server.close();
  };
  return { page, close };
}

export const png = (dataUrl) => Buffer.from(dataUrl.split(",")[1], "base64");

async function main() {
  if (mode === "encode") {
    const { encodeCities } = await import("./build.mjs");
    await encodeCities();
    return;
  }
  const out = flag("out", path.join(ROOT, ".hero-preview"));
  fs.mkdirSync(out, { recursive: true });
  const look = JSON.parse(flag("look", "{}"));
  const { page, close } = await open();
  try {
    if (mode === "preview") {
      const view = args[1] && !args[1].startsWith("--") ? args[1] : "wide";
      const scale = Number(flag("scale", "0.5"));
      const t0 = Date.now();
      const info = await page.evaluate(([v, o]) => window.hero.exposeCity(v, o), [view, { ...look, scale }]);
      console.log("exposed", JSON.stringify(info), `${Date.now() - t0} ms`);
      const city = await page.evaluate((o) => window.hero.develop(o, false), look);
      fs.writeFileSync(path.join(out, `city-${view}.png`), png(city));
      if (flag("overlay", "0") === "1") {
        const over = await page.evaluate((o) => window.hero.develop(o, true), look);
        fs.writeFileSync(path.join(out, `overlay-${view}.png`), png(over));
      }
      console.log("wrote", path.join(out, `city-${view}.png`));
    } else if (mode === "sprite") {
      const kind = args[1] || "truck";
      const t0 = Date.now();
      const s = await page.evaluate(([k, o]) => window.hero.sprites(k, o), [kind, look]);
      fs.writeFileSync(path.join(out, `sprite-${kind}.png`), png(s.png));
      delete s.png;
      console.log("sprite", kind, JSON.stringify(s), `${Date.now() - t0} ms`);
    } else if (mode === "flags") {
      const f = await page.evaluate(() => window.hero.flags());
      fs.writeFileSync(path.join(out, "flags.json"), JSON.stringify(f));
      console.log("flags", f.boxes, f.spheres, Object.keys(f.loops).map((k) => `${k}:${f.loops[k].length}`).join(" "));
    } else {
      const { buildAll } = await import("./build.mjs");
      await buildAll(page, look);
    }
  } finally {
    await close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
