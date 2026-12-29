import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { EJERCICIOS, avance, completo, descansoRestante, siguiente } from '@ntren/dominio';
import { ESPACIO as E, RADIO, TACTIL } from '@ntren/tokens';
import { useSesion } from '../sesion/SesionProvider';
import { Boton, Pantalla, T } from '../ui/base';
import { reloj, useAhora, useTema } from '../ui/tema';

export default function Sesion() {
  const k = useTema(), r = useRouter(), { actual, hacer } = useSesion(), ahora = useAhora(Boolean(actual));
  const [confirmar, setConfirmar] = useState(false);
  if (!actual) return <Redirect href="/" />;
  const v = avance(actual), prox = siguiente(actual), descanso = descansoRestante(actual, ahora);
  const terminar = () => { if (hacer({ tipo: 'terminar' })) r.replace('/'); };

  if (actual.tipo !== 'fuerza') {
    const seg = Math.max(0, Math.floor((ahora - actual.inicio) / 1000)), meta = (actual.minutos ?? 0) * 60;
    return <Pantalla atras titulo={actual.tipo === 'cerro' ? 'Cerro San Cristóbal' : 'Caminata'}><View style={{ flex: 1, justifyContent: 'center', padding: E[4], gap: E[6] }}>
      <View style={{ backgroundColor: k.hero, borderRadius: RADIO.lg, padding: E[6], gap: E[2] }}><T t="cronometro" peso="bold" c="hero-foreground" centro adjustsFontSizeToFit numberOfLines={1}>{reloj(seg)}</T><T c="hero-foreground" centro>{seg >= meta ? 'Tiempo cumplido. Sigue si quieres.' : `Meta: ${actual.minutos} minutos`}</T></View>
      <Boton grande titulo="Terminar" onPress={terminar} /></View></Pantalla>;
  }
  const poco = v.hechas * 2 < v.total;
  return (
    <Pantalla atras titulo={`Fuerza ${actual.letra}`} derecha={<T c="muted" style={{ paddingRight: E[2] }}>{v.hechas} de {v.total} series</T>}>
      <View style={{ height: 6, marginHorizontal: E[4], borderRadius: 3, backgroundColor: k.border }}><View style={{ height: 6, borderRadius: 3, width: `${(v.hechas / v.total) * 100}%`, backgroundColor: k.primary }} /></View>
      <ScrollView contentContainerStyle={{ padding: E[4], gap: E[2] }}>
        {actual.items.map((i) => {
          const e = EJERCICIOS.find((x) => x.id === i.id), listo = completo(i), toca = i.id === prox;
          return <Pressable key={i.id} accessibilityRole="button" accessibilityLabel={`${e?.nombre ?? 'Calentamiento'}, ${i.series.length} de ${i.objetivo} series`} onPress={() => r.push(`/ejercicio/${i.id}`)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: E[3], minHeight: TACTIL.accion, paddingHorizontal: E[3], paddingVertical: E[2], borderRadius: RADIO.md, borderWidth: 1.5, borderColor: toca ? k.primary : 'transparent', backgroundColor: k.card, opacity: pressed ? 0.75 : 1 })}>
            <View style={{ flex: 1 }}><T peso="semibold" t="lg" c={listo ? 'muted' : 'foreground'}>{e?.nombre ?? 'Calentamiento'}</T>
              <T t="sm" c={toca ? 'primary-text' : 'muted'}>{listo ? 'Listo' : i.saltado ? 'Saltado' : toca && descanso > 0 ? `Descanso ${reloj(descanso)}` : e ? `${e.min} a ${e.max} ${e.medida}${e.porLado ? ' por lado' : ''}` : '5 minutos'}</T></View>
            <View style={{ flexDirection: 'row', gap: 6 }}>{Array.from({ length: i.objetivo }, (_, n) => <View key={n} style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: n < i.series.length ? k.primary : k.muted, backgroundColor: n < i.series.length ? k.primary : 'transparent' }} />)}</View>
          </Pressable>;
        })}
        <View style={{ gap: E[3], marginTop: E[4] }}>
          {prox && <Boton grande titulo={v.hechas || actual.items[0]!.series.length ? 'Seguir' : 'Partir con el calentamiento'} onPress={() => r.push(`/ejercicio/${prox}`)} />}
          {confirmar && prox ? <View style={{ gap: E[2] }}><T centro c="muted">{poco ? 'Llevas menos de la mitad: la próxima vez tocará la misma sesión.' : 'Cuenta como hecha. Lo que falta queda sin marcar.'}</T><Boton variante="borde" titulo="Sí, terminar" onPress={terminar} /></View>
            : <Boton grande={!prox} variante={prox ? 'borde' : 'primario'} titulo="Terminar sesión" onPress={() => (prox ? setConfirmar(true) : terminar())} />}
        </View>
      </ScrollView>
    </Pantalla>
  );
}
