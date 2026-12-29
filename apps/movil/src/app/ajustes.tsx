import { useCallback, useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CANALES } from '@ntren/dominio';
import { ESPACIO as E } from '@ntren/tokens';
import * as avisos from '../avisos/avisos';
import { useSesion } from '../sesion/SesionProvider';
import { Boton, Interruptor, Pantalla, T } from '../ui/base';

export default function Ajustes() {
  const { ajustes: a, ponerAjustes } = useSesion();
  // null es "todavía no sé": no se afirma que está bloqueado hasta haberlo leído.
  const [permiso, setPermiso] = useState<boolean | null>(null);
  useFocusEffect(useCallback(() => { void avisos.tienePermiso().then(setPermiso).catch(() => setPermiso(null)); }, []));
  const canal = CANALES.find((c) => c.sonido === a.sonido && c.vibracion === a.vibracion)!.id;
  const probar = async () => { const ok = await avisos.pedirPermiso().catch(() => false); setPermiso(ok); if (ok) await avisos.probar(canal); };
  return (
    <Pantalla atras titulo="Ajustes"><ScrollView contentContainerStyle={{ padding: E[4], gap: E[4] }}>
      <View><T t="xl" peso="bold">Al terminar el descanso</T>
        <Interruptor titulo="Sonido" detalle="Suena aunque la pantalla esté bloqueada" valor={a.sonido} onCambio={(sonido) => ponerAjustes({ ...a, sonido })} />
        <Interruptor titulo="Vibración" detalle="Dos pulsos largos" valor={a.vibracion} onCambio={(vibracion) => ponerAjustes({ ...a, vibracion })} /></View>
      {permiso === false ? <View style={{ gap: E[2] }}><T c="primary-text" peso="semibold">Las notificaciones están bloqueadas: sin ellas no puedo avisarte.</T><Boton titulo="Abrir ajustes del teléfono" onPress={() => void Linking.openSettings()} /></View> : <Boton variante="borde" titulo="Probar aviso" onPress={() => void probar()} />}
      {!a.sonido && !a.vibracion && <T c="muted">Con ambos apagados, el aviso solo aparece en pantalla.</T>}
      <View style={{ marginTop: E[4] }}><T t="xl" peso="bold">Durante el ejercicio</T>
        <Interruptor titulo="Mantener pantalla encendida" detalle="Para ver la animación mientras entrenas" valor={a.pantallaEncendida} onCambio={(pantallaEncendida) => ponerAjustes({ ...a, pantallaEncendida })} /></View>
    </ScrollView></Pantalla>
  );
}
