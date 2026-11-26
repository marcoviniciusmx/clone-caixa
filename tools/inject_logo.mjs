// Copia os paths do logo vetorizado para um <symbol> dentro do index.html e para src/brand.js
import fs from 'fs';
const svg = fs.readFileSync('public/brand/caixa-logo.svg', 'utf8');
const vb = svg.match(/viewBox="([^"]+)"/)[1];
const [blue, orange] = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const sym = `<!--LOGO--><symbol id="caixa-logo" viewBox="${vb}"><path fill="currentColor" fill-rule="evenodd" d="${blue}"/><path fill="var(--logo-o, #FF8916)" fill-rule="evenodd" d="${orange}"/></symbol><!--/LOGO-->`;
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(/<!--LOGO-->(.*?<!--\/LOGO-->)?/s, sym);
fs.writeFileSync('index.html', html);
fs.writeFileSync('src/brand.js', `// gerado por tools/inject_logo.mjs\nexport const LOGO_VB = ${JSON.stringify(vb.split(' ').map(Number))};\nexport const LOGO_BLUE = ${JSON.stringify(blue)};\nexport const LOGO_ORANGE = ${JSON.stringify(orange)};\n`);
console.log('ok', vb, blue.length, orange.length);
