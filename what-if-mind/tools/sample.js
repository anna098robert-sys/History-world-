// prints sample timestamps (75% through each narration line) for a scene: node tools/sample.js hook
const fs = require('fs'); eval(fs.readFileSync(__dirname + '/../timing.js', 'utf8').replace('const TIMING', 'global.TIMING'));
const ids = process.argv.slice(2);
console.log(TIMING.lines.filter(l => !ids.length || ids.includes(l.scene)).map(l => (l.start + l.dur * 0.75).toFixed(2)).join(','));
