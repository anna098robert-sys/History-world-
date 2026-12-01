// node tools/contact.js out.png t1,t2,... [cols]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [,, out, times, cols] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message, e.stack)); p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, '../index.html')) + '?contact=' + times + '&cols=' + (cols || 4));
  await p.waitForFunction('window.done', null, { timeout: 60000 });
  await (await p.$('#c')).screenshot({ path: out }); await b.close();
})();
