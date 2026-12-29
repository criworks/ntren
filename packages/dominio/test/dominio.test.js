'use strict';
// Zona de la máquina distinta a la del usuario: si el core ignorara `zona`, los tests lo verían.
process.env.TZ = 'Asia/Tokyo';
const test = require('node:test'); const a = require('node:assert/strict'); const d = require('..');
const Z = 'America/Santiago', T = Date.parse('2026-12-28T12:00:00Z'), c = (s = 0) => ({ ahora: T + s * 1000, zona: Z });
const f = (dia, letra, cuenta = true) => ({ tipo: 'fuerza', letra, dia, cuenta });
const nueva = (o = {}) => d.iniciar({ tipo: 'fuerza', letra: 'A', series: 2, ...o }, c()).valor;
const hacer = (s, id, t = 0) => { const r = d.aplicar(s, { tipo: 'serie', id }, c(t)); a.ok(r.ok, r.errores.join()); return r.valor; };
// 2026-12-28 es lunes

test('catálogo: 8 ejercicios en A, 7 en B, músculos conocidos e ids únicos', () => {
  a.equal(d.ejerciciosDe('A').length, 8); a.equal(d.ejerciciosDe('B').length, 7);
  a.equal(new Set(d.EJERCICIOS.map((e) => e.id)).size, 16);
  for (const e of d.EJERCICIOS) { a.ok(e.min < e.max); for (const m of [...e.principales, ...e.ayudan]) a.ok(d.MUSCULOS[m], m); }
});
test('semana completa: A, caminata, B, caminata, A, cerro, descanso; la siguiente parte con B', () => {
  const h = [], v = [];
  for (let i = 0; i < 8; i++) { const hoy = d.diaLocal(T + i * 864e5, Z), p = d.proponerDia(h, hoy); v.push(p.letra ?? p.tipo); if (p.tipo !== 'descanso') h.push({ tipo: p.tipo, letra: p.letra ?? null, dia: hoy, cuenta: true }); }
  a.deepEqual(v, ['A', 'caminata', 'B', 'caminata', 'A', 'cerro', 'descanso', 'B']);
});
test('saltarse el lunes: el martes se propone la fuerza y el miércoles se recupera', () => {
  const h = [f('2026-12-25', 'A')]; const p = d.proponerDia(h, '2026-12-29');
  a.equal(p.tipo, 'fuerza'); a.equal(p.letra, 'B'); a.equal(p.motivo, 'atrasada');
  h.push(f('2026-12-29', 'B')); a.equal(d.proponerDia(h, '2026-12-30').motivo, 'recuperacion');
});
test('cerro y descanso se respetan aunque haya fuerza atrasada', () => {
  const h = [f('2026-12-20', 'A')]; a.equal(d.proponerDia(h, '2027-01-02').tipo, 'cerro'); a.equal(d.proponerDia(h, '2027-01-03').tipo, 'descanso');
});
test('quien instala un martes parte caminando, no con deuda', () => a.equal(d.proponerDia([], '2026-12-29').tipo, 'caminata'));
test('ya entrenaste hoy: no propone más', () => a.equal(d.proponerDia([f('2026-12-28', 'A')], '2026-12-28').motivo, 'ya-entrenaste'));
test('una sesión que no cuenta no alterna la letra', () => a.equal(d.letraQueToca([f('2026-12-28', 'A', false)], '2026-12-30'), 'A'));
test('3 series recién después de 6 sesiones hechas', () => {
  const h = ['01', '03', '05', '08', '10'].map((x) => f(`2026-12-${x}`, 'A')); a.equal(d.seriesQueTocan(h, '2026-12-12'), 2);
  h.push(f('2026-12-12', 'B')); a.equal(d.seriesQueTocan(h, '2026-12-14'), 3);
});
test('el descanso sobrevive a que nadie lo mire 5 minutos', () => {
  const s = hacer(nueva(), 'goblet'); a.equal(d.descansoRestante(s, T + 30000), 60); a.equal(d.descansoRestante(JSON.parse(JSON.stringify(s)), T + 300000), 0);
});
test('cada ejercicio usa su propio descanso', () => a.equal(d.descansoRestante(hacer(nueva(), 'curl'), T), 60));
test('la última serie completa el ejercicio y no acepta otra', () => {
  const s = hacer(hacer(nueva(), 'goblet'), 'goblet', 100); a.ok(d.completo(s.items.find((i) => i.id === 'goblet')));
  a.deepEqual(d.aplicar(s, { tipo: 'serie', id: 'goblet' }, c(200)).errores, ['ejercicio-completo']);
});
test('marcar antes de que acabe el descanso se acepta con aviso', () => {
  const r = d.aplicar(hacer(nueva(), 'goblet'), { tipo: 'serie', id: 'goblet' }, c(10)); a.ok(r.ok); a.deepEqual(r.avisos, ['descanso-incompleto']);
});
test('sin descanso tras la última serie de la sesión', () => {
  let s = nueva(); for (const i of s.items) for (let k = 0; k < i.objetivo; k++) s = hacer(s, i.id);
  a.equal(s.descanso, null); a.equal(d.siguiente(s), null); a.deepEqual(d.avance(s), { hechas: 16, total: 16 });
});
test('deshacer quita la serie y el descanso', () => {
  const s = d.aplicar(hacer(nueva(), 'goblet'), { tipo: 'deshacer', id: 'goblet' }, c(5)).valor; a.equal(d.avance(s).hechas, 0); a.equal(s.descanso, null);
});
test('saltar pasa al siguiente, y se puede volver al saltado', () => {
  let s = hacer(nueva(), 'calentamiento'); s = d.aplicar(s, { tipo: 'saltar', id: 'goblet' }, c()).valor; a.equal(d.siguiente(s), 'flexion');
  a.equal(hacer(s, 'goblet').items[1].saltado, false);
});
test('cuenta desde la mitad de las series; el calentamiento no suma', () => {
  let s = hacer(nueva(), 'calentamiento'); for (const id of ['goblet', 'flexion', 'remo1']) s = hacer(hacer(s, id), id); s = hacer(s, 'puente');
  a.equal(d.aplicar(s, { tipo: 'terminar' }, c()).valor.cuenta, false); s = hacer(s, 'puente'); a.equal(d.aplicar(s, { tipo: 'terminar' }, c()).valor.cuenta, true);
});
test('una caminata cuenta desde la mitad del tiempo', () => {
  const s = d.iniciar({ tipo: 'caminata', minutos: 30 }, c()).valor, fin = (m) => d.aplicar(s, { tipo: 'terminar' }, c(m * 60)).valor.cuenta;
  a.equal(fin(14), false); a.equal(fin(15), true);
});
test('una sesión terminada no se modifica', () => {
  const s = d.aplicar(nueva(), { tipo: 'terminar' }, c()).valor; a.deepEqual(d.aplicar(s, { tipo: 'serie', id: 'goblet' }, c()).errores, ['sesion-terminada']);
});
test('aplicar no muta la sesión recibida', () => { const s = nueva(), antes = JSON.stringify(s); hacer(s, 'goblet'); a.equal(JSON.stringify(s), antes); });
test('una sesión de las 23:50 en Santiago es de ese día, aunque en UTC sea mañana', () => {
  a.equal(d.iniciar({ tipo: 'cerro', minutos: 60 }, { ahora: Date.parse('2026-12-29T02:50:00Z'), zona: Z }).valor.dia, '2026-12-28');
});
test('plancha: aguanta, en rango, para', () => {
  a.deepEqual([10, 25, 45].map((s) => d.aguante('plancha', T, T + s * 1000).valor.fase), ['aguanta', 'en-rango', 'para']); a.equal(d.aguante('curl', T, T).ok, false);
});
test('el core no lee el reloj ni el ambiente', () => {
  const fs = require('fs'), p = require('path'), dir = p.join(__dirname, '../src');
  for (const x of fs.readdirSync(dir)) a.doesNotMatch(fs.readFileSync(p.join(dir, x), 'utf8'), /process\.env|Date\.now|new Date\(\)|Math\.random/, x);
});
