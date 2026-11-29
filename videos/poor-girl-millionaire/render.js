// Renders scene.html frame-by-frame to JPEGs using the pre-installed Playwright Chromium.
// Usage: node render.js <outDir> [fps=30] [workers=4] [onlyTimes=comma,list]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const outDir = process.argv[2] || 'frames';
  const fps = +(process.argv[3] || 30);
  const workers = +(process.argv[4] || 4);
  const only = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const url = 'file://' + path.resolve(__dirname, 'scene.html');

  const probe = await browser.newPage();
  await probe.goto(url);
  const duration = await probe.evaluate(() => window.DURATION);
  await probe.close();

  const times = only || Array.from({ length: Math.round(duration * fps) }, (_, i) => i / fps);
  let next = 0, done = 0;
  async function worker() {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.goto(url);
    await page.evaluate(() => window.ready);
    while (next < times.length) {
      const i = next++;
      await page.evaluate(t => window.render(t), times[i]);
      const name = only ? `t_${times[i].toFixed(2)}.jpg` : `f_${String(i).padStart(5, '0')}.jpg`;
      await page.screenshot({ path: path.join(outDir, name), type: 'jpeg', quality: 92 });
      if (++done % 100 === 0) console.log(`${done}/${times.length}`);
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: workers }, worker));
  await browser.close();
  console.log('done', times.length, 'frames');
})();
