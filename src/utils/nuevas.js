import AsyncStorage from '@react-native-async-storage/async-storage';

// Recuerda cuándo fue la última vez que el usuario abrió el calendario,
// para marcar como "Nueva" las fiestas publicadas después.
const CLAVE = 'calendario:ultimaVisita';

export async function leerUltimaVisita() {
  try {
    const valor = await AsyncStorage.getItem(CLAVE);
    return valor ? new Date(Number(valor)) : null;
  } catch {
    return null;
  }
}

export async function guardarVisita() {
  try {
    await AsyncStorage.setItem(CLAVE, String(Date.now()));
  } catch {
    // No es grave: a lo sumo se vuelven a marcar como nuevas
  }
}

export function esNueva(fiesta, ultimaVisita) {
  if (!ultimaVisita) return false;
  const creada = typeof fiesta.creadaEn?.toDate === 'function' ? fiesta.creadaEn.toDate() : null;
  return Boolean(creada && creada.getTime() > ultimaVisita.getTime());
}
