import { useEffect, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EJERCICIOS, EQUIPO_INICIAL as EQUIPO, MUSCULOS, aguante as medir, cargasPosibles, completo, descansoRestante, listoParaSubir, llevaPeso, moverCarga, pesoTotal, siguiente, sugerirSerie, type Montaje } from '@ntren/dominio';
import { ESPACIO as E, RADIO, TACTIL } from '@ntren/tokens';
import { toque } from '../../avisos/avisos';
import { Figura, MapaMuscular } from '../../ejercicio/Figura';
import { useSesion } from '../../sesion/SesionProvider';
import { Boton, Pantalla, T } from '../../ui/base';
import { kilos, reloj, useAhora, useTema } from '../../ui/tema';

const MONTAJES: [Montaje, string][] = [['mancuerna', '1 mancuerna'], ['par', '2 mancuernas'], ['barra-z', 'Barra Z']];
const CALENTAMIENTO = { nombre: 'Calentamiento', principales: [] as string[], ayudan: [] as string[], tecnica: ['Marcha en el lugar, 2 minutos.', 'Círculos de brazos, 10 hacia cada lado.', '10 sentadillas sin peso.', 'Perro de caza, 6 por lado, lento.'] };

export default function Detalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { actual, ajustes } = useSesion();
  useEffect(() => { if (!ajustes.pantallaEncendida) return; void activateKeepAwakeAsync('ejercicio').catch(() => {}); return () => { void deactivateKeepAwake('ejercicio').catch(() => {}); }; }, [ajustes.pantallaEncendida]);
  if (!actual?.items.some((i) => i.id === id)) return <Redirect href="/" />;
  return <Ejercicio key={id} id={id} />;
}

function Paso({ titulo, valor, detalle, onMenos, onMas }: { titulo: string; valor: string; detalle: string; onMenos(): void; onMas(): void }) {
  const k = useTema(), lado = { width: TACTIL.minimo };
  return <View style={{ flex: 1, borderWidth: 1.5, borderColor: k.border, borderRadius: RADIO.md, paddingVertical: E[2] }}><T t="sm" c="muted" centro>{titulo}</T>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}><Boton variante="texto" titulo="−" etiqueta={`Menos ${titulo}`} onPress={onMenos} estilo={lado} /><T t="xl" peso="bold" centro style={{ flex: 1 }} numberOfLines={1} adjustsFontSizeToFit>{valor}</T><Boton variante="texto" titulo="+" etiqueta={`Más ${titulo}`} onPress={onMas} estilo={lado} /></View>
    <T t="sm" c="muted" centro>{detalle}</T></View>;
}

