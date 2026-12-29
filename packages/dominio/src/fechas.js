'use strict';
// La zona siempre llega como argumento: el core no lee el reloj ni el ambiente.
function diaLocal(ms, zona) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
// Los días se restan en UTC para que un cambio de hora no convierta "ayer" en "hoy".
const numero = (dia) => Date.parse(`${dia}T00:00:00Z`) / 86400000;
const diasEntre = (a, b) => numero(b) - numero(a);
/** 0 = lunes … 6 = domingo */
const diaSemana = (dia) => (new Date(`${dia}T00:00:00Z`).getUTCDay() + 6) % 7;
module.exports = { diaLocal, diasEntre, diaSemana };
