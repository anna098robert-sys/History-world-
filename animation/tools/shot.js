// node tools/shot.js page.html out.png  -> screenshot of a test page once window.done is set
const { chromium } = require('playwright'); const path = require('path');
(async () => { const [,, page, out] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(page)); await p.waitForFunction('window.done', null, { timeout: 20000 });
  await p.screenshot({ path: out }); await b.close(); })();
