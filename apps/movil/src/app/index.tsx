import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SEMANA, avance, diaSemana, diasEntre, ejerciciosDe, proponerDia, seriesQueTocan, type Letra, type Tipo } from '@ntren/dominio';
import { ESPACIO as E, RADIO } from '@ntren/tokens';
import { useSesion } from '../sesion/SesionProvider';
import { Boton, Pantalla, T } from '../ui/base';
import { useTema } from '../ui/tema';

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], NOMBRES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const CORTO: Record<string, string> = { fuerza: 'Fuerza', caminata: 'Caminar', cerro: 'Cerro', descanso: 'Libre' };
const MOTIVO: Record<string, string> = { atrasada: 'Reemplaza la caminata: quedó una fuerza pendiente esta semana.', recuperacion: 'Ayer hiciste fuerza. Hoy toca moverse suave.', 'ya-entrenaste': 'Ya entrenaste hoy. Lo demás es descanso.', plan: '' };
type Opcion = { tipo: Tipo; letra?: Letra; series?: number; minutos?: number };
const nombre = (o: { tipo: string; letra?: string | null }) => (o.tipo === 'fuerza' ? `Fuerza ${o.letra}` : o.tipo === 'caminata' ? 'Caminata' : o.tipo === 'cerro' ? 'Cerro San Cristóbal' : 'Descanso');

export default function Plan() {
  const k = useTema(), r = useRouter(), { pasadas, actual, hoy, empezarSesion, hacer } = useSesion();
  const p = proponerDia(pasadas, hoy), ds = diaSemana(hoy), series = seriesQueTocan(pasadas, hoy);
  const [elegida, setElegida] = useState<Opcion | null>(null), [cambiar, setCambiar] = useState(false);
  const o = elegida ?? (p.tipo === 'descanso' ? null : p);
  const opciones: Opcion[] = [{ tipo: 'fuerza', letra: 'A', series }, { tipo: 'fuerza', letra: 'B', series }, { tipo: 'caminata', minutos: 30 }, { tipo: 'cerro', minutos: 60 }];
  const v = actual && avance(actual);
  return (
    <Pantalla titulo="ntren" derecha={<Boton variante="texto" titulo="Ajustes" onPress={() => r.push('/ajustes')} />}>
      <ScrollView contentContainerStyle={{ padding: E[4], gap: E[6] }}>
        <View style={{ backgroundColor: k.hero, borderRadius: RADIO.lg, padding: E[5], gap: E[4] }}>
          {actual ? <>
            <View><T c="hero-foreground">{actual.dia === hoy ? 'En curso' : `Sin terminar, del ${NOMBRES[diaSemana(actual.dia)]}`}</T><T t="titulo" peso="bold" c="hero-foreground">{nombre(actual)}</T>{v && v.total > 0 && <T c="hero-foreground">{v.hechas} de {v.total} series</T>}</View>
            <Boton grande titulo="Continuar" onPress={() => r.push('/sesion')} />
            {actual.dia !== hoy && <Boton variante="hero" titulo="Cerrarla como está" onPress={() => hacer({ tipo: 'terminar' })} />}
          </> : <>
            <View><T c="hero-foreground">Hoy, {NOMBRES[ds]}</T><T t="titulo" peso="bold" c="hero-foreground">{nombre(o ?? { tipo: 'descanso' })}</T>
              {o && <T c="hero-foreground">{o.tipo === 'fuerza' ? `${ejerciciosDe(o.letra!).length} ejercicios, ${o.series} series cada uno` : `${o.minutos} minutos`}</T>}
              {!elegida && MOTIVO[p.motivo] ? <T c="hero-foreground" style={{ marginTop: E[2] }}>{MOTIVO[p.motivo]}</T> : null}</View>
            {o && <Boton grande titulo="Empezar" onPress={() => { if (empezarSesion(o)) { setElegida(null); setCambiar(false); r.push('/sesion'); } }} />}
            <Boton variante="hero" titulo={cambiar ? 'Cerrar opciones' : 'Hacer otra cosa'} onPress={() => setCambiar(!cambiar)} />
            {cambiar && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: E[2] }}>{opciones.map((x) => <Boton key={nombre(x)} variante={o && nombre(o) === nombre(x) ? 'primario' : 'hero'} titulo={x.tipo === 'cerro' ? 'Cerro' : nombre(x)} onPress={() => setElegida(x)} estilo={{ flexGrow: 1, flexBasis: '45%' }} />)}</View>}
          </>}
        </View>
        <View style={{ gap: E[3] }}><T t="xl" peso="bold">Esta semana</T>
          <View style={{ gap: E[1] }}>{SEMANA.map((x, i) => {
            const hechas = pasadas.filter((s) => s.cuenta && diasEntre(s.dia, hoy) === ds - i);
            return <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: E[3], paddingVertical: E[3], paddingHorizontal: E[3], borderRadius: RADIO.md, backgroundColor: i === ds ? k.card : 'transparent' }}>
              <T peso="bold" c={i === ds ? 'primary-text' : 'muted'} style={{ width: 20 }}>{DIAS[i]}</T><T style={{ flex: 1 }} peso={i === ds ? 'semibold' : 'sans'}>{hechas.length ? hechas.map(nombre).join(', ') : CORTO[x]}</T>
              {hechas.length > 0 && <T peso="semibold" c="primary-text">Hecha</T>}</View>;
          })}</View></View>
      </ScrollView>
    </Pantalla>
  );
}
