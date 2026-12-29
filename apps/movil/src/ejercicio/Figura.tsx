import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import Svg, { Circle, G, Path, Polyline, Rect } from 'react-native-svg';
import { MAPA, encuadre, figura, vaiven, type Tono } from '@ntren/figuras';
import type { Color } from '@ntren/tokens';
import { useTema } from '../ui/tema';

const COLOR: Record<Tono, Color> = { cuerpo: 'foreground', lejos: 'muted', borde: 'card', piso: 'border', apoyo: 'musculo-ayuda', acento: 'primary' };

export function Figura({ id, alto }: { id: string; alto: number }) {
  const k = useTema(), [t, setT] = useState(0.5);
  useEffect(() => {
    let vivo = true, cuadro = 0, ultimo = 0; const inicio = Date.now();
    const paso = () => { if (!vivo) return; const a = Date.now(); if (a - ultimo > 33) { ultimo = a; setT(vaiven(a - inicio)); } cuadro = requestAnimationFrame(paso); };
    void AccessibilityInfo.isReduceMotionEnabled().then((quieto) => { if (!quieto) paso(); });
    return () => { vivo = false; cancelAnimationFrame(cuadro); };
  }, [id]);
  return (
    <Svg width="100%" height={alto} viewBox={encuadre(id)} accessibilityLabel="Animación del movimiento">
      {figura(id, t).map((f, i) => {
        if (f.tipo === 'linea') return <Polyline key={i} points={f.puntos.map((p) => p.join(',')).join(' ')} stroke={k[COLOR[f.tono]]} strokeWidth={f.ancho} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
        if (f.tipo === 'circulo') return <Circle key={i} cx={f.x} cy={f.y} r={f.r} fill={k[COLOR[f.tono]]} />;
        if (f.tipo === 'rect') return <Rect key={i} x={f.x} y={f.y} width={f.ancho} height={f.alto} rx={2} fill={k[COLOR[f.tono]]} />;
        if (f.tipo === 'torso') return <Path key={i} d="M86 28H114L108 70H92Z" fill={k.foreground} stroke={k.foreground} strokeWidth={10} strokeLinejoin="round" />;
        return <G key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.giro})`}><Path d="M-9 0H9" stroke={k.muted} strokeWidth={3} /><Path d="M-10 -5V5M10 -5V5" stroke={k.primary} strokeWidth={6} strokeLinecap="round" /></G>;
      })}
    </Svg>
  );
}

export function MapaMuscular({ principales, ayudan, alto }: { principales: string[]; ayudan: string[]; alto: number }) {
  const k = useTema();
  return (
    <Svg width="100%" height={alto} viewBox="60 95 1330 1320" accessibilityLabel="Músculos trabajados">
      {(['frente', 'espalda'] as const).flatMap((l) => Object.entries(MAPA[l]).map(([m, d]) => <Path key={l + m} d={d} fill={principales.includes(m) ? k['musculo-principal'] : ayudan.includes(m) ? k['musculo-ayuda'] : k['musculo-reposo']} />))}
    </Svg>
  );
}
