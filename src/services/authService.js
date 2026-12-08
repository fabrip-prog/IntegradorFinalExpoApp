import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { cancelarTodosLosRecordatorios } from './recordatorioService';
import { crearPerfil } from './usuarioService';

// Crea la cuenta y su perfil en Firestore. Todos arrancan como asistentes.
export async function registrarUsuario(nombre, email, password) {
  const credencial = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await crearPerfil(credencial.user.uid, { email: email.trim(), nombre: nombre.trim() });
  return credencial;
}

export function iniciarSesion(email, password) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function cerrarSesion() {
  // Los recordatorios son de este celular: no deben quedarle a la próxima cuenta que entre
  await cancelarTodosLosRecordatorios();
  return signOut(auth);
}

// Manda el mail de Firebase para elegir una contraseña nueva
export function recuperarContrasena(email) {
  auth.languageCode = 'es';
  return sendPasswordResetEmail(auth, email.trim());
}

const MENSAJES_ERROR = {
  'auth/invalid-email': 'El email no es válido.',
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/wrong-password': 'Email o contraseña incorrectos.',
  'auth/user-not-found': 'Email o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese email.',
  'auth/weak-password': 'La contraseña es muy débil. Usá al menos 8 caracteres.',
  'auth/network-request-failed': 'No hay conexión a internet. Probá de nuevo.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá un momento y probá de nuevo.',
  'auth/missing-email': 'Ingresá tu email.',
  'auth/missing-password': 'Ingresá tu contraseña.',
  'auth/requires-recent-login': 'Por seguridad, volvé a ingresar tu contraseña.',
  'auth/user-disabled': 'Esta cuenta fue deshabilitada. Escribinos si creés que es un error.',
};

export function traducirErrorAuth(code) {
  return MENSAJES_ERROR[code] || 'Ocurrió un error inesperado. Probá de nuevo.';
}
