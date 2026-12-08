import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import Aparecer from '../components/Aparecer';
import CustomButton from '../components/CustomButton';
import FondoDegradado from '../components/FondoDegradado';
import FormInput from '../components/FormInput';
import Marca from '../components/Marca';
import { useDialogo } from '../context/DialogoContext';
import { iniciarSesion, recuperarContrasena, traducirErrorAuth } from '../services/authService';
import { theme } from '../theme';

export default function LoginScreen({ navigation }) {
  const { avisar } = useDialogo();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(false);
  const [recuperando, setRecuperando] = useState(false);

  function validar() {
    const nuevosErrores = {};
    if (!email.includes('@')) nuevosErrores.email = 'Ingresá un email válido.';
    if (!password) nuevosErrores.password = 'Ingresá tu contraseña.';
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarLogin() {
    setErrorGeneral('');
    if (!validar()) return;
    setCargando(true);
    try {
      await iniciarSesion(email, password);
      // No hace falta navegar: AppNavigator cambia solo al AppStack
    } catch (error) {
      setErrorGeneral(traducirErrorAuth(error.code));
      setCargando(false);
    }
  }

  async function olvideMiContrasena() {
    setErrorGeneral('');
    if (!email.includes('@')) {
      setErrores({ email: 'Escribí tu email y tocá de nuevo "¿Olvidaste tu contraseña?".' });
      return;
    }
    setRecuperando(true);
    try {
      await recuperarContrasena(email);
    } catch (error) {
      // Si el email no existe no lo decimos, para no revelar qué cuentas hay
      if (error.code !== 'auth/user-not-found') {
        setErrorGeneral(traducirErrorAuth(error.code));
        setRecuperando(false);
        return;
      }
    }
    setRecuperando(false);
    avisar({
      tipo: 'exito',
      titulo: 'Revisá tu email',
      mensaje: `Si ${email.trim()} tiene una cuenta, te mandamos un link para elegir una contraseña nueva. Mirá también en spam.`,
    });
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FondoDegradado />
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <Aparecer>
          <Marca tamano={76} />
          <Text style={styles.subtitulo}>Las fiestas de tu zona, en un solo lugar</Text>
        </Aparecer>

        <Aparecer retraso={120}>
          <FormInput
            etiqueta="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="tu@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            error={errores.email}
          />
          <FormInput
            etiqueta="Contraseña"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            error={errores.password}
            onSubmitEditing={manejarLogin}
            returnKeyType="go"
          />

          <Pressable
            onPress={olvideMiContrasena}
            disabled={recuperando}
            style={styles.olvide}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.olvideTexto}>{recuperando ? 'Enviando…' : '¿Olvidaste tu contraseña?'}</Text>
          </Pressable>

          {errorGeneral ? (
            <Text style={styles.errorGeneral} accessibilityLiveRegion="polite">
              {errorGeneral}
            </Text>
          ) : null}

          <CustomButton titulo="Ingresar" onPress={manejarLogin} cargando={cargando} />
        </Aparecer>

        <View style={styles.pie}>
          <Pressable onPress={() => navigation.navigate('Registro')} style={styles.link} accessibilityRole="link" hitSlop={8}>
            <Text style={styles.linkTexto}>
              ¿No tenés cuenta? <Text style={styles.linkDestacado}>Registrate</Text>
            </Text>
          </Pressable>
        </View>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 72,
  },
  subtitulo: {
    ...theme.type.cuerpo,
    color: theme.colors.secondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 36,
  },
  olvide: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 12,
  },
  olvideTexto: {
    color: theme.colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  errorGeneral: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 8,
  },
  pie: {
    marginTop: 20,
  },
  link: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkTexto: {
    color: theme.colors.secondary,
  },
  linkDestacado: {
    color: theme.colors.accent,
    fontWeight: 'bold',
  },
});
