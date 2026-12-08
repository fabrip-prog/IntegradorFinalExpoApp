import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
} from '@expo-google-fonts/figtree';
import ErrorBoundary from './src/components/ErrorBoundary';
import { Text } from './src/components/Tipografia';
import { AuthProvider } from './src/context/AuthContext';
import { DialogoProvider } from './src/context/DialogoContext';
import { configuracionCompleta } from './src/firebase/firebase';
import AppNavigator from './src/navigation/AppNavigator';
import { theme } from './src/theme';

// El splash (ícono sobre azul noche) queda visible hasta que carga la tipografía
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions?.({ duration: 250, fade: true });

export default function App() {
  const [fuentesListas, errorFuentes] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
  });
  // Si las fuentes fallan, la app sigue con la del sistema en lugar de quedar trabada
  const lista = fuentesListas || Boolean(errorFuentes);

  useEffect(() => {
    if (lista) SplashScreen.hideAsync().catch(() => {});
  }, [lista]);

  if (!lista) return null;

  if (!configuracionCompleta) {
    return <FaltaConfiguracion />;
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <DialogoProvider>
            <AppNavigator />
            <StatusBar style="light" />
          </DialogoProvider>
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

// Aviso para el desarrollador: pasa cuando se compila sin las variables de Firebase
function FaltaConfiguracion() {
  return (
    <View style={styles.centrado}>
      <Text style={styles.titulo}>Falta la configuración</Text>
      <Text style={styles.texto}>
        No se encontraron las variables EXPO_PUBLIC_FIREBASE_*. Completá el archivo .env (o las
        variables del entorno en EAS) y volvé a compilar.
      </Text>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  titulo: {
    ...theme.type.subtitulo,
    color: theme.colors.text,
    textAlign: 'center',
  },
  texto: {
    ...theme.type.cuerpo,
    color: theme.colors.secondary,
    textAlign: 'center',
    marginTop: 8,
  },
});
