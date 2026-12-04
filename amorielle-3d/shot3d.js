const { chromium } = require('playwright'); const path = require('path');
(async () => { const [,, page, out] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto('http://localhost:8765/' + page); await p.waitForFunction('window.done', null, { timeout: 120000 });
  await p.screenshot({ path: out }); await b.close(); })();
