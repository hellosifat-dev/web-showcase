// Builds the "All demos" gallery page (cfg.galleryDir/index.html), served at cfg.galleryUrl.
// Usage: node tools/build-gallery.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(resolve(root, 'posts.config.json'), 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const igUser = cfg.handle.replace(/^@/, '');
const siteUrl = slug => cfg.siteUrl.replaceAll('{slug}', slug);
const total = cfg.posts.reduce((n, p) => n + p.sites.length, 0);

let delay = 0;
const sections = cfg.posts.map((post, pi) => `
  <section class="group">
    <div class="group-head">
      <span class="num">${String(pi + 1).padStart(2, '0')}</span>
      <h2>${esc(post.coverTitle.join(' '))}</h2>
      <p>${esc(post.coverSub)}</p>
    </div>
    <div class="grid">
      ${post.sites.map(s => `
      <a class="card" href="${siteUrl(s.slug)}" style="animation-delay:${(delay++ * 0.06).toFixed(2)}s">
        <div class="thumb"><img src="./_thumbs/${s.slug}.jpg" alt="${esc(s.name)} website preview"></div>
        <div class="meta">
          <div><span class="label">${esc(s.label)}</span><h3>${esc(s.name)}</h3><p>${esc(s.tagline)}</p></div>
          <span class="go" aria-hidden="true">↗</span>
        </div>
      </a>`).join('')}
    </div>
  </section>`).join('');

