// Builds the single self-contained Leo's Room page from src/*.js + template.html
//   node build.mjs  ->  dist/index.html (standalone, open anywhere) + dist/artifact.html (for the claude.ai viewer)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
const files = readdirSync('src').filter(f => f.endsWith('.js')).sort();
// loading stages: after each file the page gets a chance to draw the progress screen
const LABEL = [['00', 'Mixing the paint'], ['03', 'Waking up the graphics'], ['04_', 'Raising the walls'], ['04a', 'Shaping the hills'], ['04b', 'Planting the banyan and the garden'], ['05', 'Making the furniture'],
  ['06', 'Hanging the curtains'], ['07_', 'Putting things in their places'], ['07c', 'Growing the grass'], ['08', 'Lighting the lamps'], ['09', 'Tuning the sounds'], ['10', 'Opening the doors'], ['11', 'Setting up the cameras'],
  ['14', 'Waking the dragonflies'], ['17', 'Filling the workshop'], ['19', 'Watering the garden'], ['21', 'Oiling the bicycle'], ['23', 'Laying out the paints'], ['26', 'Dusting the old mill'], ['27', 'Waking Leo up'], ['28', 'Final touches']];
const WEIGHT = { '04b': 14, '07_': 7, '10_': 16, '04_': 4, '03_': 3 };
const wOf = f => { for (const k in WEIGHT) if (f.startsWith(k)) return WEIGHT[k]; return 1; };
const total = files.reduce((a, f) => a + wOf(f), 0); let acc = 0;
const labelOf = f => { let l = null; for (const [k, t] of LABEL) if (f.startsWith(k)) l = t; return l; };
const js = files.map((f, i) => { const next = files[i + 1], lab = next ? labelOf(next) : 'Mixing the paint'; acc += wOf(f);
  return `// ===== ${f} =====\n` + readFileSync('src/' + f, 'utf8') + `\n;await __Y(${(acc / total * 88).toFixed(1)}, ${JSON.stringify((lab || '') + '…')});`; }).join('\n')
  + `\nawait shadersReady(f => __Y(88 + f * 9, 'Mixing the paint…'));\n__Y(98, 'Waking up the world…'); for (const f of __READY) f();\nawait new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));\n__LOADED();`;
const wrapped = `(async()=>{try{\n${js}\n}catch(e){console.error(e);const m=document.getElementById('loadMsg');if(m)m.textContent='Could not start: '+e.message;}})();`;
const vendor = readFileSync('vendor/cannon.min.js', 'utf8') + '\n' + readFileSync('vendor/mp4muxer.min.js', 'utf8');
const tpl = readFileSync('template.html', 'utf8').replace('<script>\n/*SCRIPT*/', () => '<script>\n' + vendor + '\n</script>\n<script>\n/*SCRIPT*/').replace('/*SCRIPT*/', () => wrapped);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/artifact.html', tpl);
writeFileSync('dist/index.html', `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n` +
  tpl.replace(/<div id="app">/, '</head>\n<body>\n<div id="app">') + '\n</body>\n</html>\n');
console.log('dist/index.html', (tpl.length / 1024).toFixed(1) + ' kB');
