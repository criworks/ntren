'use strict';
// El equipo entra como dato, no vive en el código: comprar discos es cambiar una lista.
// pesoBarra en null significa "no se sabe", y se informa como tal; nunca se asume 0.
const EQUIPO_INICIAL = {
  discos: [{ kg: 2.5, cantidad: 4 }, { kg: 1.5, cantidad: 4 }],
  barras: { mancuerna: { cantidad: 2, kg: 2 }, 'barra-z': { cantidad: 1, kg: 6 } },
};
// Cuántas barras iguales se cargan a la vez.
const MONTAJES = { mancuerna: ['mancuerna', 1], par: ['mancuerna', 2], 'barra-z': ['barra-z', 1] };

/** Cargas que se pueden armar, iguales a cada lado, de menor a mayor. `discos` es el peso en discos de UNA barra. */
function cargasPosibles(equipo, montaje) {
  const [barra, n] = MONTAJES[montaje] ?? [];
  const b = equipo.barras[barra];
  if (!b || b.cantidad < n) return [];
  let lados = [[]];
  for (const d of [...equipo.discos].sort((x, y) => y.kg - x.kg)) {
    const tope = Math.floor(d.cantidad / (2 * n));
    lados = lados.flatMap((l) => Array.from({ length: tope + 1 }, (_, k) => [...l, ...Array(k).fill(d.kg)]));
  }
  const por = new Map();
  for (const porLado of lados) {
    const discos = Math.round(porLado.reduce((a, x) => a + x, 0) * 200) / 100;
    // Con el mismo peso, gana el armado con menos discos.
    if (!por.has(discos) || por.get(discos).porLado.length > porLado.length) por.set(discos, { discos, total: b.kg === null ? null : Math.round((discos + b.kg) * 100) / 100, porLado });
  }
  return [...por.values()].sort((a, c) => a.discos - c.discos);
}

/** El siguiente peso que de verdad se puede armar, o null si ya se usa todo. */
const siguienteCarga = (equipo, montaje, discos) => cargasPosibles(equipo, montaje).find((c) => c.discos > discos) ?? null;

/** El peso armable vecino, hacia arriba (1) o abajo (-1). En los extremos se queda donde está. */
function moverCarga(equipo, montaje, discos, sentido) {
  const c = cargasPosibles(equipo, montaje).map((x) => x.discos);
  return (sentido > 0 ? c.find((x) => x > discos) : c.filter((x) => x < discos).at(-1)) ?? discos;
}

/** Peso que se levanta con una barra ya armada. null si esa barra no se ha pesado. */
function pesoTotal(equipo, montaje, discos) {
  const kg = equipo.barras[MONTAJES[montaje][0]]?.kg ?? null;
  return kg === null ? null : Math.round((kg + discos) * 100) / 100;
}

module.exports = { moverCarga, pesoTotal, EQUIPO_INICIAL, MONTAJES, cargasPosibles, siguienteCarga };
