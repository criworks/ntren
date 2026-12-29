'use strict';
const test = require('node:test'); const a = require('node:assert/strict'); const d = require('..');
const E = d.EQUIPO_INICIAL, k = (m, e = E) => d.cargasPosibles(e, m).map((c) => c.discos);
test('cargas reales con 4 discos de 2,5 y 4 de 1,5', () => {
  a.deepEqual(k('mancuerna'), [0, 3, 5, 6, 8, 10, 11, 13, 16]); a.deepEqual(k('barra-z'), k('mancuerna')); a.deepEqual(k('par'), [0, 3, 5, 8]);
});
test('ningún armado usa más discos de los que hay', () => {
  for (const m of ['mancuerna', 'par', 'barra-z']) for (const c of d.cargasPosibles(E, m)) for (const x of E.discos) a.ok(c.porLado.filter((p) => p === x.kg).length * 2 * d.MONTAJES[m][1] <= x.cantidad);
});
test('la barra sin pesar no se cuenta como 0', () => {
  a.equal(d.cargasPosibles({ ...E, barras: { mancuerna: { cantidad: 2, kg: null } } }, 'par')[1].total, null);
  a.equal(d.cargasPosibles({ ...E, barras: { mancuerna: { cantidad: 2, kg: 2 } } }, 'par')[1].total, 5);
});
test('el total suma la barra sin decimales basura', () => {
  a.deepEqual(d.cargasPosibles(E, 'par').map((c) => c.total), [2, 5, 7, 10]); a.equal(d.cargasPosibles(E, 'barra-z').at(-1).total, 22);
});
test('mover el peso solo pasa por cargas armables', () => {
  a.equal(d.moverCarga(E, 'par', 5, 1), 8); a.equal(d.moverCarga(E, 'par', 8, 1), 8); a.equal(d.moverCarga(E, 'par', 0, -1), 0); a.equal(d.moverCarga(E, 'mancuerna', 7, -1), 6); a.equal(d.pesoTotal(E, 'barra-z', 3), 9);
});
test('todo punto de partida se puede armar', () => {
  for (const e of d.EJERCICIOS.filter((x) => d.llevaPeso(x.id))) { const s = d.sugerirSerie([], null, e.id, 0); a.ok(d.cargasPosibles(E, s.montaje).some((c) => c.discos === s.kg), e.id); }
});
test('siguiente carga, y tope', () => { a.equal(d.siguienteCarga(E, 'par', 5).discos, 8); a.equal(d.siguienteCarga(E, 'par', 8), null); });
test('comprar discos abre cargas nuevas sin tocar código', () => a.deepEqual(k('par', { ...E, discos: [...E.discos, { kg: 5, cantidad: 4 }] }), [0, 3, 5, 8, 10, 13, 15, 18]));
