import { deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { collection, doc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';
import { cancelarTodosLosRecordatorios } from './recordatorioService';
import { marcarBorrandoCuenta } from './usuarioService';

// Borrado de cuenta desde la app (lo exigen Google Play y la App Store).
// Se borra: perfil, fiestas propias, sus "Voy", los "Voy" del usuario y la cuenta de Firebase Auth.

async function borrarEnLotes(referencias) {
  // Firestore permite hasta 500 operaciones por lote
  for (let i = 0; i < referencias.length; i += 450) {
    const lote = writeBatch(db);
    referencias.slice(i, i + 450).forEach((ref) => lote.delete(ref));
    await lote.commit();
  }
}

async function referencias(coleccion, campo, valor) {
  const snap = await getDocs(query(collection(db, coleccion), where(campo, '==', valor)));
  return snap.docs.map((d) => d.ref);
}

export async function eliminarCuenta(password) {
  const usuario = auth.currentUser;
  if (!usuario) throw Object.assign(new Error('Sin sesión'), { code: 'auth/no-current-user' });

  // Firebase pide haber ingresado hace poco para borrar la cuenta
  const credencial = EmailAuthProvider.credential(usuario.email, password);
  await reauthenticateWithCredential(usuario, credencial);

  const uid = usuario.uid;
  marcarBorrandoCuenta(true);
  try {
    const [misVoy, voyAMisFiestas, misFiestas] = await Promise.all([
      referencias('asistencias', 'userId', uid),
      referencias('asistencias', 'duenioId', uid),
      referencias('fiestas', 'userId', uid),
    ]);
    const todas = [...misVoy, ...voyAMisFiestas, ...misFiestas, doc(db, 'usuarios', uid)];
    const sinRepetir = [...new Map(todas.map((ref) => [ref.path, ref])).values()];
    await borrarEnLotes(sinRepetir);
    await cancelarTodosLosRecordatorios();
    // Al borrar el usuario, onAuthStateChanged lleva solo a la pantalla de ingreso
    await deleteUser(usuario);
  } finally {
    marcarBorrandoCuenta(false);
  }
}
