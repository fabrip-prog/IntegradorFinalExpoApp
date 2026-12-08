import {
  collection,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

const COLECCION_USUARIOS = 'usuarios';

// Roles posibles. Todos se registran como asistente; el admin da permiso de productor.
export const ROLES = {
  asistente: 'asistente',
  productor: 'productor',
  admin: 'admin',
};

export const NOMBRE_ROL = {
  asistente: 'Asistente',
  productor: 'Productor',
  admin: 'Administrador',
};

function nombrePorDefecto(email) {
  return String(email || '').split('@')[0];
}

/**
 * Crea el perfil de un usuario recién registrado, siempre como asistente.
 * Usa merge para no pisar nada si el AuthContext ya lo creó.
 */
export function crearPerfil(uid, { email, nombre }) {
  return setDoc(
    doc(db, COLECCION_USUARIOS, uid),
    {
      email,
      nombre: nombre || nombrePorDefecto(email),
      rol: ROLES.asistente,
      zona: null,
      solicitudProductor: false,
      creadoEn: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Cuentas creadas antes de los roles no tienen perfil: se les crea uno de asistente.
 * No escribe el nombre para no pisar el que guarda la pantalla de registro.
 */
export function asegurarPerfil(usuarioFirebase) {
  return setDoc(
    doc(db, COLECCION_USUARIOS, usuarioFirebase.uid),
    {
      email: usuarioFirebase.email,
      rol: ROLES.asistente,
      creadoEn: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Escucha en vivo el perfil del usuario: así, si el admin le cambia el rol,
 * la app se actualiza sola sin volver a iniciar sesión.
 * @returns {Function} función para dejar de escuchar
 */
export function escucharPerfil(uid, alCambiar, alFallar) {
  return onSnapshot(
    doc(db, COLECCION_USUARIOS, uid),
    (snap) => alCambiar(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    alFallar
  );
}

export function actualizarZona(uid, zona) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), { zona });
}

export function actualizarNombre(uid, nombre) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), { nombre: nombre.trim() });
}

export function solicitarSerProductor(uid) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), { solicitudProductor: true });
}

/**
 * Solo para el admin: todos los usuarios, primero los que pidieron ser productores.
 */
export async function obtenerUsuarios() {
  const snapshot = await getDocs(collection(db, COLECCION_USUARIOS));
  const usuarios = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  return usuarios.sort((a, b) => {
    const pendienteA = a.rol === ROLES.asistente && a.solicitudProductor ? 0 : 1;
    const pendienteB = b.rol === ROLES.asistente && b.solicitudProductor ? 0 : 1;
    if (pendienteA !== pendienteB) return pendienteA - pendienteB;
    return String(a.nombre || a.email).localeCompare(String(b.nombre || b.email));
  });
}

/**
 * Solo para el admin: cambia el rol de un usuario y cierra su solicitud.
 */
export function cambiarRol(uid, rol) {
  // avisoRol hace que el usuario vea un aviso la próxima vez que abra la app
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), {
    rol,
    solicitudProductor: false,
    avisoRol: rol,
  });
}

/** El usuario ya vio el aviso de cambio de rol. */
export function marcarAvisoRolVisto(uid) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), { avisoRol: null });
}

/** El usuario prefirió no elegir zona al entrar: no se le vuelve a preguntar. */
export function omitirZona(uid) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), { zonaOmitida: true });
}

/**
 * Solo para el admin: avisa en vivo cuántas solicitudes de productor hay pendientes.
 */
export function escucharSolicitudesPendientes(alCambiar) {
  return onSnapshot(
    query(collection(db, COLECCION_USUARIOS), where('solicitudProductor', '==', true)),
    (snap) => alCambiar(snap.docs.filter((d) => d.data().rol === ROLES.asistente).length),
    () => alCambiar(0)
  );
}

/**
 * Bloquear a un productor: sus fiestas dejan de aparecer en el calendario y el mapa
 * de este usuario. Se guarda en el perfil como { bloqueados: { [uid]: nombre } }.
 */
export function bloquearProductor(uid, productorId, nombre) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), {
    [`bloqueados.${productorId}`]: nombre || 'Productor',
  });
}

export function desbloquearProductor(uid, productorId) {
  return updateDoc(doc(db, COLECCION_USUARIOS, uid), {
    [`bloqueados.${productorId}`]: deleteField(),
  });
}

// Mientras se borra una cuenta, el AuthContext no tiene que volver a crear el perfil
let borrandoCuenta = false;
export function marcarBorrandoCuenta(valor) {
  borrandoCuenta = valor;
}
export function seEstaBorrandoLaCuenta() {
  return borrandoCuenta;
}