const html = `<!doctype html>
<html lang="en"><head>
<link rel="canonical" href="${cfg.galleryUrl}">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sifat Ahmed · Full-Stack Developer · Website Demos</title>
<meta name="description" content="${total} live website demos (portfolio and business sites) designed and built by Sifat Ahmed.">
<meta property="og:title" content="Web Design Showcase · Sifat Ahmed"><meta property="og:image" content="${cfg.galleryUrl}_thumbs/${cfg.posts[0].sites[0].slug}.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--bg:#08080A;--card:#121216;--line:rgba(255,255,255,.09);--ink:#F4F4F5;--mute:#A1A1AA;--a:#FFD23F;--b:#FF8A00}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.glow{position:fixed;inset:-20% -10% auto;height:70vh;background:radial-gradient(50% 60% at 70% 30%,rgba(255,170,0,.18),transparent 70%),radial-gradient(40% 50% at 15% 10%,rgba(139,92,246,.16),transparent 70%);pointer-events:none;z-index:0;animation:drift 14s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate3d(-4%,3%,0) scale(1.08)}}
.wrap{position:relative;z-index:1;max-width:1240px;margin:0 auto;padding:0 28px}
nav{display:flex;justify-content:space-between;align-items:center;padding:26px 0}
.brand{font-weight:700;letter-spacing:-.01em;display:flex;align-items:center;gap:10px}
.brand i{width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 0 18px var(--a)}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;font-weight:600;font-size:15px;transition:transform .25s,box-shadow .25s,background .25s}
.btn.primary{background:linear-gradient(135deg,var(--a),var(--b));color:#140C00}
.btn.primary:hover{transform:translateY(-2px);box-shadow:0 14px 30px -10px rgba(255,160,0,.6)}
.btn.ghost{border:1px solid var(--line)}.btn.ghost:hover{background:rgba(255,255,255,.06)}
header{padding:9vh 0 7vh}
.kicker{display:inline-block;padding:8px 14px;border:1px solid var(--line);border-radius:999px;color:var(--mute);font-size:13px;letter-spacing:.12em;text-transform:uppercase;animation:up .7s both}
h1{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(64px,12vw,168px);line-height:.92;margin-top:22px;background:linear-gradient(180deg,#fff 35%,var(--a) 70%,var(--b));-webkit-background-clip:text;background-clip:text;color:transparent;animation:up .8s .08s both}
header p{max-width:620px;margin-top:22px;font-size:clamp(17px,2vw,20px);line-height:1.6;color:var(--mute);animation:up .8s .16s both}
.cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px;animation:up .8s .24s both}
.ticker{border-block:1px solid var(--line);overflow:hidden;white-space:nowrap;padding:16px 0;margin-bottom:8vh}
.ticker div{display:inline-block;animation:marquee 32s linear infinite;font-family:Anton,sans-serif;font-size:26px;letter-spacing:.02em;color:#3F3F46}
.ticker span{margin:0 22px}.ticker b{color:var(--a);font-weight:400}
@keyframes marquee{to{transform:translateX(-50%)}}
.group{margin-bottom:12vh}
.group-head{display:grid;grid-template-columns:auto 1fr;column-gap:18px;align-items:baseline;margin-bottom:28px}
.group-head .num{font-family:Anton,sans-serif;color:var(--a);font-size:22px}
.group-head h2{font-family:Anton,sans-serif;font-weight:400;font-size:clamp(36px,5vw,58px);line-height:1}
.group-head p{grid-column:2;color:var(--mute);margin-top:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:22px}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;overflow:hidden;transition:transform .35s cubic-bezier(.2,.7,.2,1),border-color .35s,box-shadow .35s;animation:up .7s both}
.card:hover{transform:translateY(-6px);border-color:rgba(255,210,63,.45);box-shadow:0 30px 60px -30px rgba(255,170,0,.35)}
.thumb{aspect-ratio:16/10;overflow:hidden;background:#0D0D10}
.thumb img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.card:hover .thumb img{transform:scale(1.05)}
.meta{display:flex;justify-content:space-between;gap:16px;padding:20px 22px 22px}
.label{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--a);font-weight:600}
.meta h3{font-size:22px;margin-top:6px;letter-spacing:-.01em}
.meta p{color:var(--mute);font-size:15px;margin-top:4px}
.go{flex:none;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;transition:background .3s,color .3s,transform .3s}
.card:hover .go{background:var(--a);color:#140C00;transform:rotate(45deg)}
footer{border-top:1px solid var(--line);padding:9vh 0 6vh;text-align:center}
footer h2{font-family:Anton,sans-serif;font-weight:400;font-size:clamp(40px,7vw,92px);line-height:.95}
footer p{color:var(--mute);margin:16px 0 28px}
footer .cta{justify-content:center}
.small{margin-top:7vh;color:#52525B;font-size:13px}
@keyframes up{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@media (max-width:600px){.grid{grid-template-columns:1fr}.btn{padding:11px 16px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head>
<body><div class="glow"></div>
<div class="wrap">
  <nav><a class="brand" href="./"><i></i>Sifat Ahmed</a><span style="display:flex;gap:10px"><a class="btn ghost" href="https://sifat.email" target="_blank" rel="noopener">sifat.email</a><a class="btn ghost" href="https://www.instagram.com/${igUser}/" target="_blank" rel="noopener">${esc(cfg.handle)}</a></span></nav>
  <header>
    <span class="kicker">Full-stack developer · ${total} live demos</span>
    <h1>Websites that<br>look the part.</h1>
    <p>I'm Sifat, a full-stack developer from Bangladesh. These are portfolio and business websites I designed and built: fast, responsive and ready to launch. I also build apps and AI tools, like <a href="https://www.syncaura.site/" style="color:var(--a)">SyncAura</a> and <a href="https://about.sifat.cloud/en/" style="color:var(--a)">Sifat.cloud</a>.</p>
    <div class="cta"><a class="btn primary" href="https://ig.me/m/${igUser}" target="_blank" rel="noopener">Get a website ↗</a><a class="btn ghost" href="#work">See the work ↓</a></div>
  </header>
</div>
<div class="ticker" aria-hidden="true"><div>${Array(2).fill(cfg.posts.flatMap(p => p.sites).map(s => `<span>${esc(s.name)}</span><b>✦</b>`).join('')).join('')}</div></div>
<main class="wrap" id="work">${sections}</main>
<footer><div class="wrap">
  <h2>Want one like these?</h2>
  <p>Send me "${esc(cfg.ctaKeyword)}" on Instagram and tell me about your brand.</p>
  <div class="cta"><a class="btn primary" href="https://ig.me/m/${igUser}" target="_blank" rel="noopener">DM ${esc(cfg.handle)} ↗</a><a class="btn ghost" href="mailto:hello@sifat.email">hello@sifat.email</a></div>
  <p class="small">All brands on this page are fictional demos. Photos from Unsplash.</p>
</div></footer>
</body></html>`;

writeFileSync(resolve(root, cfg.galleryDir, 'index.html'), html);
console.log(`${cfg.galleryDir}/index.html written (${total} demos)`);
