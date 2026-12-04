// Dumps the music / SFX / speech cue sheet as JSON (no browser needed)
const fs = require('fs'), path = require('path');
global.document = { createElement: () => ({ getContext: () => ({}) }) };
const A = f => fs.readFileSync(path.join(__dirname, '..', '..', 'animation', f), 'utf8');
const B = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const C = f => fs.readFileSync(path.join(__dirname, '..', '..', 'what-if-1000-years', f), 'utf8');
const Cr = f => fs.readFileSync(path.join(__dirname, '..', '..', 'what-if-crush', f), 'utf8');
const src = [A('engine.js'), A('characters.js'), A('backgrounds.js'), B('timing.js'), Cr('kids.js'), Cr('env.js'), B('mind.js'), B('editor.js'), B('scenes.js')].join('\n');
const cues = new Function(src + '\nreturn cueSheet();')();
fs.writeFileSync(process.argv[2] || 'cues.json', JSON.stringify(cues));
console.log('total', cues.total, 'music', cues.music.length, 'sfx', cues.sfx.length, 'speech', cues.speech.length);
