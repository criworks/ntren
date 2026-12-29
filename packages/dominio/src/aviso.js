'use strict';
const { EJERCICIOS } = require('./catalogo');

const AJUSTES_INICIALES = { sonido: true, vibracion: true, pantallaEncendida: true };

/** Lo guardado puede ser de una versión anterior: lo que falte o no sea un sí/no toma el valor inicial. */
const leerAjustes = (x) => Object.fromEntries(Object.entries(AJUSTES_INICIALES).map(([k, v]) => [k, typeof x?.[k] === 'boolean' ? x[k] : v]));

// Android fija sonido y vibración al crear el canal, y después no deja cambiarlos. Por eso hay uno por combinación.
const CANALES = [true, false].flatMap((sonido) => [true, false].map((vibracion) => ({ id: `fin-${sonido ? 's' : 'x'}${vibracion ? 'v' : 'x'}`, sonido, vibracion })));
const canalDe = (a) => CANALES.find((c) => c.sonido === a.sonido && c.vibracion === a.vibracion).id;

/** Qué aviso debería estar programado ahora. Uno a la vez, o ninguno. Sin mirar qué había antes. */
function avisoDe({ sesion, aguante = null, ahora, ajustes }) {
  if (!sesion || sesion.fin !== null) return null;
  const canal = canalDe(ajustes);
  const si = (en, motivo, id = null) => (en > ahora ? { en, motivo, id, canal } : null);
  if (sesion.tipo !== 'fuerza') return si(sesion.inicio + sesion.minutos * 60000, 'tiempo');
  if (aguante) {
    const e = EJERCICIOS.find((x) => x.id === aguante.id);
    return e ? si(aguante.inicio + e.max * 1000, 'aguante', e.id) : null;
  }
  return sesion.descanso ? si(sesion.descanso.hasta, 'descanso', sesion.descanso.id) : null;
}
module.exports = { AJUSTES_INICIALES, leerAjustes, CANALES, avisoDe };
