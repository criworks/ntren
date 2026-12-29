'use strict';
const { EJERCICIOS } = require('./catalogo');

// Ejercicios donde tiene sentido anotar peso. En el resto la serie guarda solo repeticiones o segundos.
const CON_PESO = ['goblet', 'remo1', 'puente', 'lateral', 'curl', 'triceps', 'rumano', 'pressuelo', 'remo2', 'escalon', 'press', 'talones'];
const llevaPeso = (id) => CON_PESO.includes(id);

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
  return { cantidad: base?.cantidad ?? e.min, kg: llevaPeso(id) ? base?.kg ?? null : null, montaje: llevaPeso(id) ? base?.montaje ?? null : null, origen: hoy.length ? 'hoy' : base ? 'anterior' : 'inicio' };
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
