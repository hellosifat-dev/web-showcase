// node finish.mjs [slug...]  Adds original music to the rendered reels and keeps each file under 10 MB.
// In: out/<slug>-reel.mp4. Out: out/upload/<slug>-music.mp4 and <slug>-cover.jpg
import { execFileSync as run } from 'node:child_process';
import { mkdirSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
// slug: [style, semitones, tempo, start chord, cover second]
const PLAN = {
  'maison-noor': ['cinematic', 0, 1, 0, 4.6], 'sonora-audio': ['house', 0, 1, 0, 6.5], 'haven-estates': ['lofi', 2, 0.96, 0, 1.5],
  'sifat-ahmed': ['house', -3, 0.96, 1, 4.5], 'ember-oak': ['cinematic', -2, 0.96, 1, 1.5], 'meridian-logistics': ['cinematic', 3, 1.1, 0, 5],
  'kai-motion': ['house', 2, 1.04, 2, 1.6], 'pulse-fitness': ['house', -1, 1.08, 0, 1.6], 'nova-hale': ['cinematic', 5, 1.04, 2, 7],
  'brightsmile': ['lofi', 5, 1.06, 0, 13], 'terra-habitat': ['cinematic', 1, 0.94, 3, 10.5], 'flowly': ['house', 4, 0.98, 3, 16.5],
  'kenzo-arai': ['lofi', -3, 0.92, 0, 16], 'studio-ostra': ['lofi', 3, 1, 0, 1.2], 'arif-dev': ['lofi', -1, 1.04, 0, 1.6],
  'iris-vale': ['cinematic', -4, 1.06, 1, 7], 'mira-sol': ['lofi', 1, 1.1, 0, 1.5]
};
const here = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const only = process.argv.slice(2); mkdirSync(here + 'out/upload', { recursive: true });
const ff = (...a) => run('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
for (const [slug, [style, semi, tempo, turn, cover]] of Object.entries(PLAN)) {
  if (only.length && !only.includes(slug)) continue;
  const src = `${here}out/${slug}-reel.mp4`, out = `${here}out/upload/${slug}-music.mp4`, wav = `${tmpdir()}/${slug}.wav`, log = `${tmpdir()}/${slug}-2pass`;
  const secs = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).toString();
  run('node', [here + 'make-music.mjs', style, secs.toFixed(2), wav, semi, tempo, turn].map(String));
  const kbps = Math.floor(9.3e6 * 8 / secs / 1000) - 200; // 9.3 MB in total, 192 kbit/s of it sound
  const v = ['-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-b:v', kbps + 'k', '-maxrate', kbps * 2 + 'k', '-bufsize', kbps * 3 + 'k', '-passlogfile', log];
  ff('-i', src, ...v, '-pass', '1', '-an', '-f', 'null', '-');
  ff('-i', src, '-i', wav, '-map', '0:v', '-map', '1:a', ...v, '-pass', '2', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '44100', '-shortest', '-movflags', '+faststart', out);
  ff('-ss', String(cover), '-i', src, '-frames:v', '1', '-q:v', '2', `${here}out/upload/${slug}-cover.jpg`);
  [wav, log + '-0.log', log + '-0.log.mbtree'].forEach((f) => rmSync(f, { force: true }));
  console.log(slug, style, secs.toFixed(1) + 's', (statSync(out).size / 1e6).toFixed(2) + ' MB');
}
