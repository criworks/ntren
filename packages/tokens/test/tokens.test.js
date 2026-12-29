'use strict';
const test = require('node:test'); const a = require('node:assert/strict'); const t = require('..');
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (x, y) => { const [m, n] = [lum(x), lum(y)].sort((p, q) => q - p); return (m + 0.05) / (n + 0.05); };
for (const [i, modo] of ['claro', 'oscuro'].entries()) {
  for (const [txt, fondo] of t.PARES_DE_TEXTO) test(`contraste AA en ${modo}: ${txt} sobre ${fondo}`, () => {
    const c = contraste(t.SEMANTICOS[txt][i], t.SEMANTICOS[fondo][i]); a.ok(c >= 4.5, c.toFixed(2));
  });
  test(`el músculo principal se distingue del que ayuda y del reposo en ${modo}`, () => {
    const [x, y, z] = ['musculo-principal', 'musculo-ayuda', 'musculo-reposo'].map((k) => t.SEMANTICOS[k][i]);
    a.ok(contraste(x, y) >= 1.8, contraste(x, y).toFixed(2)); a.ok(contraste(x, z) >= 3, contraste(x, z).toFixed(2));
  });
}
test('todo color es un hex completo', () => { for (const v of Object.values(t.PALETA)) a.match(v, /^#[0-9a-f]{6}$/); });
