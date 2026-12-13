// Screenshot the live demo sites (desktop 1440x900 hero + mobile 390x844 hero) for the carousel slides.
// Usage: node tools/shoot.mjs [slug...]     (no args = every site in posts.config.json)
// Output: shots/<slug>-desktop.png, shots/<slug>-mobile.png
// Uses the real GPU, because several sites open on a WebGL scene.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(resolve(root, 'posts.config.json'), 'utf8'));
const args = process.argv.slice(2);
const slugs = args.length ? args : [...new Set(cfg.posts.flatMap(p => p.sites.map(s => s.slug)))];

const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
for (const slug of slugs) {
  const url = cfg.siteUrl.replaceAll('{slug}', slug);
  for (const [kind, vp, scale] of [['desktop', { width: 1440, height: 900 }, 1.5], ['mobile', { width: 390, height: 844 }, 2]]) {
    const page = await browser.newPage({ viewport: vp, deviceScaleFactor: scale, isMobile: kind === 'mobile', hasTouch: kind === 'mobile' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()}: ${r.url()}`); });
    await page.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(e => errors.push(e.message));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(5500); // let preloaders and entrance animations finish
    await page.screenshot({ path: resolve(root, 'shots', `${slug}-${kind}.png`), timeout: 60000 }).catch(e => errors.push(e.message));
    await page.close();
    console.log(`${slug} ${kind}: ${errors.length ? 'ISSUES ' + errors.join(' | ') : 'ok'}`);
  }
}
await browser.close();
