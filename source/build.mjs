// Builds the single self-contained Leo's Room page from src/*.js + template.html
//   node build.mjs  ->  dist/index.html (standalone, open anywhere) + dist/artifact.html (for the claude.ai viewer)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
const files = readdirSync('src').filter(f => f.endsWith('.js')).sort();
const js = files.map(f => `// ===== ${f} =====\n` + readFileSync('src/' + f, 'utf8')).join('\n');
const wrapped = `(()=>{try{\n${js}\n}catch(e){console.error(e);const m=document.getElementById('loadMsg');if(m)m.textContent='Could not start: '+e.message;}})();`;
const vendor = readFileSync('vendor/cannon.min.js', 'utf8') + '\n' + readFileSync('vendor/mp4muxer.min.js', 'utf8');
const tpl = readFileSync('template.html', 'utf8').replace('<script>\n/*SCRIPT*/', () => '<script>\n' + vendor + '\n</script>\n<script>\n/*SCRIPT*/').replace('/*SCRIPT*/', () => wrapped);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/artifact.html', tpl);
writeFileSync('dist/index.html', `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n` +
  tpl.replace(/<div id="app">/, '</head>\n<body>\n<div id="app">') + '\n</body>\n</html>\n');
console.log('dist/index.html', (tpl.length / 1024).toFixed(1) + ' kB');
