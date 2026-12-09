import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';

// Al tocar un recordatorio, se abre directo el detalle de esa fiesta
export default function useNotificacionFiesta(navegacion, hayUsuario) {
  const respuesta = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const fiestaId = respuesta?.notification?.request?.content?.data?.fiestaId;
    if (!hayUsuario || !fiestaId) return undefined;
    // Se espera a que el contenedor de navegación esté listo
    const intento = setInterval(() => {
      if (navegacion.isReady()) {
        clearInterval(intento);
        navegacion.navigate('FiestaDetail', { fiestaId });
        Notifications.clearLastNotificationResponseAsync?.().catch(() => {});
      }
    }, 150);
    const limite = setTimeout(() => clearInterval(intento), 5000);
    return () => {
      clearInterval(intento);
      clearTimeout(limite);
    };
  }, [respuesta, hayUsuario, navegacion]);
}
