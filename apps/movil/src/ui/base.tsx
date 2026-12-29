import type { ReactNode } from 'react';
import { Pressable, Switch, Text, View, type TextProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ESPACIO as E, FUENTES, RADIO, TACTIL, TEXTO, type Color, type Tamano } from '@ntren/tokens';
import { useSesion } from '../sesion/SesionProvider';
import { useTema } from './tema';

export function T({ t = 'base', c = 'foreground', peso = 'sans', centro, style, ...p }: TextProps & { t?: Tamano; c?: Color; peso?: keyof typeof FUENTES; centro?: boolean }) {
  const [fontSize, lineHeight] = TEXTO[t];
  return <Text maxFontSizeMultiplier={t === 'cronometro' ? 1 : 1.4} {...p} style={[{ fontFamily: FUENTES[peso], fontSize, lineHeight, color: useTema()[c] }, centro && { textAlign: 'center' }, style]} />;
}

export function Boton({ titulo, onPress, variante = 'primario', grande, estilo, etiqueta }: { titulo: string; onPress(): void; variante?: 'primario' | 'borde' | 'hero' | 'texto'; grande?: boolean; estilo?: ViewStyle; etiqueta?: string }) {
  const k = useTema();
  const [fondo, borde, texto] = ({ primario: [k.primary, k.primary, 'primary-foreground'], borde: ['transparent', k.border, 'foreground'], hero: ['transparent', k['hero-border'], 'hero-foreground'], texto: ['transparent', 'transparent', 'primary-text'] } as const)[variante];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta ?? titulo} onPress={onPress} style={({ pressed }) => [{ minHeight: grande ? TACTIL.accion : TACTIL.minimo, borderRadius: RADIO.md, borderWidth: 1.5, borderColor: borde, backgroundColor: fondo, alignItems: 'center', justifyContent: 'center', paddingHorizontal: E[4], opacity: pressed ? 0.75 : 1 }, estilo]}>
      <T t={titulo.length === 1 ? 'titulo' : grande ? 'xl' : 'base'} peso="semibold" c={texto as Color} centro>{titulo}</T>
    </Pressable>
  );
}

export function Pantalla({ children, titulo, atras, derecha, pie }: { children: ReactNode; titulo?: string; atras?: boolean; derecha?: ReactNode; pie?: ReactNode }) {
  const k = useTema(), r = useRouter(), { error } = useSesion();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: k.background }} edges={pie ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}>
      <View style={{ minHeight: TACTIL.minimo + 8, flexDirection: 'row', alignItems: 'center', paddingHorizontal: E[2], gap: E[2] }}>
        {atras ? <Boton variante="texto" titulo="‹" etiqueta="Volver" onPress={() => (r.canGoBack() ? r.back() : r.replace('/'))} estilo={{ width: TACTIL.minimo }} /> : <View style={{ width: E[2] }} />}
        <T t="lg" peso="semibold" style={{ flex: 1 }} numberOfLines={1}>{titulo}</T>{derecha}
      </View>
      {error && <View accessibilityLiveRegion="assertive" style={{ backgroundColor: k.card, padding: E[3], marginHorizontal: E[4], borderRadius: RADIO.md }}><T c="primary-text" peso="semibold">{error}</T></View>}
      <View style={{ flex: 1 }}>{children}</View>{pie}
    </SafeAreaView>
  );
}

export function Interruptor({ titulo, detalle, valor, onCambio }: { titulo: string; detalle: string; valor: boolean; onCambio(v: boolean): void }) {
  const k = useTema();
  return (
    <Pressable onPress={() => onCambio(!valor)} accessibilityRole="switch" accessibilityState={{ checked: valor }} accessibilityLabel={titulo} style={{ flexDirection: 'row', alignItems: 'center', gap: E[4], paddingVertical: E[3], minHeight: TACTIL.accion, borderBottomWidth: 1, borderColor: k.border }}>
      <View style={{ flex: 1 }}><T peso="semibold" t="lg">{titulo}</T><T t="sm" c="muted">{detalle}</T></View>
      <View pointerEvents="none"><Switch value={valor} trackColor={{ true: k.primary, false: k.border }} thumbColor={k.background} /></View>
    </Pressable>
  );
}
