import * as Location from 'expo-location';
import { zonaDesdeLugar } from '../utils/zonas';

/**
 * Pide permiso para usar la ubicación mientras la app está abierta.
 * @returns {Promise<boolean>} true si el usuario aceptó.
 */
export async function pedirPermisoUbicacion() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

/**
 * Obtiene la ubicación actual del dispositivo.
 * Lanza un Error con mensaje en español si el GPS está apagado o falla.
 * @returns {Promise<{latitud:number, longitud:number}>}
 */
export async function obtenerUbicacionActual() {
  const gpsActivo = await Location.hasServicesEnabledAsync();
  if (!gpsActivo) {
    throw new Error('El GPS está apagado. Activalo e intentá de nuevo.');
  }

  try {
    const posicion = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitud: posicion.coords.latitude,
      longitud: posicion.coords.longitude,
    };
  } catch {
    throw new Error('No se pudo obtener tu ubicación. Intentá de nuevo.');
  }
}

/**
 * Convierte coordenadas en una dirección legible ("calle número, ciudad")
 * y en la zona (provincia) a la que pertenecen.
 * Si no se puede obtener, devuelve { direccion: '', zona: null }.
 * @param {number} latitud
 * @param {number} longitud
 * @returns {Promise<{direccion:string, zona:string|null}>}
 */
export async function obtenerLugar(latitud, longitud) {
  try {
    const resultados = await Location.reverseGeocodeAsync({ latitude: latitud, longitude: longitud });
    const lugar = resultados?.[0];
    if (!lugar) return { direccion: '', zona: null };

    const calle = [lugar.street, lugar.streetNumber].filter(Boolean).join(' ');
    const ciudad = lugar.city || lugar.subregion || lugar.region || '';
    return {
      direccion: [calle, ciudad].filter(Boolean).join(', '),
      zona: zonaDesdeLugar(lugar),
    };
  } catch {
    return { direccion: '', zona: null };
  }
}

/**
 * Detecta la zona del usuario con el GPS.
 * Lanza un Error con mensaje en español si no hay permiso o no se reconoce.
 * @returns {Promise<string>}
 */
export async function detectarMiZona() {
  const permitido = await pedirPermisoUbicacion();
  if (!permitido) {
    throw new Error('No diste permiso de ubicación. Elegí tu zona de la lista.');
  }
  const { latitud, longitud } = await obtenerUbicacionActual();
  const { zona } = await obtenerLugar(latitud, longitud);
  if (!zona) {
    throw new Error('No pudimos reconocer tu zona. Elegila de la lista.');
  }
  return zona;
}
