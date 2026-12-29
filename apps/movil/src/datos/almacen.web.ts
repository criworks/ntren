// Solo para mirar las pantallas en un navegador. El teléfono usa almacen.ts, con SQLite.
import type { Evento } from '@ntren/dominio';
const leer = (k: string) => JSON.parse(localStorage.getItem(k) ?? 'null');
export const leerEventos = (): Evento[] => leer('eventos') ?? [];
export const guardarEvento = (e: Evento) => localStorage.setItem('eventos', JSON.stringify([...leerEventos(), e]));
export const leerValor = (clave: string): unknown => leer(`v:${clave}`);
export const guardarValor = (clave: string, v: unknown) => localStorage.setItem(`v:${clave}`, JSON.stringify(v));
