// Renders the animation to MP4 (1920x1080, 24 fps) using headless Chromium + ffmpeg.
// usage: node tools/render.js out.mp4 [workers] [soundtrack.wav] [startSec] [endSec]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os');

(async () => {
  const out = path.resolve(process.argv[2] || 'out.mp4');
  const workers = +(process.argv[3] || 4);
  const wav = process.argv[4] && process.argv[4] !== '-' ? path.resolve(process.argv[4]) : null;
  const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.render-'));
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const url = 'file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../index.html')) + '?render=1';
  const probe = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await probe.goto(url); await probe.waitForFunction('window.ready');
  const { total, fps } = await probe.evaluate(() => window.cues());
  await probe.close();
  const f0 = Math.round((+(process.argv[5] || 0)) * fps), f1 = Math.round((+(process.argv[6] || total)) * fps);
  const N = f1 - f0, per = Math.ceil(N / workers);
  console.log(`frames ${f0}..${f1} (${N}) with ${workers} workers`);
  const t0 = Date.now(); let done = 0;
  const segs = [];
  await Promise.all([...Array(workers).keys()].map(async w => {
    const a = f0 + w * per, b = Math.min(f1, a + per); if (a >= b) return;
    const seg = path.join(tmp, `seg${w}.mp4`); segs[w] = seg;
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', e => console.log('ERR', e.message));
    await page.goto(url); await page.waitForFunction('window.ready');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', String(fps), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < b; i++) {
      const data = await page.evaluate(i => window.frameJPEG(i, 0.94), i);
      const buf = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done++;
      if (done % 240 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${N} frames, ${(done / el).toFixed(1)} fps, eta ${((N - done) / (done / el)).toFixed(0)}s`); }
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await page.close();
  }));
  await browser.close();
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, segs.filter(Boolean).map(s => `file '${s}'`).join('\n'));
  const args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list];
  if (wav) args.push('-ss', String(f0 / fps), '-t', String(N / fps), '-i', wav, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest');
  args.push('-c:v', 'copy', '-movflags', '+faststart', out);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('wrote', out, `in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})();
