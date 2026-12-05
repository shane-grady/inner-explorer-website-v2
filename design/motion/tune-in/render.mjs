// Renders index.html to MP4, frame by frame (deterministic renderAt(t)).
// Usage: node render.mjs [out.mp4] [fps] [workers]
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(process.argv[2] || 'tune-in.mp4');
const fps = +(process.argv[3] || 30),
  workers = +(process.argv[4] || 4);
const html = 'file://' + path.resolve(__dirname, 'index.html') + '?render=1';
(async () => {
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  );
  const probe = await browser.newPage();
  await probe.goto(html);
  const dur = await probe.evaluate(() => window.DURATION);
  await probe.close();
  const total = Math.round(dur * fps),
    per = Math.ceil(total / workers);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ie-render-'));
  const started = Date.now();
  const parts = await Promise.all(
    [...Array(workers)].map(async (_, w) => {
      const a = w * per,
        b = Math.min(total, a + per),
        file = path.join(tmp, `part${w}.mp4`);
      const ff = spawn(
        'ffmpeg',
        [
          '-v',
          'error',
          '-y',
          '-f',
          'image2pipe',
          '-framerate',
          String(fps),
          '-c:v',
          'mjpeg',
          '-i',
          '-',
          '-c:v',
          'libx264',
          '-preset',
          'slow',
          '-crf',
          '17',
          '-pix_fmt',
          'yuv420p',
          '-r',
          String(fps),
          file,
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      );
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      await page.goto(html, { waitUntil: 'networkidle' });
      await page.evaluate(() => window.ready);
      await page.waitForTimeout(300);
      for (let f = a; f < b; f++) {
        await page.evaluate((t) => window.renderAt(t), f / fps);
        const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        if (w === 0 && (f - a) % 60 === 0)
          console.log(`worker0 ${f - a}/${b - a}  ${((Date.now() - started) / 1000).toFixed(0)}s`);
      }
      ff.stdin.end();
      await new Promise((r) => ff.on('close', r));
      await page.close();
      return file;
    }),
  );
  await browser.close();
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    list,
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    out,
  ]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`done: ${out} (${total} frames, ${((Date.now() - started) / 1000).toFixed(0)}s)`);
})();
