import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import Aparecer from '../components/Aparecer';
import CustomButton from '../components/CustomButton';
import FondoDegradado from '../components/FondoDegradado';
import FormInput from '../components/FormInput';
import Icono from '../components/Icono';
import Marca from '../components/Marca';
import { registrarUsuario, traducirErrorAuth } from '../services/authService';
import { theme } from '../theme';

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(false);
  const [acepta, setAcepta] = useState(false);

  function validar() {
    const nuevosErrores = {};
    if (!nombre.trim()) nuevosErrores.nombre = 'Ingresá tu nombre.';
    if (!email.includes('@')) nuevosErrores.email = 'Ingresá un email válido.';
    if (password.length < 8) nuevosErrores.password = 'Mínimo 8 caracteres.';
    if (confirmacion !== password) nuevosErrores.confirmacion = 'Las contraseñas no coinciden.';
    if (!acepta) nuevosErrores.acepta = 'Para crear la cuenta tenés que aceptar los términos.';
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarRegistro() {
    setErrorGeneral('');
    if (!validar()) return;
    setCargando(true);
    try {
      // Al registrarse, Firebase deja la sesión iniciada y entra directo a la app
      await registrarUsuario(nombre, email, password);
    } catch (error) {
      setErrorGeneral(traducirErrorAuth(error.code));
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FondoDegradado color={theme.colors.mint} />
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <Aparecer>
          <Marca tamano={56} conNombre={false} />
          <Text style={styles.titulo}>Crear cuenta</Text>
          <Text style={styles.subtitulo}>Registrate para ver las fiestas de tu zona</Text>
        </Aparecer>

        <FormInput
          etiqueta="Nombre"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Cómo querés que te vean"
          autoComplete="name"
          textContentType="name"
          error={errores.nombre}
        />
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
          placeholder="Mínimo 8 caracteres"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          error={errores.password}
        />
        <FormInput
          etiqueta="Repetir contraseña"
          value={confirmacion}
          onChangeText={setConfirmacion}
          placeholder="Repetí la contraseña"
          secureTextEntry
          autoCapitalize="none"
          error={errores.confirmacion}
        />

        <Pressable
          onPress={() => setAcepta((v) => !v)}
          style={styles.acepto}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: acepta }}
        >
          <View style={[styles.casilla, acepta && styles.casillaMarcada]}>
            {acepta ? <Icono nombre="checkmark" tamano={16} color={theme.colors.onAccent} /> : null}
          </View>
          <Text style={styles.aceptoTexto}>
            Soy mayor de 18 años y acepto los{' '}
            <Text style={styles.linkDestacado} onPress={() => navigation.navigate('Legal', { documento: 'terminos' })}>
              Términos
            </Text>{' '}
            y la{' '}
            <Text style={styles.linkDestacado} onPress={() => navigation.navigate('Legal', { documento: 'privacidad' })}>
              Política de privacidad
            </Text>
            .
          </Text>
        </Pressable>
        {errores.acepta ? <Text style={styles.errorAcepta}>{errores.acepta}</Text> : null}

        {errorGeneral ? <Text style={styles.errorGeneral}>{errorGeneral}</Text> : null}

        <CustomButton titulo="Registrarme" onPress={manejarRegistro} cargando={cargando} />

        <Pressable onPress={() => navigation.goBack()} style={styles.link}>
          <Text style={styles.linkTexto}>
            ¿Ya tenés cuenta? <Text style={styles.linkDestacado}>Ingresá</Text>
          </Text>
        </Pressable>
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
    paddingTop: 56,
  },
  titulo: {
    ...theme.type.titulo,
    color: theme.colors.text,
    textAlign: 'center',
    marginTop: 16,
  },
  acepto: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  casilla: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: theme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  casillaMarcada: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  aceptoTexto: {
    flex: 1,
    color: theme.colors.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  errorAcepta: {
    color: theme.colors.error,
    fontSize: 13,
    marginBottom: 8,
  },
  subtitulo: {
    color: theme.colors.secondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 32,
  },
  errorGeneral: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 8,
  },
  link: {
    marginTop: 16,
    alignItems: 'center',
  },
  linkTexto: {
    color: theme.colors.secondary,
  },
  linkDestacado: {
    color: theme.colors.accent,
    fontWeight: 'bold',
  },
});
