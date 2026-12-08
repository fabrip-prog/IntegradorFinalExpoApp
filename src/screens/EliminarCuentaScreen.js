import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import CustomButton from '../components/CustomButton';
import FormInput from '../components/FormInput';
import Icono from '../components/Icono';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import { traducirErrorAuth } from '../services/authService';
import { eliminarCuenta } from '../services/cuentaService';
import { theme } from '../theme';
import { aviso } from '../utils/haptica';

// Borrado definitivo de la cuenta (requisito de Google Play y App Store)
export default function EliminarCuentaScreen() {
  const { usuario, puedePublicar } = useAuth();
  const { confirmar } = useDialogo();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [borrando, setBorrando] = useState(false);

  const QUE_SE_BORRA = [
    'Tu perfil, tu zona y los productores que bloqueaste',
    'Las fiestas a las que dijiste "Voy" y sus recordatorios',
    ...(puedePublicar ? ['Todas las fiestas que publicaste, con sus flyers y estadísticas'] : []),
    'Tu acceso con el email ' + (usuario?.email || ''),
  ];

  async function confirmarBorrado() {
    setError('');
    if (!password) {
      setError('Ingresá tu contraseña para confirmar.');
      return;
    }
    aviso();
    const ok = await confirmar({
      titulo: '¿Eliminar tu cuenta?',
      mensaje: 'Se borra todo de forma definitiva y no se puede recuperar.',
      textoConfirmar: 'Eliminar',
      peligro: true,
    });
    if (!ok) return;

    setBorrando(true);
    try {
      await eliminarCuenta(password);
      // Al borrarse la cuenta, la app vuelve sola a la pantalla de ingreso
    } catch (err) {
      setBorrando(false);
      setError(
        err?.code?.startsWith('auth/')
          ? traducirErrorAuth(err.code)
          : 'No pudimos borrar todo. Revisá tu conexión y probá de nuevo.'
      );
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <View style={styles.circulo}>
          <Icono nombre="trash-outline" tamano={32} color={theme.colors.error} />
        </View>
        <Text style={styles.titulo}>Eliminar cuenta</Text>
        <Text style={styles.texto}>Esto es lo que se borra para siempre:</Text>

        <View style={styles.tarjeta}>
          {QUE_SE_BORRA.map((item) => (
            <View key={item} style={styles.item}>
              <Icono nombre="close-circle-outline" tamano={18} color={theme.colors.error} />
              <Text style={styles.itemTexto}>{item}</Text>
            </View>
          ))}
        </View>

        <FormInput
          etiqueta="Tu contraseña"
          value={password}
          onChangeText={setPassword}
          placeholder="Para confirmar que sos vos"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          error={error}
        />

        <CustomButton titulo="Eliminar mi cuenta" variante="peligroLleno" onPress={confirmarBorrado} cargando={borrando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contenedor: {
    padding: 24,
    paddingBottom: 48,
  },
  circulo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 8,
  },
  titulo: {
    ...theme.type.subtitulo,
    color: theme.colors.text,
    textAlign: 'center',
    marginTop: 14,
  },
  texto: {
    ...theme.type.cuerpo,
    color: theme.colors.secondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  tarjeta: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 16,
    gap: 12,
    marginBottom: 24,
  },
  item: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  itemTexto: {
    flex: 1,
    color: theme.colors.textSoft,
    fontSize: 15,
    lineHeight: 20,
  },
});
