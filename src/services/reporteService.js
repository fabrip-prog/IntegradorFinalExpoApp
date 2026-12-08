import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

const COLECCION_REPORTES = 'reportes';

export const MOTIVOS_REPORTE = [
  'Información falsa o engañosa',
  'Contenido inapropiado',
  'La fiesta ya no se hace',
  'Spam',
  'Otro',
];

export function reportarFiesta(fiesta, uid, motivo) {
  return addDoc(collection(db, COLECCION_REPORTES), {
    fiestaId: fiesta.id,
    fiestaNombre: fiesta.nombre,
    userId: uid,
    motivo,
    creadoEn: serverTimestamp(),
  });
}

// Solo para el admin
export async function obtenerReportes() {
  const snapshot = await getDocs(
    query(collection(db, COLECCION_REPORTES), orderBy('creadoEn', 'desc'))
  );
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Solo para el admin: avisa cuántos reportes hay sin resolver
export function escucharCantidadReportes(alCambiar) {
  return onSnapshot(
    collection(db, COLECCION_REPORTES),
    (snap) => alCambiar(snap.size),
    () => alCambiar(0)
  );
}

export function descartarReporte(reporteId) {
  return deleteDoc(doc(db, COLECCION_REPORTES, reporteId));
}

/**
 * Solo para el admin: saca la fiesta del calendario sin borrarla y cierra el reporte.
 */
export async function despublicarPorReporte(reporte) {
  await updateDoc(doc(db, 'fiestas', reporte.fiestaId), { publicada: false, moderada: true });
  await deleteDoc(doc(db, COLECCION_REPORTES, reporte.id));
}
