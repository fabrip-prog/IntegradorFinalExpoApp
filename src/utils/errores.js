/**
 * Traduce los errores de Firestore a un mensaje en español para mostrar en pantalla.
 * @param {Error} error
 * @returns {string}
 */
export function mensajeErrorFiesta(error) {
  if (error?.code === 'permission-denied') return 'No tenés permiso para hacer esto.';
  if (error?.code === 'unavailable') return 'No hay conexión. Probá de nuevo.';
  if (error?.code === 'failed-precondition') {
    return 'Falta crear un índice en Firestore. El link para crearlo está en la consola de Expo.';
  }
  return 'Ocurrió un error. Probá de nuevo.';
}
