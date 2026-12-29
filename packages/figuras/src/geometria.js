'use strict';
// Geometría pura: devuelve formas, no dibuja. Así se prueba sin pantalla.
const POSES = require('./poses');
const LARGO = { a: [24, 22], f: [34, 33] };
const rad = (x) => (x * Math.PI) / 180;
const mover = (p, ang, l) => [p[0] + l * Math.cos(rad(ang)), p[1] - l * Math.sin(rad(ang))];
const angulo = (p, q) => (Math.atan2(p[1] - q[1], q[0] - p[0]) * 180) / Math.PI;
const mezcla = (a, b, t) => a + (b - a) * t;
const cercano = (a, b) => b + 360 * Math.round((a - b) / 360);

/** Dado hombro y mano (o cadera y pie), encuentra el codo (o la rodilla). */
function articular(p, q, [a, b], lado) {
  const d = Math.max(8, Math.min(a + b - 0.01, Math.hypot(q[0] - p[0], q[1] - p[1])));
  const u = angulo(p, q) + (lado * Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))) * 180) / Math.PI;
  return { u, l: angulo(mover(p, u, a), mover(p, angulo(p, q), d)) };
}
const hombro = (o) => mover(o.h, o.t, 44);

function extremidad(e, k, t, origen) {
  const x = e.A[k], y = e.B[k];
  if (!x) return null;
  const g = k[0], s = g === 'f' ? 1 : -1;
  // Mano o pie que no se mueve queda clavado en su punto; el resto gira por ángulos.
  const fijo = Array.isArray(x) && Array.isArray(y) && x[0] === y[0] && x[1] === y[1];
  let r;
  if (fijo && !esAngulo(x)) r = articular(origen, x, LARGO[g], s);
  else {
    const ang = (P, v) => (Array.isArray(v) ? (esAngulo(v) ? { u: v[0], l: v[1] } : articular(g === 'f' ? P.h : hombro(P), v, LARGO[g], s)) : v);
    const a = ang(e.A, x), b = ang(e.B, y);
    r = { u: mezcla(a.u, cercano(a.u, b.u), t), l: mezcla(a.l, cercano(a.l, b.l), t) };
  }
  const m = mover(origen, r.u, LARGO[g][0]);
  return [origen, m, mover(m, r.l, LARGO[g][1])];
}
const esAngulo = (v) => v[0] === -90 && v[1] === -90;
const linea = (puntos, ancho, tono) => ({ tipo: 'linea', puntos, ancho, tono });
const peso = ([x, y], giro = 0) => ({ tipo: 'peso', x, y, giro });

function deFrente(e, t) {
  const u = mezcla(e.A.a.u, e.B.a.u, t), l = mezcla(e.A.a.l, e.B.a.l, t);
  const o = [linea([[93, 70], [91, 103], [90, 136]], 12, 'cuerpo'), linea([[107, 70], [109, 103], [110, 136]], 12, 'cuerpo'), { tipo: 'torso', tono: 'cuerpo' }, { tipo: 'circulo', x: 100, y: 6, r: 10, tono: 'cuerpo' }];
  for (const s of [1, -1]) {
    // Un brazo a la vez: el otro descansa abajo, sin peso.
    const quieto = e.unBrazo && s === -1, a = [116, 28], b = mover(a, quieto ? -85 : u, 24), c = mover(b, quieto ? -88 : l, 22);
    const esp = [a, b, c].map((p) => [100 + s * (p[0] - 100), p[1]]);
    o.push(linea(esp, 9, 'cuerpo')); if (!quieto) o.push(peso(esp[2]));
  }
  return o;
}

function figura(id, t) {
  const e = POSES[id];
  if (!e) return [];
  const o = [linea([[0, 142], [200, 142]], 2, 'piso')];
  if (e.apoyo === 'silla') for (const p of [[[130, 107], [172, 107]], [[136, 107], [136, 142]], [[166, 107], [166, 142]], [[172, 107], [172, 66]]]) o.push(linea(p, 5, 'apoyo'));
  if (e.apoyo === 'cajon') o.push({ tipo: 'rect', x: 114, y: 113, ancho: 60, alto: 28, tono: 'apoyo' });
  if (e.frente) return [...o, ...deFrente(e, t)];
  const h = [mezcla(e.A.h[0], e.B.h[0], t), mezcla(e.A.h[1], e.B.h[1], t)], T = mezcla(e.A.t, e.B.t, t), S = mover(h, T, 44);
  const pie = mezcla(e.A.ft ?? 0, e.B.ft ?? 0, t), acostado = Boolean(e.A.up);
  const pierna = (k, tono) => { const l = extremidad(e, k, t, h); return l ? [linea(l, 12, tono), linea([l[2], mover(l[2], pie, 12)], 7, tono)] : []; };
  const brazo2 = extremidad(e, 'a2', t, S), brazo = extremidad(e, 'a', t, S), cabeza = mover(S, acostado ? 180 : T, 20);
  o.push(...pierna('f2', 'lejos'));
  if (brazo2) o.push(linea(brazo2, 8, 'lejos'));
  o.push(...pierna('f', 'cuerpo'), linea([h, S], 17, 'cuerpo'), { tipo: 'circulo', x: cabeza[0], y: cabeza[1] - (acostado ? 2 : 0), r: 10, tono: 'cuerpo' });
  o.push(linea(brazo, 13, 'borde'), linea(brazo, 8, 'cuerpo'));
  if (e.peso === 'hip') o.push(peso([h[0] - 2, h[1] - 15])); else if (e.peso) o.push(peso(brazo[2], e.peso === 'v' ? 90 : 0));
  return o;
}

function vaiven(ms) {
  const c = (ms / 1000) % 4, t = c < 1.4 ? c / 1.4 : c < 2 ? 1 : c < 3.6 ? 1 - (c - 2) / 1.6 : 0;
  return t * t * (3 - 2 * t);
}
const EN_EL_PISO = ['flexion', 'puente', 'plancha', 'pressuelo', 'lateralplancha', 'perro'];
const encuadre = (id) => (EN_EL_PISO.includes(id) ? '0 32 200 120' : id === 'triceps' || id === 'escalon' || id === 'press' ? '10 -38 180 186' : '20 -12 160 160');
module.exports = { figura, vaiven, encuadre };
