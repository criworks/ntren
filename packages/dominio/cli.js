#!/usr/bin/env node
'use strict';
// Ejercita el dominio sin interfaz. El reloj vive acá, no en el core.
const rl = require('node:readline'); const d = require('.');
const zona = Intl.DateTimeFormat().resolvedOptions().timeZone; let corr = 0, eventos = [], s = null, sid = 0;
const pasadas = () => d.historial(eventos).filter((x) => x.fin !== null), actuales = () => eventos.filter((e) => e.sesionId === String(sid));
const ahora = () => Date.now() + corr, hoy = () => d.diaLocal(ahora(), zona), nom = (id) => d.EJERCICIOS.find((e) => e.id === id)?.nombre ?? 'Calentamiento';
const dias = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const ver = () => { if (!s) { const p = d.proponerDia(pasadas(), hoy()); return console.log(`${dias[d.diaSemana(hoy())]} ${hoy()}: ${p.tipo} ${p.letra ?? ''} ${p.series ? p.series + ' series' : p.minutos ? p.minutos + ' min' : ''} (${p.motivo})`); }
  s.items.forEach((i) => console.log(`${i.saltado ? '-' : d.completo(i) ? '✓' : ' '} ${i.id.padEnd(15)} ${i.series.length}/${i.objetivo}  ${nom(i.id)} ${i.series.map((q) => q.cantidad ? q.cantidad + (q.kg ? '×' + q.kg + 'kg' : '') : '').join(' ')}`)); const v = d.avance(s); console.log(`${v.hechas}/${v.total} series, descanso ${d.descansoRestante(s, ahora())} s, sigue: ${d.siguiente(s) ?? 'nada'}`); };
const ayuda = 'ver | empezar [A|B|caminata|cerro] | serie [id] [cantidad] [kg] | subir <id> | deshacer <id> | saltar <id> | terminar | pasan <segundos> | dormir [días] | salir';
const usar = (r) => { if (!r.ok) return console.log('✗', r.errores.join(', ')); if (r.avisos.length) console.log('!', r.avisos.join(', ')); eventos.push(r.valor.evento); s = r.valor.sesion; };
const run = (l) => { const [c, x, y, z] = l.trim().split(/\s+/);
  if (c === 'empezar') { const p = d.proponerDia(pasadas(), hoy()), L = x?.toUpperCase(); if (!x && p.tipo === 'descanso') return console.log('Hoy toca descanso. Puedes elegir otra: empezar A'); sid++; usar(d.empezar(!x ? p : ['A', 'B'].includes(L) ? { tipo: 'fuerza', letra: L, series: d.seriesQueTocan(pasadas(), hoy()) } : { tipo: x, minutos: 30 }, { ahora: ahora(), zona, sesionId: String(sid) })); }
  else if (['serie', 'deshacer', 'saltar', 'terminar'].includes(c)) { if (!s) return console.log('✗ no hay sesión'); const id = x ?? d.siguiente(s), i = s.items.find((q) => q.id === id), g = c === 'serie' && d.sugerirSerie(pasadas(), s, id, i?.series.length ?? 0);
    usar(d.registrar(actuales(), c === 'terminar' ? { tipo: c } : c === 'serie' ? { tipo: c, id, cantidad: y ? +y : g?.cantidad, kg: z ? +z : g?.kg } : { tipo: c, id }, { ahora: ahora() })); if (s.fin !== null) { console.log(s.cuenta ? 'Sesión terminada, cuenta.' : 'Sesión terminada, no cuenta: menos de la mitad.'); s = null; } }
  else if (c === 'subir') return console.log(d.listoParaSubir(pasadas(), x) ? 'Listo para más peso' : 'Todavía no');
  else if (c === 'pasan') corr += (+x || 0) * 1000; else if (c === 'dormir') corr += (+x || 1) * 864e5; else if (c === 'salir') process.exit(); else if (c !== 'ver') return console.log(ayuda); ver(); };
console.log(ayuda); ver(); const i = rl.createInterface({ input: process.stdin, prompt: '> ' }); i.prompt(); i.on('line', (l) => { run(l); i.prompt(); });
