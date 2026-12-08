import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { asegurarPerfil, escucharPerfil, ROLES, seEstaBorrandoLaCuenta } from '../services/usuarioService';

const AuthContext = createContext({
  usuario: null,
  perfil: null,
  rol: null,
  puedePublicar: false,
  esAdmin: false,
  cargando: true,
});

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let dejarDeEscuchar = null;

    // Firebase avisa cada vez que alguien inicia o cierra sesión
    const desuscribir = onAuthStateChanged(auth, (usuarioFirebase) => {
      dejarDeEscuchar?.();
      dejarDeEscuchar = null;
      setUsuario(usuarioFirebase);

      if (!usuarioFirebase) {
        setPerfil(null);
        setCargando(false);
        return;
      }

      // Con sesión, además se escucha su perfil de Firestore para saber el rol
      setCargando(true);
      dejarDeEscuchar = escucharPerfil(
        usuarioFirebase.uid,
        (datos) => {
          if (!datos) {
            if (seEstaBorrandoLaCuenta()) return;
            // Cuenta sin perfil (creada antes de los roles): se crea y el listener vuelve a avisar
            asegurarPerfil(usuarioFirebase).catch(() => setCargando(false));
            return;
          }
          setPerfil(datos);
          setCargando(false);
        },
        () => {
          // Si no se puede leer el perfil, se entra como asistente
          setPerfil(null);
          setCargando(false);
        }
      );
    });

    return () => {
      dejarDeEscuchar?.();
      desuscribir();
    };
  }, []);

  const rol = perfil?.rol || ROLES.asistente;
  const valor = {
    usuario,
    perfil,
    rol,
    puedePublicar: rol === ROLES.productor || rol === ROLES.admin,
    esAdmin: rol === ROLES.admin,
    cargando,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
