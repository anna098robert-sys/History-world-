// Dumps the music/SFX cue sheet from scenes.js as JSON (no browser needed)
const fs = require('fs'), path = require('path');
global.document = { createElement: () => ({ getContext: () => ({}) }) };
const src = ['engine.js', 'characters.js', 'backgrounds.js', 'scenes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
const cues = new Function(src + '\nreturn cueSheet();')();
fs.writeFileSync(process.argv[2] || 'cues.json', JSON.stringify(cues, null, 1));
console.log('total', cues.total, 'music cues', cues.music.length, 'sfx', cues.sfx.length);
console.log([...new Set(cues.sfx.map(s => s.name))].join(' '));
console.log([...new Set(cues.music.map(s => s.style))].join(' '));
