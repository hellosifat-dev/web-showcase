// Runs in the page before its own scripts: time only moves when __step(ms) is called.
// Covers performance.now, Date, timers, requestAnimationFrame, CSS animations and transitions.
export function clock() {
  let now = 0, id = 1; const base = new Date(2026, 5, 14, 18, 30).getTime(), timers = new Map(), D = Date; let raf = new Map();
  performance.now = () => now;
  window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(base + now); } static now() { return base + now; } };
  const add = (f, ms, every, a) => { const k = id++; timers.set(k, { f, at: now + Math.max(0, +ms || 0), every, a }); return k; };
  window.setTimeout = (f, ms, ...a) => add(f, ms, 0, a); window.setInterval = (f, ms, ...a) => add(f, ms, Math.max(4, +ms || 0), a);
  window.clearTimeout = window.clearInterval = (k) => { timers.delete(k); };
  window.requestAnimationFrame = (f) => { const k = id++; raf.set(k, f); return k; }; window.cancelAnimationFrame = (k) => { raf.delete(k); };
  window.requestIdleCallback = (f) => add(() => f({ didTimeout: false, timeRemaining: () => 20 }), 1, 0, []); window.cancelIdleCallback = window.clearTimeout;
  const call = (f, a) => { try { typeof f === 'function' ? f(...a) : 0; } catch (e) { console.error(e); } };
  const born = new WeakMap();
  const anims = () => { for (const a of document.getAnimations()) {
    if (a.timeline && a.timeline !== document.timeline) continue;
    if (!born.has(a)) { if (a.playState === 'paused') continue; a.pause(); born.set(a, { at: now, t: 0 }); a.currentTime = 0; continue; }
    const t = now - born.get(a).at, end = a.effect?.getComputedTiming().endTime ?? 0;
    if (Number.isFinite(end) && t >= end) { try { a.finish(); } catch { /* gone */ } } else a.currentTime = t;
  } };
  window.__step = async (dt) => {
    const until = now + dt;
    for (let n = 0; n < 2000; n++) { // timers in order, letting promises run in between
      let best = null, bk; for (const [k, t] of timers) if (t.at <= until && (!best || t.at < best.at)) { best = t; bk = k; }
      if (!best) break; now = Math.max(now, best.at); if (best.every) best.at = now + best.every; else timers.delete(bk);
      call(best.f, best.a); await null; await null; await null;
    }
    now = until; anims(); const q = raf; raf = new Map(); for (const f of q.values()) call(f, [now]); await null; await null; anims();
  };
}
