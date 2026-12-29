export type Tono = 'cuerpo' | 'lejos' | 'borde' | 'piso' | 'apoyo' | 'acento';
export type Forma =
  | { tipo: 'linea'; puntos: [number, number][]; ancho: number; tono: Tono }
  | { tipo: 'circulo'; x: number; y: number; r: number; tono: Tono }
  | { tipo: 'rect'; x: number; y: number; ancho: number; alto: number; tono: Tono }
  | { tipo: 'torso'; tono: Tono }
  | { tipo: 'peso'; x: number; y: number; giro: number };
export const POSES: Record<string, unknown>;
export const MAPA: { frente: Record<string, string>; espalda: Record<string, string> };
/** t va de 0 (inicio del movimiento) a 1 (final). */
export function figura(id: string, t: number): Forma[];
/** Posición del movimiento para un instante: baja, pausa, sube. */
export function vaiven(ms: number): number;
export function encuadre(id: string): string;
