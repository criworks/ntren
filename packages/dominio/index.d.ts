export type Letra = 'A' | 'B';
export type Tipo = 'fuerza' | 'caminata' | 'cerro';
export interface Resultado<T> { ok: boolean; errores: string[]; avisos: string[]; valor: T | null }
export interface Ejercicio { id: string; nombre: string; sesion: Letra | null; principales: string[]; ayudan: string[]; medida: 'segundos' | 'repeticiones'; min: number; max: number; porLado: boolean; descansoSeg: number; tecnica: string[]; error: string; masFacil: string; masDificil: string; respaldo: { tipo: string; detalle: string; fuente: string | null } }
export interface Serie { en: number; cantidad: number | null; kg: number | null; montaje: Montaje | null }
export interface Item { id: string; objetivo: number; descansoSeg: number; series: Serie[]; saltado: boolean }
export interface Sesion { tipo: Tipo; letra: Letra | null; minutos: number | null; dia: string; zona: string; inicio: number; fin: number | null; cuenta: boolean; descanso: { id: string; desde: number; hasta: number } | null; items: Item[] }
export type Hecha = Pick<Sesion, 'tipo' | 'letra' | 'dia' | 'cuenta'>;
export type Propuesta = { tipo: 'fuerza'; letra: Letra; series: number; motivo: 'plan' | 'atrasada' } | { tipo: 'caminata' | 'cerro'; minutos: number; motivo: 'plan' | 'recuperacion' } | { tipo: 'descanso'; motivo: 'plan' | 'ya-entrenaste' };
export type Accion = { tipo: 'serie'; id: string; cantidad?: number | null; kg?: number | null; montaje?: Montaje | null } | { tipo: 'corregir'; id: string; serie: number; cantidad?: number | null; kg?: number | null; montaje?: Montaje | null } | { tipo: 'deshacer' | 'saltar'; id: string } | { tipo: 'cortar-descanso' | 'sumar-descanso' | 'terminar' };
export const MUSCULOS: Record<string, string>;
export const EJERCICIOS: Ejercicio[];
export const SEMANA: string[];
export const SESIONES_DE_INICIO: number;
export function diaLocal(ms: number, zona: string): string;
export function diasEntre(a: string, b: string): number;
export function diaSemana(dia: string): number;
export function letraQueToca(h: Hecha[], hoy: string): Letra;
export function seriesQueTocan(h: Hecha[], hoy: string): number;
export function proponerDia(h: Hecha[], hoy: string): Propuesta;
export function ejerciciosDe(l: Letra): Ejercicio[];
export function iniciar(p: { tipo: Tipo; letra?: Letra | null; series?: number; minutos?: number | null }, c: { ahora: number; zona: string }): Resultado<Sesion>;
export function aplicar(s: Sesion, a: Accion, c: { ahora: number }): Resultado<Sesion>;
export function avance(s: Sesion): { hechas: number; total: number };
export function siguiente(s: Sesion, desdeId?: string | null): string | null;
export function descansoRestante(s: Sesion, ahora: number): number;
export function aguante(id: string, inicio: number, ahora: number): Resultado<{ segundos: number; min: number; max: number; fase: 'aguanta' | 'en-rango' | 'para'; porLado: boolean }>;
export function completo(i: Item): boolean;
export function pendiente(i: Item): boolean;
export interface Evento { v: number; sesionId: string; n: number; tipo: string; en: number; zona?: string; dia?: string; datos: Record<string, unknown> }
export interface Registro { evento: Evento; sesion: Sesion }
export function empezar(p: { tipo: Tipo; letra?: Letra | null; series?: number; minutos?: number | null }, c: { ahora: number; zona: string; sesionId: string }): Resultado<Registro>;
export function registrar(e: Evento[], a: Accion, c: { ahora: number }): Resultado<Registro>;
export function derivar(e: Evento[]): Sesion | null;
export function historial(e: Evento[]): (Sesion & { sesionId: string })[];
export function llevaPeso(id: string): boolean;
export function sugerirSerie(s: Sesion[], actual: Sesion | null, id: string, n: number): { cantidad: number; kg: number | null; montaje: Montaje | null; origen: 'hoy' | 'anterior' | 'inicio' } | null;
export function listoParaSubir(s: Sesion[], id: string): boolean;
export type Montaje = 'mancuerna' | 'par' | 'barra-z';
export interface Equipo { discos: { kg: number; cantidad: number }[]; barras: Record<string, { cantidad: number; kg: number | null }> }
export interface Carga { discos: number; total: number | null; porLado: number[] }
export const EQUIPO_INICIAL: Equipo;
export const MONTAJES: Record<Montaje, [string, number]>;
export function cargasPosibles(e: Equipo, m: Montaje): Carga[];
export function siguienteCarga(e: Equipo, m: Montaje, discos: number): Carga | null;
export function moverCarga(e: Equipo, m: Montaje, discos: number, sentido: 1 | -1): number;
export function pesoTotal(e: Equipo, m: Montaje, discos: number): number | null;
export interface Ajustes { sonido: boolean; vibracion: boolean; pantallaEncendida: boolean }
export interface Aviso { en: number; motivo: 'descanso' | 'aguante' | 'tiempo'; id: string | null; canal: string }
export const AJUSTES_INICIALES: Ajustes;
export function leerAjustes(x: unknown): Ajustes;
export const CANALES: { id: string; sonido: boolean; vibracion: boolean }[];
export function avisoDe(x: { sesion: Sesion | null; aguante?: { id: string; inicio: number } | null; ahora: number; ajustes: Ajustes }): Aviso | null;
