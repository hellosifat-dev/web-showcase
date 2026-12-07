// node record-site.mjs <url> <out.mp4> [seconds]
// Opens the site at 1440x900 on the real GPU, shows a drawn cursor, records it.
import { chromium } from 'file:///E:/Projects/insta-web-showcase/node_modules/playwright-core/index.mjs';
import { startCapture, GPU_ARGS } from './cap.mjs';
const [url, out, secs = '16'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'msedge', args: GPU_ARGS });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 11-6.5 1 3.8 7.2-2.6 1.3-3.8-7.3L5 20z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(720px,520px);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 2}px)`; }, true);
  });
});
await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(800);
const stop = await startCapture(p, 'frames-site', 1440, 900);
// gentle cursor drift across the hero while the page runs its own reel mode
const pts = [[720, 520], [860, 430], [1010, 470], [880, 600], [640, 560], [760, 440]];
const t0 = Date.now();
let i = 0;
while ((Date.now() - t0) / 1000 < +secs) {
  const [x, y] = pts[i % pts.length]; i++;
  await p.mouse.move(x + Math.random() * 30, y + Math.random() * 20, { steps: 40 });
  await p.waitForTimeout(500);
}
console.log(await stop(out));
await b.close();
