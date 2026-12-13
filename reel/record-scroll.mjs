// node record-scroll.mjs <url> <out.mp4> "<t:y,t:y,...>" [warm ms]
// Like record-site.mjs, for sites with no ?reel mode: scrolls the page itself.
// Each key is second:position, where position is a page fraction (0-1) or a px value (>1).
// Only positions are eased between keys; two equal positions in a row are a hold.
import { chromium } from 'file:///E:/Projects/insta-web-showcase/node_modules/playwright-core/index.mjs';
import { startCapture, GPU_ARGS } from './cap.mjs';
const [url, out, spec, warm = '2500'] = process.argv.slice(2);
const keys = spec.split(',').map((k) => k.split(':').map(Number));
const secs = keys[keys.length - 1][0];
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
await p.waitForTimeout(+warm);
const stop = await startCapture(p, 'frames-site', 1440, 900);
await p.evaluate((keys) => {
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const px = (v) => (v <= 1 ? v * max() : v);
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  const t0 = performance.now();
  (function step(now) {
    const t = Math.max(0, (now - t0) / 1000);
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [ta, a] = keys[i], [tb, z] = keys[i + 1];
    const k = ease(Math.min(1, Math.max(0, (t - ta) / (tb - ta))));
    scrollTo({ top: px(a) + (px(z) - px(a)) * k, behavior: 'instant' });
    if (t < keys[keys.length - 1][0]) requestAnimationFrame(step);
  })(t0);
}, keys);
const pts = [[720, 520], [860, 430], [1010, 470], [880, 600], [640, 560], [760, 440]];
const t0 = Date.now();
let i = 0;
while ((Date.now() - t0) / 1000 < secs) {
  const [x, y] = pts[i % pts.length]; i++;
  await p.mouse.move(x + Math.random() * 30, y + Math.random() * 20, { steps: 40 });
  await p.waitForTimeout(500);
}
console.log(await stop(out));
await b.close();
