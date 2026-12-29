'use strict';
const { EJERCICIOS } = require('./catalogo');
const { diaLocal } = require('./fechas');
const { ejerciciosDe } = require('./plan');
const { MONTAJES } = require('./equipo');

const CALENTAMIENTO = { id: 'calentamiento', series: 1, descansoSeg: 0 };
const bien = (valor, avisos = []) => ({ ok: true, errores: [], avisos, valor });
const mal = (...errores) => ({ ok: false, errores, avisos: [], valor: null });
const hechas = (i) => i.series.length;
const completo = (i) => hechas(i) >= i.objetivo;
const pendiente = (i) => !completo(i) && !i.saltado;

/** Anotar es opcional: marcar una serie sin números nunca se rechaza. Lo que sí se escribe tiene que ser posible. */
function revisarNumeros({ cantidad = null, kg = null, montaje = null }) {
  if (montaje !== null && !Object.hasOwn(MONTAJES, montaje)) return 'montaje-desconocido';
  if (cantidad !== null && !(Number.isInteger(cantidad) && cantidad > 0 && cantidad <= 999)) return 'cantidad-invalida';
  if (kg !== null && !(Number.isFinite(kg) && kg >= 0 && kg <= 200)) return 'peso-invalido';
  return null;
}

/** El día y la zona se congelan al partir: una sesión que cruza la medianoche es de ayer. */
function iniciar({ tipo, letra = null, series = 2, minutos = null }, { ahora, zona }) {
  if (!['fuerza', 'caminata', 'cerro'].includes(tipo)) return mal('tipo-desconocido');
  if (tipo === 'fuerza' && !['A', 'B'].includes(letra)) return mal('letra-desconocida');
  if (tipo === 'fuerza' && ![1, 2, 3, 4].includes(series)) return mal('series-fuera-de-rango');
  if (tipo !== 'fuerza' && !(minutos > 0)) return mal('minutos-fuera-de-rango');
  const items = tipo !== 'fuerza' ? [] : [
    { id: CALENTAMIENTO.id, objetivo: 1, descansoSeg: 0, series: [], saltado: false },
    ...ejerciciosDe(letra).map((e) => ({ id: e.id, objetivo: series, descansoSeg: e.descansoSeg, series: [], saltado: false })),
  ];
  return bien({ tipo, letra, minutos, dia: diaLocal(ahora, zona), zona, inicio: ahora, fin: null, cuenta: false, descanso: null, items });
}

/** Único camino para cambiar una sesión. Devuelve una sesión nueva; nunca toca la que recibe. */
function aplicar(sesion, accion, { ahora }) {
  if (sesion.fin !== null) return mal('sesion-terminada');
  if (accion.tipo === 'terminar') return terminar(sesion, ahora);
  if (accion.tipo === 'cortar-descanso') return bien({ ...sesion, descanso: null });
  if (accion.tipo === 'sumar-descanso') {
    if (!sesion.descanso) return mal('sin-descanso');
    return bien({ ...sesion, descanso: { ...sesion.descanso, hasta: Math.max(sesion.descanso.hasta, ahora) + 30000 } });
  }
  const item = sesion.items.find((i) => i.id === accion.id);
  if (!item) return mal('ejercicio-fuera-de-la-sesion');
  const con = (nuevo, descanso) => ({ ...sesion, descanso, items: sesion.items.map((i) => (i.id === item.id ? nuevo : i)) });

  switch (accion.tipo) {
    case 'serie': {
      if (completo(item)) return mal('ejercicio-completo');
      const malo = revisarNumeros(accion);
      if (malo) return mal(malo);
      const avisos = sesion.descanso && sesion.descanso.hasta > ahora ? ['descanso-incompleto'] : [];
      const s = con({ ...item, saltado: false, series: [...item.series, { en: ahora, cantidad: accion.cantidad ?? null, kg: accion.kg ?? null, montaje: accion.montaje ?? null }] }, null);
      // Tras la última serie de la sesión no hay nada para lo que descansar.
      if (item.descansoSeg && s.items.some(pendiente)) s.descanso = { id: item.id, desde: ahora, hasta: ahora + item.descansoSeg * 1000 };
      return bien(s, avisos);
    }
    case 'deshacer':
      if (!hechas(item)) return mal('nada-que-deshacer');
      return bien(con({ ...item, series: item.series.slice(0, -1) }, null));
    case 'corregir': {
      const previa = item.series[accion.serie];
      if (!previa) return mal('serie-inexistente');
      const nueva = { ...previa, cantidad: accion.cantidad ?? null, kg: accion.kg ?? null, montaje: accion.montaje ?? null };
      const malo = revisarNumeros(nueva);
      if (malo) return mal(malo);
      return bien(con({ ...item, series: item.series.map((x, k) => (k === accion.serie ? nueva : x)) }, sesion.descanso));
    }
    case 'saltar':
      if (completo(item)) return mal('ejercicio-completo');
      return bien(con({ ...item, saltado: true }, sesion.descanso));
    default:
      return mal('accion-desconocida');
  }
}

function avance(sesion) {
  const e = sesion.items.filter((i) => i.id !== CALENTAMIENTO.id);
  return { hechas: e.reduce((n, i) => n + hechas(i), 0), total: e.reduce((n, i) => n + i.objetivo, 0) };
}

/** Cuenta desde la mitad de las series, o del tiempo previsto en caminata y cerro. Con menos, la próxima vez toca la misma letra. */
function terminar(sesion, ahora) {
  const { hechas: h, total } = avance(sesion);
  const cuenta = sesion.tipo === 'fuerza' ? h * 2 >= total : (ahora - sesion.inicio) * 2 >= sesion.minutos * 60000;
  return bien({ ...sesion, fin: ahora, descanso: null, cuenta });
}

/** Siguiente ejercicio pendiente después de `desdeId`, y si no hay, desde el principio. */
function siguiente(sesion, desdeId = null) {
  const n = sesion.items.findIndex((i) => i.id === desdeId);
  const orden = [...sesion.items.slice(n + 1), ...sesion.items.slice(0, n + 1)];
  return orden.find(pendiente)?.id ?? null;
}

/** Se calcula desde la hora guardada, nunca restando de a 1: así sobrevive a la pantalla bloqueada. */
function descansoRestante(sesion, ahora) {
  return sesion.descanso ? Math.max(0, Math.ceil((sesion.descanso.hasta - ahora) / 1000)) : 0;
}

/** Cronómetro de aguante (planchas). Con porLado, avisa cuándo cambiar. */
function aguante(id, inicio, ahora) {
  const e = EJERCICIOS.find((x) => x.id === id);
  if (!e || e.medida !== 'segundos') return mal('ejercicio-sin-tiempo');
  const seg = Math.max(0, Math.floor((ahora - inicio) / 1000));
  return bien({ segundos: seg, min: e.min, max: e.max, fase: seg < e.min ? 'aguanta' : seg < e.max ? 'en-rango' : 'para', porLado: e.porLado });
}

module.exports = { iniciar, aplicar, avance, siguiente, descansoRestante, aguante, completo, pendiente };
