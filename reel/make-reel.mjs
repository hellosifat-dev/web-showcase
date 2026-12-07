// node make-reel.mjs <site.mp4> <out.mp4> "<hook html>" "<cta html>" [extra query]
import { chromium } from 'file:///E:/Projects/insta-web-showcase/node_modules/playwright-core/index.mjs';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GPU_ARGS } from './cap.mjs';
const [vid, out, hook = '', cta = '', extra = ''] = process.argv.slice(2);
const ROOT = fileURLToPath(new URL('./', import.meta.url)).replace(/\\/g, '/');
const types = { html: 'text/html', js: 'text/javascript', mp4: 'video/mp4' };
const b = await chromium.launch({ channel: 'msedge', args: GPU_ARGS });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.route('https://reel.test/**', async (r) => {
  const f = ROOT + decodeURIComponent(new URL(r.request().url()).pathname.slice(1));
  if (!existsSync(f)) return r.fulfill({ status: 404, body: '' });
  const buf = readFileSync(f); const range = r.request().headers()['range'];
  const ct = types[f.split('.').pop()] || 'application/octet-stream';
  if (range) { const [s, e] = range.replace('bytes=', '').split('-'); const st = +s, en = e ? +e : buf.length - 1;
    return r.fulfill({ status: 206, headers: { 'content-type': ct, 'accept-ranges': 'bytes', 'content-range': `bytes ${st}-${en}/${buf.length}` }, body: buf.subarray(st, en + 1) }); }
  r.fulfill({ status: 200, headers: { 'content-type': ct, 'accept-ranges': 'bytes' }, body: buf });
});
const qs = new URLSearchParams({ video: 'https://reel.test/' + vid, hook, cta });
await p.goto('https://reel.test/composer.html?' + qs + (extra ? '&' + extra : ''), { waitUntil: 'networkidle' });
await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
await p.waitForTimeout(500);
const dur = await p.evaluate(() => window.__dur);
if (process.env.STILL) { await p.evaluate((s) => window.__renderAt(s), +process.env.STILL / 1000); await p.screenshot({ path: out.replace('.mp4', '.png') }); await b.close(); process.exit(0); }
const { spawn } = await import('node:child_process');
const { FFMPEG } = await import('./cap.mjs');
const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
  '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.floor(dur * 30);
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await p.evaluate((s) => window.__renderAt(s), i / 30);
  const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
console.log('frames', N, 'secs', (N / 30).toFixed(1), 'took', ((Date.now() - t0) / 1000).toFixed(0) + 's');
await b.close();
console.log((statSync(out).size / 1048576).toFixed(1) + ' MB');
