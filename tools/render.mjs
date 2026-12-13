// Render Instagram carousel slides (1080x1350, 4:5) from posts.config.json + shots/.
// Usage: node tools/render.mjs [postId...]    (run tools/shoot.mjs first)
// Output: posts/<postId>/slide-01.png ... + caption.txt
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(resolve(root, 'posts.config.json'), 'utf8'));
const only = process.argv.slice(2);

const THEMES = {
  amber:  { a: '#FFD23F', b: '#FF8A00', ink: '#1A1206', soft: 'rgba(26,18,6,.72)', glow1: '#FFB800', glow2: '#FF5E00', pill: '#1A1206', pillInk: '#FFD23F' },
  violet: { coverA: '#D8CCFF', coverB: '#7C9BFF', a: '#8B5CF6', b: '#2563EB', ink: '#FFFFFF', soft: 'rgba(255,255,255,.8)', glow1: '#8B5CF6', glow2: '#22D3EE', pill: '#FFFFFF', pillInk: '#3B1FA8' },
  mint:   { a: '#5EF2B8', b: '#0EA5A4', ink: '#04201A', soft: 'rgba(4,32,26,.75)', glow1: '#34D399', glow2: '#0EA5E9', pill: '#04201A', pillInk: '#5EF2B8' },
  rose:   { a: '#FF6B9A', b: '#E11D48', ink: '#FFFFFF', soft: 'rgba(255,255,255,.82)', glow1: '#FB7185', glow2: '#F59E0B', pill: '#FFFFFF', pillInk: '#BE123C' },
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shotsDir = process.env.SHOTS_DIR ? resolve(process.env.SHOTS_DIR) : resolve(root, 'shots');
const shot = (slug, kind) => pathToFileURL(resolve(shotsDir, `${slug}-${kind}.png`)).href;

const host = slug => cfg.siteUrl.replaceAll('{slug}', slug).replace(/^https?:\/\/|\/$/g, '');

const head = t => `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Inter:wght@400;500;600;700&display=block" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:Inter,system-ui,sans-serif;color:${t.ink};position:relative;-webkit-font-smoothing:antialiased}
.display{font-family:'Bricolage Grotesque',Inter,sans-serif;letter-spacing:-.028em}
.grain{position:absolute;inset:0;pointer-events:none;opacity:.10;mix-blend-mode:overlay;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.handle{font-weight:700;font-size:30px;display:flex;align-items:center;gap:10px}
.spark{width:26px;height:26px}
.browser{background:#0E0E12;border-radius:26px;padding:0 0 0;box-shadow:0 40px 80px -20px rgba(0,0,0,.55),0 0 0 1.5px rgba(255,255,255,.14) inset;overflow:hidden}
.bar{height:54px;display:flex;align-items:center;gap:10px;padding:0 22px;background:#16161C}
.dot{width:13px;height:13px;border-radius:50%}
.url{margin-left:18px;flex:1;max-width:420px;height:32px;border-radius:10px;background:#24242C;color:#A1A1AA;font-size:17px;display:flex;align-items:center;padding:0 14px;gap:8px}
.screen{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}
.phone{position:absolute;background:#0B0B0E;border-radius:46px;padding:10px;box-shadow:0 40px 70px -18px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.12) inset}
.phone img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:37px}
.phone:after{content:"";position:absolute;top:20px;left:50%;transform:translateX(-50%);width:78px;height:22px;border-radius:12px;background:#0B0B0E}
</style></head>`;

const sparkSvg = c => `<svg class="spark" viewBox="0 0 24 24" fill="${c}"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12C11.4 17.8 6.2 12.6 0 12 6.2 11.4 11.4 6.2 12 0z"/></svg>`;

function browser(site, width) {
  return `<div class="browser" style="width:${width}px">
    <div class="bar"><span class="dot" style="background:#FF5F57"></span><span class="dot" style="background:#FEBC2E"></span><span class="dot" style="background:#28C840"></span>
    <span class="url"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A1A1AA" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>${esc(host(site.slug))}</span></div>
    <img class="screen" src="${shot(site.slug, 'desktop')}">
  </div>`;
}

function coverSlide(post, t) {
  const img = post.coverImage
    ? `https://images.unsplash.com/photo-${post.coverImage}?auto=format&fit=crop&w=1400&h=1750&q=85`
    : null;
  const mini = post.sites[0];
  return `${head(t)}<body style="background:#070708;color:#fff">
  ${img ? `<img src="${img}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${post.coverPos ?? 'center'};filter:grayscale(1) contrast(1.25) brightness(${post.coverBright ?? .95})">` : ''}
  <div style="position:absolute;inset:0;background:linear-gradient(160deg,${t.glow1},${t.glow2});mix-blend-mode:multiply;opacity:.9"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(620px 520px at 78% 18%,${t.a}66,transparent 70%);mix-blend-mode:screen"></div>
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,7,8,.55) 0,transparent 22%,transparent 42%,rgba(7,7,8,.9) 72%,#070708 100%)"></div>
  <div style="position:absolute;top:64px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center">
    <div style="display:inline-flex;align-items:center;gap:10px;padding:12px 22px;border-radius:999px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.28);backdrop-filter:blur(10px);font-weight:700;font-size:24px;letter-spacing:.06em;text-transform:uppercase">${esc(post.coverKicker)}</div>
    <div style="font-weight:700;font-size:24px;letter-spacing:.06em;color:rgba(255,255,255,.75)">${esc(post.series ?? '')}</div>
  </div>
  <div style="position:absolute;right:58px;top:420px;transform:rotate(6deg);filter:drop-shadow(0 30px 40px rgba(0,0,0,.55))">${browser(mini, 380)}</div>
  <div style="position:absolute;left:72px;right:72px;bottom:150px">
    <h1 style="font-family:Anton,Impact,sans-serif;font-weight:400;font-size:212px;line-height:.92;letter-spacing:-.005em;
      background:linear-gradient(180deg,${t.coverA ?? t.a} 20%,${t.coverB ?? t.b} 95%);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 12px 30px rgba(0,0,0,.6))">
      ${post.coverTitle.map(esc).join('<br>')}</h1>
    <p style="margin-top:26px;font-size:40px;font-weight:600;color:rgba(255,255,255,.9)">${esc(post.coverSub)}</p>
  </div>
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:center">
    <div style="font-size:28px;font-weight:600;color:rgba(255,255,255,.7);display:flex;align-items:center;gap:12px">Swipe <span style="font-size:34px">→</span></div>
    <div class="handle" style="color:#fff">${esc(cfg.handle)} ${sparkSvg(t.a)}</div>
  </div>
  <div class="grain"></div></body></html>`;
}

function siteSlide(post, t, site, i) {
  const n = post.sites.length;
  return `${head(t)}<body style="background:linear-gradient(155deg,${t.a} 0%,${t.b} 100%)">
  <div style="position:absolute;inset:0;background:radial-gradient(700px 500px at 85% 0%,rgba(255,255,255,.35),transparent 70%),radial-gradient(800px 600px at 0% 100%,rgba(0,0,0,.18),transparent 70%)"></div>
  <div style="position:absolute;top:84px;left:72px;right:72px;text-align:center">
    <div style="display:inline-block;padding:10px 20px;border-radius:999px;background:${t.pill};color:${t.pillInk};font-weight:700;font-size:24px;letter-spacing:.04em;text-transform:uppercase">${esc(site.label)}</div>
    <h2 class="display" style="margin-top:22px;font-weight:800;font-size:112px;line-height:.95;text-shadow:0 10px 30px rgba(0,0,0,.18)">${esc(site.name)}</h2>
    <p style="margin-top:14px;font-size:34px;font-weight:500;color:${t.soft}">${esc(site.tagline)}</p>
  </div>
  <div style="position:absolute;left:52px;top:430px">${browser(site, 900)}</div>
  <div class="phone" style="right:44px;top:720px;width:236px;height:500px"><img src="${shot(site.slug, 'mobile')}"></div>
  <div style="position:absolute;left:72px;top:1086px;display:inline-flex;align-items:center;gap:12px;padding:14px 24px;border-radius:18px;background:${t.pill};color:${t.pillInk};font-weight:700;font-size:26px">
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7"/></svg>
    ${esc(host(site.slug))}</div>
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:center">
    <div style="font-weight:700;font-size:30px">${i + 1} / ${n}</div>
    <div class="handle">${esc(cfg.handle)} ${sparkSvg(t.ink)}</div>
  </div>
  <div class="grain"></div></body></html>`;
}

function ctaSlide(post, t) {
  const icon = (label, path) => `<div style="display:flex;flex-direction:column;align-items:center;gap:14px">
    <div style="width:104px;height:104px;border-radius:30px;background:${t.pill};display:grid;place-items:center">
    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="${t.pillInk}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg></div>
    <div style="font-weight:700;font-size:26px">${label}</div></div>`;
  return `${head(t)}<body style="background:linear-gradient(155deg,${t.a} 0%,${t.b} 100%)">
  <div style="position:absolute;inset:0;background:radial-gradient(800px 600px at 50% 0%,rgba(255,255,255,.35),transparent 70%)"></div>
  <div style="position:absolute;left:80px;right:80px;top:235px;text-align:center">
    <h2 class="display" style="font-weight:800;font-size:118px;line-height:.95">Want a website<br>like these?</h2>
    <p style="margin-top:34px;font-size:38px;font-weight:500;color:${t.soft}">Designed &amp; built for your brand,<br>fast, mobile-ready and SEO-friendly.</p>
    <div style="margin:64px auto 0;display:inline-flex;align-items:center;gap:20px;padding:30px 48px;border-radius:32px;background:${t.pill};color:${t.pillInk};box-shadow:0 30px 60px -20px rgba(0,0,0,.4)">
      <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
      <span class="display" style="font-weight:800;font-size:52px">DM me “${esc(cfg.ctaKeyword)}”</span>
    </div>
    <div style="margin-top:110px;display:flex;justify-content:center;gap:56px">
      ${icon('Like', '<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"/>')}
      ${icon('Save', '<path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>')}
      ${icon('Share', '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>')}
      ${icon('Follow', '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>')}
    </div>
  </div>
  <div style="position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:center">
    <div class="handle" style="font-size:34px">Follow ${esc(cfg.handle)} for more ${sparkSvg(t.ink)}</div>
  </div>
  <div class="grain"></div></body></html>`;
}

const browserInst = await chromium.launch({ channel: 'msedge' });
const page = await browserInst.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
const build = resolve(root, 'posts', '_build');
mkdirSync(build, { recursive: true });

for (const post of cfg.posts) {
  if (only.length && !only.includes(post.id)) continue;
  const t = THEMES[post.theme] ?? THEMES.amber;
  const missing = post.sites.flatMap(s => ['desktop', 'mobile'].filter(k => !existsSync(resolve(shotsDir, `${s.slug}-${k}.png`))).map(k => `${s.slug}-${k}`));
  if (missing.length) { console.log(`skip ${post.id}: missing shots ${missing.join(', ')}`); continue; }
  const out = resolve(root, 'posts', post.id);
  mkdirSync(out, { recursive: true });
  const slides = [coverSlide(post, t), ...post.sites.map((s, i) => siteSlide(post, t, s, i)), ctaSlide(post, t)];
  for (const [i, html] of slides.entries()) {
    const f = resolve(build, `${post.id}-${i + 1}.html`);
    writeFileSync(f, html);
    await page.goto(pathToFileURL(f).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: resolve(out, `slide-${String(i + 1).padStart(2, '0')}.png`) });
  }
  const fill = s => s.replaceAll('{handle}', cfg.handle).replaceAll('{cta}', cfg.ctaKeyword);
  const siteUrl = slug => cfg.siteUrl.replaceAll('{slug}', slug);
  const list = post.sites.map((s, i) => `${i + 1}. ${s.name} | ${s.label}\n🔗 ${siteUrl(s.slug)}`).join('\n');
  const caption = `${fill(post.captionIntro)}\n\n${list}\n\nAll websites and free source code: ${cfg.allSitesUrl}\n\n${fill(post.captionOutro)}\n\n${post.hashtags}\n`;
  writeFileSync(resolve(out, 'caption.txt'), caption);
  console.log(`${post.id}: ${slides.length} slides -> posts/${post.id}/`);
}
await browserInst.close();
