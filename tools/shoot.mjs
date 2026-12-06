// Screenshot one or more demo sites (desktop 1440x900 hero + mobile 390x844 hero).
// Usage: node tools/shoot.mjs <slug> [slug...]     (or no args = every site in posts.config.json)
// Sites are read from cfg.sitesDir/<slug>/index.html (each site is its own repo).
// Output: shots/<slug>-desktop.png, shots/<slug>-mobile.png, shots/<slug>-full.png
import { chromium } from 'playwright-core';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(resolve(root, 'posts.config.json'), 'utf8'));
const sitesDir = resolve(root, cfg.sitesDir);
const thumbsDir = resolve(root, cfg.galleryDir, '_thumbs');
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : cfg.posts.flatMap(p => p.sites.map(s => s.slug));

const browser = await chromium.launch({ channel: 'msedge' });
for (const slug of slugs) {
  const file = resolve(sitesDir, slug, 'index.html');
  if (!existsSync(file)) { console.log(`skip ${slug}: no index.html`); continue; }
  const url = pathToFileURL(file).href;
  for (const [kind, vp, scale] of [['desktop', { width: 1440, height: 900 }, 1.5], ['mobile', { width: 390, height: 844 }, 3]]) {
    const page = await browser.newPage({ viewport: vp, deviceScaleFactor: scale });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', r => errors.push(`failed: ${r.url()}`));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()}: ${r.url()}`); });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errors.push(e.message));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1800); // let entrance animations finish
    await page.screenshot({ path: resolve(root, 'shots', `${slug}-${kind}.png`) });
    if (kind === 'desktop') {
      const full = await browser.newPage({ viewport: vp, deviceScaleFactor: 1 });
      await full.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
      await full.waitForTimeout(1800);
      mkdirSync(thumbsDir, { recursive: true });
      await full.screenshot({ path: resolve(thumbsDir, `${slug}.jpg`), type: 'jpeg', quality: 82 });
      await full.screenshot({ path: resolve(root, 'shots', `${slug}-full.png`), fullPage: true });
      await full.close();
    }
    await page.close();
    console.log(`${slug} ${kind}: ok${errors.length ? '  ISSUES:\n  ' + errors.join('\n  ') : ''}`);
  }
}
await browser.close();
