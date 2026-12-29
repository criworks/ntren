'use strict';
process.env.TZ = 'Asia/Tokyo';
const test = require('node:test'); const a = require('node:assert/strict'); const d = require('..');
const Z = 'America/Santiago', T = Date.parse('2026-12-28T12:00:00Z');
// Lleva una sesión como lo hará la app: solo guarda hechos.
function sesion(id, dia, pasos, letra = 'A', series = 2) {
  let t = T + dia * 864e5; const ev = [], vivos = [];
  const p = d.empezar({ tipo: 'fuerza', letra, series }, { ahora: t, zona: Z, sesionId: id }); ev.push(p.valor.evento); vivos.push(p.valor.sesion);
  for (const x of pasos) { t += 100000; const r = d.registrar(ev, x, { ahora: t }); a.ok(r.ok, r.errores.join()); ev.push(r.valor.evento); vivos.push(r.valor.sesion); }
  return { ev, vivo: vivos.at(-1) };
}
const S = (id, cantidad, kg) => ({ tipo: 'serie', id, cantidad, kg, ...(kg === undefined ? {} : { montaje: 'mancuerna' }) }), fin = { tipo: 'terminar' };
const curl = (id, dia, ...n) => sesion(id, dia, [...n.map(([c, k]) => S('curl', c, k)), fin]).ev;

test('replay: lo derivado de los hechos guardados es idéntico a lo que se vio en vivo', () => {
  const { ev, vivo } = sesion('x', 0, [S('calentamiento'), S('goblet', 10, 8), { tipo: 'sumar-descanso' }, S('goblet', 9, 8), { tipo: 'deshacer', id: 'goblet' }, { tipo: 'corregir', id: 'goblet', serie: 0, cantidad: 12, kg: 10 }, { tipo: 'saltar', id: 'flexion' }, { tipo: 'cortar-descanso' }, S('remo1', 8, 8), fin]);
  a.deepEqual(d.derivar(JSON.parse(JSON.stringify(ev))), vivo); a.deepEqual(vivo.items[1].series.map((s) => [s.cantidad, s.kg]), [[12, 10]]);
});
test('cambiar el plan mañana no mueve el histórico', () => {
  const { ev, vivo } = sesion('x', 0, [S('goblet', 10, 8)]); const g = d.EJERCICIOS.find((e) => e.id === 'goblet'), antes = [g.descansoSeg, g.sesion];
  try { g.descansoSeg = 10; g.sesion = 'B'; a.deepEqual(d.derivar(ev), vivo); } finally { [g.descansoSeg, g.sesion] = antes; }
});
test('la app se cierra a mitad de sesión: los hechos bastan para seguir', () => {
  const { ev } = sesion('x', 0, [S('calentamiento'), S('goblet', 10, 8)]); const s = d.derivar(ev);
  a.equal(d.siguiente(s), 'goblet'); a.equal(d.descansoRestante(s, ev.at(-1).en + 30000), 60);
});
test('un hecho perdido se nota', () => { const { ev } = sesion('x', 0, [S('goblet', 10, 8), S('goblet', 10, 8)]); a.throws(() => d.derivar([ev[0], ev[2]]), /ausente/); });
test('el historial alimenta al plan', () => {
  const pasos = ['goblet', 'flexion', 'remo1', 'puente'].flatMap((x) => [S(x, 10), S(x, 10)]); const h = d.historial([...sesion('2', 2, [fin], 'B').ev, ...sesion('1', 0, [...pasos, fin]).ev]);
  a.deepEqual(h.map((x) => [x.sesionId, x.cuenta]), [['1', true], ['2', false]]); a.equal(d.letraQueToca(h, '2027-01-01'), 'B');
});
test('marcar sin números se acepta; números imposibles no', () => {
  const { ev } = sesion('x', 0, [{ tipo: 'serie', id: 'goblet' }]); const e = (o) => d.registrar(ev, { tipo: 'serie', id: 'goblet', ...o }, { ahora: T }).errores[0];
  a.equal(e({ cantidad: 0 }), 'cantidad-invalida'); a.equal(e({ cantidad: 10, kg: -2 }), 'peso-invalido'); a.equal(e({ cantidad: 10, kg: NaN }), 'peso-invalido'); a.equal(e({ cantidad: 10, kg: 0 }), undefined);
});
test('sugiere lo de la vez pasada, y lo de hoy manda si ya cambió', () => {
  const h = d.historial(curl('1', 0, [12, 6], [10, 6])); a.deepEqual(d.sugerirSerie(h, null, 'curl', 1), { cantidad: 10, kg: 6, montaje: 'mancuerna', origen: 'anterior' });
  const hoy = sesion('2', 2, [S('curl', 11, 8)]).vivo; a.deepEqual(d.sugerirSerie(h, hoy, 'curl', 1), { cantidad: 11, kg: 8, montaje: 'mancuerna', origen: 'hoy' });
  a.deepEqual(d.sugerirSerie([], null, 'curl', 0), { cantidad: 10, kg: 3, montaje: 'barra-z', origen: 'inicio' });
});
test('6 kg en barra Z no son 6 kg en mancuerna', () => {
  const v = (id, dia, montaje) => sesion(id, dia, [...[1, 2].map(() => ({ ...S('curl', 15, 6), montaje })), fin]).ev;
  a.equal(d.listoParaSubir(d.historial([...v('1', 0, 'par'), ...v('2', 2, 'barra-z')]), 'curl'), false);
  a.equal(d.listoParaSubir(d.historial([...v('1', 0, 'par'), ...v('2', 2, 'par')]), 'curl'), true);
});
test('subir de peso: máximo del rango, todas las series, mismo peso, dos veces seguidas', () => {
  const l = (...e) => d.listoParaSubir(d.historial(e.flat()), 'curl'), ok = [[15, 6], [15, 6]];
  a.equal(l(curl('1', 0, ...ok), curl('2', 2, ...ok)), true); a.equal(l(curl('1', 0, ...ok)), false);
  a.equal(l(curl('1', 0, ...ok), curl('2', 2, [15, 6], [14, 6])), false); a.equal(l(curl('1', 0, ...ok), curl('2', 2, [15, 6])), false);
  a.equal(l(curl('1', 0, ...ok), curl('2', 2, [15, 8], [15, 8])), false); a.equal(l(curl('0', 0, ...ok), curl('1', 2, ...ok), curl('2', 4, [9, 8], [9, 8])), false);
});
