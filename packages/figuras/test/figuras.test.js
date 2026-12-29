'use strict';
const test = require('node:test'); const a = require('node:assert/strict'); const f = require('..'); const d = require('@ntren/dominio');
const largo = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
test('cada ejercicio del catálogo tiene figura, y no sobra ninguna', () => a.deepEqual(Object.keys(f.POSES).sort(), d.EJERCICIOS.map((e) => e.id).sort()));
test('cada músculo del catálogo existe en el mapa', () => { for (const m of Object.keys(d.MUSCULOS)) a.ok(f.MAPA.frente[m] || f.MAPA.espalda[m], m); });
test('brazos y piernas no se estiran durante el movimiento', () => {
  for (const id of Object.keys(f.POSES)) for (let t = 0; t <= 1; t += 0.1) for (const x of f.figura(id, t)) if (x.tipo === 'linea' && x.puntos.length === 3 && ['cuerpo', 'lejos'].includes(x.tono)) {
    const [p, q, r] = x.puntos; if (f.POSES[id].frente && x.ancho === 12) continue; const [m, n] = x.ancho === 12 ? [34, 33] : [24, 22]; a.ok(Math.abs(largo(p, q) - m) < 0.1 && Math.abs(largo(q, r) - n) < 0.1, `${id} ${t}`);
  }
});
test('todas las coordenadas son números', () => { for (const id of Object.keys(f.POSES)) for (const t of [0, 0.5, 1]) a.doesNotMatch(JSON.stringify(f.figura(id, t)), /null|NaN/, id); });
test('vaivén: parte abajo, llega arriba, vuelve', () => { a.equal(f.vaiven(0), 0); a.equal(f.vaiven(1700), 1); a.equal(f.vaiven(3900), 0); });
