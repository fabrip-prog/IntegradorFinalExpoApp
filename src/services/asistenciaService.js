import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { obtenerFiesta } from './fiestaService';

// Cada "Voy" es un documento asistencias/{fiestaId}_{uid}.
// Guarda duenioId (el productor) para que él pueda contar cuántos van.
const COLECCION_ASISTENCIAS = 'asistencias';

function idAsistencia(fiestaId, uid) {
  return `${fiestaId}_${uid}`;
}

export async function estoyAnotado(fiestaId, uid) {
  const snap = await getDoc(doc(db, COLECCION_ASISTENCIAS, idAsistencia(fiestaId, uid)));
  return snap.exists();
}

export function marcarVoy(fiesta, uid) {
  return setDoc(doc(db, COLECCION_ASISTENCIAS, idAsistencia(fiesta.id, uid)), {
    fiestaId: fiesta.id,
    userId: uid,
    duenioId: fiesta.userId,
    fechaFiesta: fiesta.fecha instanceof Date ? Timestamp.fromDate(fiesta.fecha) : null,
    creadaEn: serverTimestamp(),
  });
}

export function quitarVoy(fiestaId, uid) {
  return deleteDoc(doc(db, COLECCION_ASISTENCIAS, idAsistencia(fiestaId, uid)));
}

/**
 * Las fiestas a las que el usuario dijo "Voy", ordenadas por fecha.
 * Si alguna se borró o se despublicó, se saltea.
 */
export async function obtenerMisPlanes(uid) {
  const snapshot = await getDocs(
    query(collection(db, COLECCION_ASISTENCIAS), where('userId', '==', uid))
  );
  const fiestas = await Promise.all(
    snapshot.docs.map((d) => obtenerFiesta(d.data().fiestaId).catch(() => null))
  );
  return fiestas
    .filter(Boolean)
    .sort((a, b) => (a.fecha?.getTime() || 0) - (b.fecha?.getTime() || 0));
}

/**
 * Solo para el productor dueño: cuántas personas marcaron "Voy".
 */
export async function contarAsistentes(fiestaId, duenioId) {
  const consulta = query(
    collection(db, COLECCION_ASISTENCIAS),
    where('fiestaId', '==', fiestaId),
    where('duenioId', '==', duenioId)
  );
  const resultado = await getCountFromServer(consulta);
  return resultado.data().count;
}
