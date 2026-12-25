// Capture our page at the reference's own capture geometry.
// Fixed command:  node pixdiff/capture.mjs
// The site must be served at the URL in config.json.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const HERE = new URL('.', import.meta.url).pathname;
const CFG = JSON.parse(fs.readFileSync(HERE + 'config.json'));
const OUT = HERE + 'out/';
fs.mkdirSync(OUT, { recursive: true });

const args = ['--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args });
const log = [];

for (const s of CFG.sections) {
  for (const vp of CFG.viewports) {
    const H = s.height || 900;
    const p = await b.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.setViewport({ width: vp.w, height: H, deviceScaleFactor: 1, isMobile: vp.w < 500, hasTouch: vp.w < 500 });
    await p.goto(CFG.site, { waitUntil: 'networkidle2' });
    await p.evaluate(() => document.fonts.ready.then(() => true));
    await new Promise((r) => setTimeout(r, 2600));
    const ok = await p.evaluate((sel) => !!document.querySelector(sel), s.selector);
    if (!ok) { log.push(`${s.id} ${vp.tag}: selector ${s.selector} missing`); await p.close(); continue; }
    await p.evaluate((sel) => {
      const el = document.querySelector(sel);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
    }, s.selector);
    await new Promise((r) => setTimeout(r, 900));
    const file = path.join(OUT, `ours-${s.id}-${vp.tag}.png`);
    const sy = await p.evaluate(() => window.scrollY);
    await p.screenshot({ path: file, clip: { x: 0, y: sy, width: vp.w, height: H }, captureBeyondViewport: false });
    const geo = await p.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return { top: +r.top.toFixed(1), h: +r.height.toFixed(0), w: +r.width.toFixed(0) };
    }, s.selector);
    log.push(`${s.id} ${vp.tag}: ${vp.w}x${H} -> ${path.basename(file)} sectionTop=${geo.top} h=${geo.h}`);
    if (errors.length) log.push(`  page errors: ${errors.join(' | ')}`);
    await p.close();
  }
}
await b.close();
fs.writeFileSync(OUT + 'capture.log', log.join('\n') + '\n');
console.log(log.join('\n'));
