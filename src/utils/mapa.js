// Región por defecto del mapa (Buenos Aires) cuando no hay otra referencia
export const REGION_INICIAL = {
  latitude: -34.6037,
  longitude: -58.3816,
  latitudeDelta: 0.2,
  longitudeDelta: 0.2,
};

/**
 * Arma una región de mapa centrada en un punto { latitud, longitud }.
 */
export function regionDesdeUbicacion(ubicacion, zoom = 0.02) {
  return {
    latitude: ubicacion.latitud,
    longitude: ubicacion.longitud,
    latitudeDelta: zoom,
    longitudeDelta: zoom,
  };
}

/**
 * Arma una región que contiene todas las ubicaciones recibidas.
 * Devuelve null si la lista está vacía.
 */
export function regionQueContiene(ubicaciones) {
  if (!ubicaciones.length) return null;

  const latitudes = ubicaciones.map((u) => u.latitud);
  const longitudes = ubicaciones.map((u) => u.longitud);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.05),
    longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.05),
  };
}

/**
 * Link de Google Maps para que el usuario sepa cómo llegar.
 */
export function linkComoLlegar(ubicacion) {
  return `https://www.google.com/maps/search/?api=1&query=${ubicacion.latitud},${ubicacion.longitud}`;
}

/**
 * Estilo de Google Maps (Android) con los colores de la app: azul noche,
 * calles apenas marcadas y sin puntos de interés que compitan con las fiestas.
 */
export const ESTILO_MAPA = [
  { elementType: 'geometry', stylers: [{ color: '#131A29' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7D89A3' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0F1522' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#2E3852' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#C9D1E3' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ visibility: 'on' }, { color: '#16222F' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#232C42' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2C3751' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0B1220' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3D4A66' }] },
];
