import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

// Recordatorios locales: los programa el propio celular, no hace falta servidor.
// Se guarda en AsyncStorage el id de cada notificación para poder cancelarla.
const CLAVE = (fiestaId) => `recordatorio:${fiestaId}`;
const CANAL = 'recordatorios';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function prepararPermisos() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Recordatorios de fiestas',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const actuales = await Notifications.getPermissionsAsync();
  if (actuales.granted) return true;
  const pedido = await Notifications.requestPermissionsAsync();
  return pedido.granted;
}

/**
 * Elige cuándo avisar: el día anterior a las 20:00.
 * Si eso ya pasó, 3 horas antes. Si también pasó, no se avisa.
 */
function momentoDelAviso(fechaFiesta) {
  const ahora = Date.now();
  const diaAnterior = new Date(fechaFiesta);
  diaAnterior.setDate(diaAnterior.getDate() - 1);
  diaAnterior.setHours(20, 0, 0, 0);
  if (diaAnterior.getTime() > ahora) return { fecha: diaAnterior, texto: 'es mañana' };

  const tresHorasAntes = new Date(fechaFiesta.getTime() - 3 * 60 * 60 * 1000);
  if (tresHorasAntes.getTime() > ahora) return { fecha: tresHorasAntes, texto: 'empieza en 3 horas' };
  return null;
}

/**
 * Programa el recordatorio de una fiesta. Devuelve true si quedó programado.
 * Si el usuario no da permiso, no pasa nada (el "Voy" se guarda igual).
 */
export async function programarRecordatorio(fiesta) {
  if (Platform.OS === 'web') return false;
  try {
    if (!(fiesta.fecha instanceof Date)) return false;
    const aviso = momentoDelAviso(fiesta.fecha);
    if (!aviso) return false;
    if (!(await prepararPermisos())) return false;

    await cancelarRecordatorio(fiesta.id);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🎉 ${fiesta.nombre} ${aviso.texto}`,
        body: fiesta.ubicacion?.direccion || 'Abrí FiestaApp para ver los detalles.',
        data: { fiestaId: fiesta.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: aviso.fecha,
        channelId: CANAL,
      },
    });
    await AsyncStorage.setItem(CLAVE(fiesta.id), id);
    return true;
  } catch {
    return false;
  }
}

export async function cancelarRecordatorio(fiestaId) {
  if (Platform.OS === 'web') return;
  try {
    const id = await AsyncStorage.getItem(CLAVE(fiestaId));
    if (id) await Notifications.cancelScheduledNotificationAsync(id);
    await AsyncStorage.removeItem(CLAVE(fiestaId));
  } catch {
    // Si no se puede cancelar, a lo sumo llega un aviso de más
  }
}

/** Al cerrar sesión o borrar la cuenta: se cancelan todos los recordatorios de este celular. */
export async function cancelarTodosLosRecordatorios() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const claves = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(claves.filter((c) => c.startsWith('recordatorio:')));
  } catch {
    // No es grave
  }
}