function Ejercicio({ id }: { id: string }) {
  const k = useTema(), r = useRouter(), borde = useSafeAreaInsets(), { height } = useWindowDimensions();
  const { actual, pasadas, hacer, aguante, ponerAguante } = useSesion(), s = actual!;
  const item = s.items.find((i) => i.id === id)!, e = EJERCICIOS.find((x) => x.id === id), info = e ?? CALENTAMIENTO;
  const n = item.series.length, sug = sugerirSerie(pasadas, s, id, n);
  const [cantidad, setCantidad] = useState(sug?.cantidad ?? 0), [montaje, setMontaje] = useState<Montaje | null>(sug?.montaje ?? null), [kg, setKg] = useState(sug?.kg ?? 0), [armado, setArmado] = useState(false);
  const mide = aguante?.id === id, ahora = useAhora(Boolean(s.descanso) || mide), descanso = descansoRestante(s, ahora);
  const listo = completo(item), prox = siguiente(s, id), proxNombre = EJERCICIOS.find((x) => x.id === prox)?.nombre;
  const alto = Math.min(230, height * 0.27), conPeso = Boolean(e) && llevaPeso(id) && montaje !== null, tiempo = e?.medida === 'segundos';

  const marcar = (c: number | null) => {
    if (!hacer({ tipo: 'serie', id, cantidad: c, ...(conPeso ? { kg, montaje } : {}) })) return;
    toque(); const m = sugerirSerie(pasadas, null, id, n + 1); if (!tiempo && m?.origen === 'anterior' && c === sug?.cantidad) setCantidad(m.cantidad);
  };
  const ir = () => (prox ? r.replace(`/ejercicio/${prox}`) : r.replace('/sesion'));
  const seg = mide ? medir(id, aguante.inicio, ahora).valor : null;
  const soltar = () => {
    if (!mide) return;
    // La hora se toma en el toque: `ahora` puede venir hasta 250 ms atrasado.
    const x = Math.max(1, Math.floor((Date.now() - aguante.inicio) / 1000));
    if (e?.porLado && aguante.lado === 1) return ponerAguante({ id, inicio: 0, lado: 2, previo: x });
    ponerAguante(null); marcar(Math.min(999, aguante.previo === null ? x : Math.min(aguante.previo, x)));
  };
  const cambiaLado = mide && aguante.inicio === 0;
  const discos = conPeso ? cargasPosibles(EQUIPO, montaje).find((c) => c.discos === kg) : undefined;
  const total = conPeso ? pesoTotal(EQUIPO, montaje, kg) : null;

  const pie = () => {
    if (cambiaLado) return <><T centro c="hero-foreground">Primer lado: {aguante.previo} s. Ahora el otro.</T><Boton grande titulo="Partir segundo lado" onPress={() => ponerAguante({ ...aguante, inicio: Date.now() })} /></>;
    if (mide && seg) return <><T t="cronometro" peso="bold" c="hero-foreground" centro>{reloj(seg.segundos)}</T><T centro c="hero-foreground">{seg.fase === 'aguanta' ? `Aguanta hasta ${seg.min}` : seg.fase === 'en-rango' ? `Vas bien. Máximo ${seg.max}` : 'Suelta y respira'}</T><Boton grande titulo="Listo" onPress={soltar} /></>;
    if (descanso > 0) return <><T t="cronometro" peso="bold" c="hero-foreground" centro accessibilityLabel={`Quedan ${descanso} segundos`}>{reloj(descanso)}</T><T centro c="hero-foreground">{listo ? (proxNombre ? `Después: ${proxNombre}` : 'Descansa') : `Después: serie ${n + 1} de ${item.objetivo}`}</T>
      <View style={{ flexDirection: 'row', gap: E[2] }}><Boton variante="hero" titulo="+30 s" onPress={() => hacer({ tipo: 'sumar-descanso' })} estilo={{ flex: 1 }} /><Boton titulo={listo ? 'Ir al siguiente' : 'Seguir ya'} onPress={() => { hacer({ tipo: 'cortar-descanso' }); if (listo) ir(); }} estilo={{ flex: 2 }} /></View></>;
    if (listo) return <Boton grande titulo={prox ? `Siguiente: ${proxNombre ?? 'Calentamiento'}` : 'Ver sesión'} onPress={ir} />;
    if (!e) return <Boton grande titulo="Calentamiento hecho" onPress={() => { marcar(null); ir(); }} />;
    if (tiempo) return <Boton grande titulo={`Partir serie ${n + 1}`} onPress={() => ponerAguante({ id, inicio: Date.now(), lado: 1, previo: null })} />;
    return <Boton grande titulo={`Serie ${n + 1} hecha`} onPress={() => marcar(cantidad)} />;
  };

  return (
    <Pantalla atras titulo={listo ? 'Ejercicio listo' : e ? `Serie ${n + 1} de ${item.objetivo}` : 'Antes de partir'} derecha={!listo && !mide ? <Boton variante="texto" titulo="Saltar" onPress={() => { if (hacer({ tipo: 'saltar', id })) { const q = s.items.find((i) => i.id !== id && !completo(i) && !i.saltado); r.replace(q ? `/ejercicio/${prox === id ? q.id : prox}` : '/sesion'); } }} /> : null}
      pie={<View style={{ backgroundColor: k.hero, padding: E[4], paddingBottom: E[4] + borde.bottom, gap: E[3], borderTopLeftRadius: RADIO.lg, borderTopRightRadius: RADIO.lg }}>{pie()}</View>}>
      <ScrollView contentContainerStyle={{ padding: E[4], paddingTop: 0, gap: E[4] }}>
        <View style={{ flexDirection: 'row', backgroundColor: k.card, borderRadius: RADIO.lg, padding: E[3], alignItems: 'center' }}><View style={{ flex: 3 }}><Figura id={e ? id : 'perro'} alto={alto} /></View>{e && <View style={{ flex: 2 }}><MapaMuscular principales={e.principales} ayudan={e.ayudan} alto={alto} /></View>}</View>
        <View><T t="titulo" peso="bold">{info.nombre}</T>{e && <T><T peso="semibold" c="primary-text">{e.principales.map((m) => MUSCULOS[m]).join(', ')}</T><T c="muted">{e.ayudan.length ? `. Ayudan: ${e.ayudan.map((m) => MUSCULOS[m]).join(', ').toLowerCase()}` : ''}</T></T>}</View>
        {e && !listo && !tiempo && <View style={{ gap: E[2] }}><View style={{ flexDirection: 'row', gap: E[2] }}>
          <Paso titulo={e.porLado ? 'Reps por lado' : 'Repeticiones'} valor={String(cantidad)} detalle={`Rango: ${e.min} a ${e.max}`} onMenos={() => setCantidad(Math.max(1, cantidad - 1))} onMas={() => setCantidad(Math.min(999, cantidad + 1))} />
          {conPeso && <Paso titulo={montaje === 'par' ? 'Peso cada una' : 'Peso total'} valor={`${kilos(total ?? kg)} kg`} detalle={discos?.porLado.length ? `Por lado: ${discos.porLado.map(kilos).join(' + ')}` : 'Sin discos'} onMenos={() => setKg(moverCarga(EQUIPO, montaje, kg, -1))} onMas={() => setKg(moverCarga(EQUIPO, montaje, kg, 1))} />}</View>
          {conPeso && <Boton variante="texto" titulo={`${MONTAJES.find((m) => m[0] === montaje)![1]}. Cambiar`} onPress={() => setArmado(!armado)} />}
          {armado && <View style={{ flexDirection: 'row', gap: E[2] }}>{MONTAJES.map(([m, t]) => <Boton key={m} titulo={t} variante={m === montaje ? 'primario' : 'borde'} onPress={() => { setMontaje(m); setKg(cargasPosibles(EQUIPO, m).filter((c) => c.discos <= kg).at(-1)?.discos ?? 0); setArmado(false); }} estilo={{ flex: 1, paddingHorizontal: E[1] }} />)}</View>}
          {listoParaSubir(pasadas, id) && <View style={{ backgroundColor: k.card, borderRadius: RADIO.md, padding: E[3] }}><T peso="semibold" c="primary-text">Completaste el máximo dos veces seguidas. Puedes subir el peso.</T></View>}</View>}
        {e && !listo && tiempo && <T>Aguanta entre {e.min} y {e.max} segundos{e.porLado ? ' por lado' : ''}.</T>}
        {n > 0 && e && <View style={{ flexDirection: 'row', alignItems: 'center', gap: E[2] }}><T c="muted" style={{ flex: 1 }}>Hechas: {item.series.map((x) => (x.cantidad === null ? '✓' : `${x.cantidad}${tiempo ? ' s' : ''}${x.kg !== null && x.montaje ? ` × ${kilos(pesoTotal(EQUIPO, x.montaje, x.kg) ?? x.kg)} kg` : ''}`)).join(', ')}</T><Boton variante="texto" titulo="Deshacer" onPress={() => hacer({ tipo: 'deshacer', id })} /></View>}
        <View style={{ gap: E[2] }}>{info.tecnica.map((x, i) => <View key={x} style={{ flexDirection: 'row', gap: E[3] }}><T peso="bold" c="primary-text">{i + 1}</T><T style={{ flex: 1 }}>{x}</T></View>)}</View>
        {e && <View style={{ gap: E[3] }}>{([['Error común', e.error], ['Más fácil', e.masFacil], ['Más difícil', e.masDificil]] as const).map(([a, b]) => <View key={a}><T peso="semibold">{a}</T><T c="muted">{b}</T></View>)}</View>}
      </ScrollView>
    </Pantalla>
  );
}
