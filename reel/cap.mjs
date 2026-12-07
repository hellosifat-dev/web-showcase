// Shared: record a Playwright page via CDP screencast into a constant-30fps MP4.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
export const FFMPEG = 'C:/Users/hello/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe';
export async function startCapture(page, dir, w, h) {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = []; let pending = [];
  cdp.on('Page.screencastFrame', (f) => {
    const name = `f${String(frames.length).padStart(6, '0')}.jpg`;
    frames.push({ name, t: f.metadata.timestamp });
    pending.push(Promise.resolve().then(() => writeFileSync(`${dir}/${name}`, Buffer.from(f.data, 'base64'))));
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
  return async function stop(out, { tail = 0.5 } = {}) {
    await cdp.send('Page.stopScreencast');
    await Promise.all(pending);
    let txt = 'ffconcat version 1.0\n';
    frames.forEach((f, i) => {
      const d = i < frames.length - 1 ? frames[i + 1].t - f.t : tail;
      txt += `file ${f.name}\nduration ${Math.max(0.001, d).toFixed(4)}\n`;
    });
    txt += `file ${frames[frames.length - 1].name}\n`;
    writeFileSync(`${dir}/list.txt`, txt);
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`,
      '-vf', `fps=30,scale=${w}:${h}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-g', '10', '-movflags', '+faststart', out]);
    return { frames: frames.length, seconds: frames.length ? frames[frames.length - 1].t - frames[0].t : 0 };
  };
}
export const GPU_ARGS = ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--autoplay-policy=no-user-gesture-required'];
