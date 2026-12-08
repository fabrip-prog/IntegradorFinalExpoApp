import { Share } from 'react-native';
import { formatearFecha } from './fechas';
import { linkComoLlegar } from './mapa';

/**
 * Abre el menú de compartir del celular (WhatsApp, Instagram, etc.) con los datos de la fiesta.
 */
export function compartirFiesta(fiesta) {
  const lineas = [
    `🎉 ${fiesta.nombre}`,
    fiesta.tematica ? `✨ ${fiesta.tematica}` : null,
    `📅 ${formatearFecha(fiesta.fecha)}`,
    fiesta.ubicacion?.direccion ? `📍 ${fiesta.ubicacion.direccion}` : null,
    fiesta.ubicacion ? `🗺️ ${linkComoLlegar(fiesta.ubicacion)}` : null,
    '',
    'La encontré en FiestaApp',
  ].filter((linea) => linea !== null);

  return Share.share({ message: lineas.join('\n'), title: fiesta.nombre });
}
