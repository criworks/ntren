'use strict';
// Se guardan hechos; el estado de la sesión se deriva repitiéndolos.
// Cada hecho lleva congelado lo que se decidió (objetivos, descansos, zona, día): si mañana cambia el plan
// o el catálogo, el historial sigue contando lo que de verdad pasó.
const { iniciar, aplicar } = require('./sesion');

const V = 1;
const DE_ACCION = {
  serie: 'serie-hecha', deshacer: 'serie-deshecha', saltar: 'ejercicio-saltado', corregir: 'serie-corregida',
  'cortar-descanso': 'descanso-cortado', 'sumar-descanso': 'descanso-extendido', terminar: 'sesion-terminada',
};
const A_ACCION = Object.fromEntries(Object.entries(DE_ACCION).map(([a, e]) => [e, a]));
const mal = (...errores) => ({ ok: false, errores, avisos: [], valor: null });

/** Primer hecho de una sesión. Guarda la receta completa del día, no la letra para volver a buscarla. */
function empezar(propuesta, { ahora, zona, sesionId }) {
  if (!sesionId) return mal('falta-id-de-sesion');
  const r = iniciar(propuesta, { ahora, zona });
  if (!r.ok) return r;
  const { tipo, letra, minutos, dia, items } = r.valor;
  const evento = { v: V, sesionId, n: 0, tipo: 'sesion-iniciada', en: ahora, zona, dia,
    datos: { tipo, letra, minutos, receta: items.map(({ id, objetivo, descansoSeg }) => ({ id, objetivo, descansoSeg })) } };
  return { ok: true, errores: [], avisos: [], valor: { evento, sesion: r.valor } };
}

/** Único camino de escritura de una sesión en curso: valida contra los hechos y devuelve el hecho nuevo. */
function registrar(eventos, accion, { ahora }) {
  const s = derivar(eventos);
  if (!s) return mal('sesion-no-iniciada');
  const r = aplicar(s, accion, { ahora });
  if (!r.ok) return r;
  const { tipo, ...datos } = accion;
  const evento = { v: V, sesionId: eventos[0].sesionId, n: eventos.length, tipo: DE_ACCION[tipo], en: ahora, datos };
  return { ok: true, errores: [], avisos: r.avisos, valor: { evento, sesion: r.valor } };
}

/** Repite los hechos de una sesión. Un hecho ilegible es un error visible, nunca un hueco callado. */
function derivar(eventos) {
  if (!eventos.length) return null;
  const orden = [...eventos].sort((a, b) => a.n - b.n);
  const [p, ...resto] = orden;
  orden.forEach((e, i) => {
    if (e.v !== V) throw new Error(`hecho de versión desconocida: ${e.v}`);
    if (e.n !== i || e.sesionId !== p.sesionId) throw new Error(`hecho ${i} ausente o de otra sesión`);
  });
  if (p.tipo !== 'sesion-iniciada') throw new Error('la sesión no parte con su inicio');
  let s = { tipo: p.datos.tipo, letra: p.datos.letra, minutos: p.datos.minutos, dia: p.dia, zona: p.zona, inicio: p.en,
    fin: null, cuenta: false, descanso: null, items: p.datos.receta.map((i) => ({ ...i, series: [], saltado: false })) };
  for (const e of resto) {
    const r = aplicar(s, { tipo: A_ACCION[e.tipo], ...e.datos }, { ahora: e.en });
    if (!r.ok) throw new Error(`hecho ${e.n} (${e.tipo}) no se puede repetir: ${r.errores.join(', ')}`);
    s = r.valor;
  }
  return s;
}

/** Todas las sesiones, de la más antigua a la más nueva. */
function historial(eventos) {
  const por = new Map();
  for (const e of eventos) por.set(e.sesionId, [...(por.get(e.sesionId) ?? []), e]);
  return [...por.values()].map((x) => ({ sesionId: x[0].sesionId, ...derivar(x) })).sort((a, b) => a.inicio - b.inicio);
}

module.exports = { empezar, registrar, derivar, historial };
