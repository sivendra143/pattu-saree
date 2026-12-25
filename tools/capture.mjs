import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = process.env.BASE || 'https://sivendra143.github.io/pattu-saree/?capture=1';
const OUT = process.env.OUT || '/workspace/pattu/screens';
const tag = process.env.TAG || 'm';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--font-render-hinting=none'],
});

const errors = [];
for (const vp of [{ w: 1600, h: 900, n: '1600x900' }, { w: 390, h: 844, n: '390x844' }]) {
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${vp.n}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${vp.n}: pageerror ${e.message}`));
  await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1, isMobile: vp.w < 500, hasTouch: vp.w < 500 });
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 2600));
  await page.screenshot({ path: `${OUT}/${tag}-hero-${vp.n}.png` });

  for (const [name, sel] of [['weave', '#weave'], ['rack', '#rack'], ['house', '#house']]) {
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (s === '#weave' ? window.innerHeight * 0.28 : 0), behavior: 'instant' });
    }, sel);
    await new Promise((r) => setTimeout(r, 1700));
    await page.screenshot({ path: `${OUT}/${tag}-${name}-${vp.n}.png` });
  }
  await page.close();
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'no console errors');
