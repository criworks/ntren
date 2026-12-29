import { useEffect, useState } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { SEMANTICOS, type Color } from '@ntren/tokens';

const modo = (i: 0 | 1) => Object.fromEntries(Object.entries(SEMANTICOS).map(([k, v]) => [k, v[i]])) as Record<Color, string>;
const TEMAS = [modo(0), modo(1)] as const;
export const useTema = () => TEMAS[useColorScheme() === 'dark' ? 1 : 0];

/** Hora que avanza mientras `activo`. Solo sirve para mostrar: el cálculo sale de las horas guardadas. */
export function useAhora(activo: boolean) {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    if (!activo) return;
    const ya = () => setAhora(Date.now()); ya();
    const i = setInterval(ya, 250), s = AppState.addEventListener('change', ya);
    return () => { clearInterval(i); s.remove(); };
  }, [activo]);
  return ahora;
}
export const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const kilos = (n: number) => String(n).replace('.', ',');
