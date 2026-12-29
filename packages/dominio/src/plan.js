'use strict';
const { EJERCICIOS } = require('./catalogo');
const { diasEntre, diaSemana } = require('./fechas');

const SEMANA = ['fuerza', 'caminata', 'fuerza', 'caminata', 'fuerza', 'cerro', 'descanso'];
const MINUTOS = { caminata: 30, cerro: 60 };
const SESIONES_DE_INICIO = 6; // dos semanas a tres sesiones

// Historial: [{ tipo, letra, dia, cuenta }]. `cuenta` lo decide terminar(), en sesion.js.
const fuerzas = (historial, hoy) => historial
  .filter((s) => s.tipo === 'fuerza' && s.cuenta && s.dia <= hoy)
  .sort((a, b) => (a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : 0));

/** Alterna según lo entrenado, no según el calendario: saltarse un día no cambia el orden. */
function letraQueToca(historial, hoy) {
  const u = fuerzas(historial, hoy).at(-1);
  return u && u.letra === 'A' ? 'B' : 'A';
}

/** Cuenta sesiones hechas, no semanas: quien para un mes no salta solo a 3 series. */
const seriesQueTocan = (historial, hoy) => (fuerzas(historial, hoy).length < SESIONES_DE_INICIO ? 2 : 3);

function proponerDia(historial, hoy) {
  const delDia = historial.filter((s) => s.dia === hoy && s.cuenta);
  if (delDia.length) return { tipo: 'descanso', motivo: 'ya-entrenaste' };

  const ds = diaSemana(hoy);
  const hechas = fuerzas(historial, hoy);
  const ultima = hechas.at(-1);
  const pegada = Boolean(ultima) && diasEntre(ultima.dia, hoy) < 2;
  const fuerza = (motivo) => ({ tipo: 'fuerza', letra: letraQueToca(historial, hoy), series: seriesQueTocan(historial, hoy), motivo });
  const planificado = SEMANA[ds];

  if (planificado === 'fuerza') {
    return pegada ? { tipo: 'caminata', minutos: MINUTOS.caminata, motivo: 'recuperacion' } : fuerza('plan');
  }
  // Solo las caminatas se cambian por una fuerza atrasada. Cerro y descanso se respetan.
  if (planificado === 'caminata' && !pegada) {
    const tocaban = SEMANA.slice(0, ds).filter((t) => t === 'fuerza').length;
    const deLaSemana = hechas.filter((s) => diasEntre(s.dia, hoy) <= ds).length;
    // Sin historial previo no hay nada atrasado: la persona recién empieza.
    if (deLaSemana < tocaban && ultima) return fuerza('atrasada');
  }
  if (planificado === 'descanso') return { tipo: 'descanso', motivo: 'plan' };
  return { tipo: planificado, minutos: MINUTOS[planificado], motivo: 'plan' };
}

const ejerciciosDe = (letra) => EJERCICIOS.filter((e) => e.sesion === letra);
module.exports = { SEMANA, SESIONES_DE_INICIO, letraQueToca, seriesQueTocan, proponerDia, ejerciciosDe };
