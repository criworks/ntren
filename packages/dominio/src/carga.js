'use strict';
const { EJERCICIOS } = require('./catalogo');

// Punto de partida la primera vez, en kilos de discos. Pensado para casi no cambiar discos dentro de una sesión.
// Solo están los ejercicios donde tiene sentido anotar peso.
const INICIO = {
  goblet: ['mancuerna', 10], remo1: ['mancuerna', 10], puente: ['mancuerna', 10], lateral: ['mancuerna', 0], curl: ['barra-z', 3], triceps: ['barra-z', 0],
  rumano: ['par', 5], pressuelo: ['par', 5], remo2: ['par', 5], escalon: ['par', 5], press: ['par', 5], talones: ['par', 5],
};
const llevaPeso = (id) => Object.hasOwn(INICIO, id);

/** Veces que se hizo el ejercicio, de la más nueva a la más antigua, solo con series anotadas. */
function veces(sesiones, id) {
  return [...sesiones].sort((a, b) => b.inicio - a.inicio)
    .map((s) => { const i = s.items.find((x) => x.id === id); return i && { objetivo: i.objetivo, series: i.series.filter((x) => x.cantidad != null) }; })
    .filter((x) => x && x.series.length);
}

/** Lo que aparece ya escrito al marcar la serie n (desde 0): lo de hoy manda sobre lo de la vez pasada. */
function sugerirSerie(sesiones, actual, id, n) {
  const e = EJERCICIOS.find((x) => x.id === id);
  if (!e) return null;
  const hoy = (actual?.items.find((i) => i.id === id)?.series ?? []).filter((s) => s.cantidad != null);
  const antes = veces(sesiones, id)[0]?.series ?? [];
  const base = hoy.at(-1) ?? antes[Math.min(n, antes.length - 1)];
  const [montaje, kg] = INICIO[id] ?? [null, null];
  // El peso y el montaje viajan juntos: mezclar los kilos de una vez con la barra de otra daría una carga inventada.
  const carga = base?.montaje != null && base.kg != null ? { kg: base.kg, montaje: base.montaje } : { kg, montaje };
  return { cantidad: base?.cantidad ?? e.min, ...carga, origen: hoy.length ? 'hoy' : base ? 'anterior' : 'inicio' };
}

/** Listo para subir: todas las series al máximo del rango, con el mismo peso y montaje, dos veces seguidas. */
function listoParaSubir(sesiones, id) {
  const e = EJERCICIOS.find((x) => x.id === id);
  const u = e ? veces(sesiones, id).slice(0, 2) : [];
  if (u.length < 2) return false;
  const { kg, montaje } = u[0].series[0];
  return u.every((v) => v.series.length >= v.objetivo && v.series.every((s) => s.cantidad >= e.max && s.kg === kg && s.montaje === montaje));
}

module.exports = { llevaPeso, sugerirSerie, listoParaSubir };
