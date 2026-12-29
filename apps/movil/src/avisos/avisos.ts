import * as N from 'expo-notifications';
import { Vibration } from 'react-native';
import { CANALES, type Aviso } from '@ntren/dominio';

const PATRON = [0, 400, 200, 400];
N.setNotificationHandler({ handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: false }) });

let canales: Promise<unknown> | null = null;
const crearCanales = () => (canales ??= Promise.all(CANALES.map((c) => N.setNotificationChannelAsync(c.id, {
  name: `Fin de descanso (${[c.sonido && 'sonido', c.vibracion && 'vibración'].filter(Boolean).join(' y ') || 'en silencio'})`,
  importance: c.sonido || c.vibracion ? N.AndroidImportance.HIGH : N.AndroidImportance.LOW,
  // Sin la clave, Android pone su sonido normal; con null, ninguno.
  ...(c.sonido ? {} : { sound: null }),
  enableVibrate: c.vibracion, ...(c.vibracion ? { vibrationPattern: PATRON } : {}),
}))).catch((e) => { canales = null; throw e; }));

export async function pedirPermiso(): Promise<boolean> {
  await crearCanales();
  const p = await N.getPermissionsAsync();
  return p.granted || (p.canAskAgain && (await N.requestPermissionsAsync()).granted);
}
export const tienePermiso = async () => (await N.getPermissionsAsync()).granted;

const TEXTO = { descanso: ['Terminó el descanso', 'Vamos con la siguiente serie'], aguante: ['Llegaste al máximo', 'Suelta y respira'], tiempo: ['Tiempo cumplido', 'Puedes terminar cuando quieras'] } as const;
// En fila: si dos cambios seguidos se cruzaran, el aviso cancelado podría quedar programado.
let fila: Promise<unknown> = Promise.resolve();
export function programar(aviso: Aviso | null): Promise<unknown> {
  return (fila = fila.catch(() => {}).then(async () => {
    await N.cancelAllScheduledNotificationsAsync();
    if (!aviso || aviso.en <= Date.now()) return;
    await crearCanales();
    const [title, body] = TEXTO[aviso.motivo];
    // alarmClock: Android no lo retrasa para ahorrar batería, ni con la pantalla bloqueada.
    await N.scheduleNotificationAsync({ content: { title, body }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: aviso.en, channelId: aviso.canal, delivery: 'alarmClock' } });
  }));
}
export const limpiarVisibles = () => N.dismissAllNotificationsAsync();
export const probar = async (canal: string) => { await crearCanales(); await N.scheduleNotificationAsync({ content: { title: 'Así sonará', body: 'Aviso de prueba' }, trigger: { channelId: canal } }); };
export const toque = () => Vibration.vibrate(15);
