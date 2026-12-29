import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { avisoDe, diaLocal, empezar, historial, leerAjustes, registrar, type Accion, type Ajustes, type Evento, type Sesion, type Tipo, type Letra } from '@ntren/dominio';
import * as almacen from '../datos/almacen';
import * as avisos from '../avisos/avisos';

export interface Aguante { id: string; inicio: number; lado: 1 | 2; previo: number | null }
type Pasada = Sesion & { sesionId: string };
interface Contexto {
  pasadas: Pasada[]; actual: Pasada | null; hoy: string; ajustes: Ajustes; aguante: Aguante | null; error: string | null;
  empezarSesion(p: { tipo: Tipo; letra?: Letra; series?: number; minutos?: number }): boolean;
  hacer(a: Accion): Sesion | null;
  ponerAguante(a: Aguante | null): void;
  ponerAjustes(a: Ajustes): void;
}
const Ctx = createContext<Contexto | null>(null);
export const useSesion = () => { const c = use(Ctx); if (!c) throw new Error('useSesion fuera de SesionProvider'); return c; };
const zona = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const ERRORES: Record<string, string> = { 'cantidad-invalida': 'Revisa las repeticiones.', 'peso-invalido': 'Revisa el peso.' };

export function SesionProvider({ children }: { children: ReactNode }) {
  const [eventos, setEventos] = useState<Evento[]>(almacen.leerEventos);
  const [ajustes, setAjustes] = useState(() => leerAjustes(almacen.leerValor('ajustes')));
  const [aguante, setAguante] = useState(() => almacen.leerValor('aguante') as Aguante | null);
  const [error, setError] = useState<string | null>(null);
  const [hoy, setHoy] = useState(() => diaLocal(Date.now(), zona()));
  // La referencia va al día en el mismo toque; el estado de React llega un poco después.
  const vivos = useRef(eventos);

  const todas = useMemo(() => historial(eventos), [eventos]);
  const pasadas = useMemo(() => todas.filter((s) => s.fin !== null), [todas]);
  const actual = todas.findLast((s) => s.fin === null) ?? null;

  const agregar = useCallback((e: Evento) => {
    // Primero se guarda. Si falla, la pantalla no muestra como hecho algo que se perdería.
    try { almacen.guardarEvento(e); } catch { setError('No se pudo guardar. Inténtalo otra vez.'); return false; }
    vivos.current = [...vivos.current, e]; setEventos(vivos.current); setError(null); return true;
  }, []);
  const ponerAguante = useCallback((a: Aguante | null) => { almacen.guardarValor('aguante', a); setAguante(a); }, []);

  const empezarSesion = useCallback<Contexto['empezarSesion']>((p) => {
    const ahora = Date.now(), r = empezar(p, { ahora, zona: zona(), sesionId: `${ahora}-${Math.random().toString(36).slice(2, 8)}` });
    if (!r.valor) { setError('No se pudo empezar la sesión.'); return false; }
    ponerAguante(null); void avisos.pedirPermiso().catch(() => {});
    return agregar(r.valor.evento);
  }, [agregar, ponerAguante]);

  const hacer = useCallback((a: Accion) => {
    const s = historial(vivos.current).findLast((x) => x.fin === null);
    if (!s) return null;
    const r = registrar(vivos.current.filter((e) => e.sesionId === s.sesionId), a, { ahora: Date.now() });
    if (!r.valor) { setError(ERRORES[r.errores[0] ?? ''] ?? null); return null; }
    if (!agregar(r.valor.evento)) return null;
    // Un aguante olvidado en otra pantalla taparía el aviso de descanso de este ejercicio.
    if (a.tipo === 'serie' || a.tipo === 'saltar' || a.tipo === 'terminar') ponerAguante(null);
    return r.valor.sesion;
  }, [agregar, ponerAguante]);

  const ponerAjustes = useCallback((a: Ajustes) => { almacen.guardarValor('ajustes', a); setAjustes(a); }, []);

  // El aviso programado siempre sale del estado guardado: también se repone al volver a abrir la app.
  useEffect(() => { avisos.programar(avisoDe({ sesion: actual, aguante, ahora: Date.now(), ajustes })).catch(() => setError('El aviso de descanso no se pudo programar.')); }, [actual, aguante, ajustes]);
  useEffect(() => { const s = AppState.addEventListener('change', (e) => { if (e === 'active') { setHoy(diaLocal(Date.now(), zona())); void avisos.limpiarVisibles(); } }); return () => s.remove(); }, []);

  const v = useMemo(() => ({ pasadas, actual, hoy, ajustes, aguante, error, empezarSesion, hacer, ponerAguante, ponerAjustes }), [pasadas, actual, hoy, ajustes, aguante, error, empezarSesion, hacer, ponerAguante, ponerAjustes]);
  return <Ctx value={v}>{children}</Ctx>;
}
