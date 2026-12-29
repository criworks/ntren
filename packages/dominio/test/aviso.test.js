'use strict';
const test = require('node:test'); const a = require('node:assert/strict'); const d = require('..');
const T = 1e12, aj = d.AJUSTES_INICIALES, s = (o) => ({ tipo: 'fuerza', fin: null, inicio: T, minutos: null, descanso: { id: 'curl', desde: T, hasta: T + 60000 }, ...o });
test('cada par de switches tiene su canal', () => {
  const v = d.CANALES.map(({ id, sonido, vibracion }) => [d.avisoDe({ sesion: s(), ahora: T, ajustes: { ...aj, sonido, vibracion } }).canal, id]); for (const [x, y] of v) a.equal(x, y); a.equal(new Set(v.map((x) => x[0])).size, 4);
});
test('avisa al terminar el descanso, y no después', () => { a.equal(d.avisoDe({ sesion: s(), ahora: T, ajustes: aj }).en, T + 60000); a.equal(d.avisoDe({ sesion: s(), ahora: T + 60000, ajustes: aj }), null); });
test('sin descanso o con la sesión terminada no hay aviso', () => { a.equal(d.avisoDe({ sesion: s({ descanso: null }), ahora: T, ajustes: aj }), null); a.equal(d.avisoDe({ sesion: s({ fin: T }), ahora: T, ajustes: aj }), null); });
test('en una plancha manda el aguante; en la caminata, el tiempo previsto', () => {
  a.deepEqual(d.avisoDe({ sesion: s(), aguante: { id: 'plancha', inicio: T }, ahora: T, ajustes: aj }), { en: T + 45000, motivo: 'aguante', id: 'plancha', canal: 'fin-sv' });
  a.equal(d.avisoDe({ sesion: s({ tipo: 'caminata', minutos: 30, descanso: null }), ahora: T, ajustes: aj }).en, T + 1800000);
});
test('ajustes viejos o dañados no apagan nada por error', () => { a.deepEqual(d.leerAjustes({ sonido: false, vibracion: 'no' }), { ...aj, sonido: false }); a.deepEqual(d.leerAjustes(null), aj); });
