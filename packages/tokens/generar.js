'use strict';
const fs = require('node:fs'), path = require('node:path'), t = require('.');
const aviso = 'Generado por packages/tokens/generar.js. No editar: cambia index.js y corre npm run tokens:generar';
// Canales separados ("211 48 31"): es lo que esperan los componentes tipo Shadcn para aplicar transparencia.
const canales = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
const vars = (n) => Object.entries(t.SEMANTICOS).map(([k, v]) => `    --${k}: ${canales(v[n])};`).join('\n');
const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, `${v}px`]));
const tema = {
  colors: Object.fromEntries(Object.keys(t.SEMANTICOS).map((k) => [k, `rgb(var(--${k}) / <alpha-value>)`])),
  fontFamily: Object.fromEntries(Object.entries(t.FUENTES).map(([k, v]) => [k, [v]])),
  fontSize: Object.fromEntries(Object.entries(t.TEXTO).map(([k, [a, b]]) => [k, [`${a}px`, { lineHeight: `${b}px` }]])),
  spacing: { 0: '0px', ...px(t.ESPACIO) }, borderRadius: { none: '0px', ...px(t.RADIO) },
  minHeight: { tactil: `${t.TACTIL.minimo}px`, accion: `${t.TACTIL.accion}px` },
};
const salidas = {
  'global.css': `/* ${aviso} */\n@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n@layer base {\n  :root {\n${vars(0)}\n  }\n  @media (prefers-color-scheme: dark) {\n    :root {\n${vars(1).replace(/^/gm, '  ')}\n    }\n  }\n}\n`,
  'tema-tailwind.js': `// ${aviso}\nmodule.exports = ${JSON.stringify(tema, null, 2)};\n`,
};
module.exports = { salidas };
if (require.main === module) {
  const dir = path.join(__dirname, 'generado'), viejos = [];
  for (const [n, txt] of Object.entries(salidas)) {
    const f = path.join(dir, n);
    if (!process.argv.includes('--check')) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, txt); }
    else if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== txt) viejos.push(n);
  }
  if (viejos.length) { console.error(`Desincronizado: ${viejos.join(', ')}. Corre npm run tokens:generar`); process.exit(1); }
}
