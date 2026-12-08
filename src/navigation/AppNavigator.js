import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNavigationContainerRef, DarkTheme, NavigationContainer } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import BienvenidaZonaScreen from '../screens/BienvenidaZonaScreen';
import { marcarAvisoRolVisto, ROLES } from '../services/usuarioService';
import AppStack from './AppStack';
import AuthStack from './AuthStack';
import { theme } from '../theme';

// Cuando el admin cambia el rol, el usuario ve un aviso la próxima vez que entra
function useAvisoCambioDeRol() {
  const { usuario, perfil } = useAuth();
  const { avisar } = useDialogo();
  const avisoRol = perfil?.avisoRol;

  useEffect(() => {
    if (!usuario || !avisoRol) return;
    marcarAvisoRolVisto(usuario.uid).catch(() => {});
    if (avisoRol === ROLES.productor) {
      avisar({
        tipo: 'exito',
        titulo: '¡Ya sos productor!',
        mensaje: 'Ya podés crear fiestas y publicarlas en el calendario desde la pestaña Mis fiestas.',
        textoBoton: '¡Vamos!',
      });
    } else if (avisoRol === ROLES.asistente) {
      avisar({
        tipo: 'info',
        titulo: 'Cambió tu cuenta',
        mensaje: 'Un administrador quitó tu permiso de productor. Podés seguir viendo y anotándote a fiestas.',
      });
    }
  }, [usuario, avisoRol, avisar]);
}

const navegacion = createNavigationContainerRef();

// Al tocar un recordatorio, se abre directo el detalle de esa fiesta
function useAbrirFiestaDesdeNotificacion(hayUsuario) {
  const respuesta = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const fiestaId = respuesta?.notification?.request?.content?.data?.fiestaId;
    if (!hayUsuario || !fiestaId) return undefined;
    // Se espera a que el contenedor de navegación esté listo
    const intento = setInterval(() => {
      if (navegacion.isReady()) {
        clearInterval(intento);
        navegacion.navigate('FiestaDetail', { fiestaId });
        Notifications.clearLastNotificationResponseAsync?.().catch(() => {});
      }
    }, 150);
    const limite = setTimeout(() => clearInterval(intento), 5000);
    return () => {
      clearInterval(intento);
      clearTimeout(limite);
    };
  }, [respuesta, hayUsuario]);
}

export default function AppNavigator() {
  const { usuario, perfil, cargando } = useAuth();
  useAvisoCambioDeRol();
  useAbrirFiestaDesdeNotificacion(Boolean(usuario) && !cargando);

  // Mientras Firebase confirma si hay sesión, no mostramos ninguna pantalla
  if (cargando) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }

  // La primera vez que entra sin zona, se la preguntamos
  const pedirZona = usuario && perfil && !perfil.zona && !perfil.zonaOmitida;
  if (pedirZona) {
    return <BienvenidaZonaScreen />;
  }

  // Con usuario se muestran las pantallas privadas; sin usuario, solo login y registro
  return (
    <NavigationContainer ref={navegacion} theme={temaNavegacion}>
      {usuario ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

// Colores base de React Navigation alineados con theme.js (evita destellos blancos al navegar)
const temaNavegacion = {
  ...DarkTheme,
  fonts: {
    regular: { fontFamily: theme.fonts.regular, fontWeight: '400' },
    medium: { fontFamily: theme.fonts.medium, fontWeight: '500' },
    bold: { fontFamily: theme.fonts.bold, fontWeight: '700' },
    heavy: { fontFamily: theme.fonts.extrabold, fontWeight: '800' },
  },
  colors: {
    ...DarkTheme.colors,
    primary: theme.colors.accent,
    background: theme.colors.background,
    card: theme.colors.background,
    text: theme.colors.text,
    border: theme.colors.border,
    notification: theme.colors.error,
  },
};

const styles = StyleSheet.create({
  cargando: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
