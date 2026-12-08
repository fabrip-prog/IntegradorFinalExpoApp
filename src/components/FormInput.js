import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from './Tipografia';
import Icono from './Icono';
import { theme } from '../theme';

// Campo de texto con etiqueta, borde lavanda al enfocar, error debajo
// y botón de ojo para ver la contraseña.
export default function FormInput({
  etiqueta,
  value,
  onChangeText,
  error,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  ...resto
}) {
  const [enfocado, setEnfocado] = useState(false);
  const [mostrar, setMostrar] = useState(false);
  const oculto = secureTextEntry && !mostrar;

  return (
    <View style={styles.contenedor}>
      {etiqueta ? <Text style={styles.etiqueta}>{etiqueta}</Text> : null}
      <View>
        <TextInput
          style={[
            styles.input,
            multiline && styles.multilinea,
            secureTextEntry && styles.conOjo,
            enfocado && styles.inputEnfocado,
            error && styles.inputError,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.secondary}
          secureTextEntry={oculto}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          accessibilityLabel={etiqueta || placeholder}
          accessibilityHint={error || undefined}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          {...resto}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setMostrar((v) => !v)}
            style={styles.ojo}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <Icono nombre={mostrar ? 'eye-off-outline' : 'eye-outline'} tamano={20} color={theme.colors.secondary} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 14,
  },
  etiqueta: {
    color: theme.colors.secondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.colors.card,
    color: theme.colors.text,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  conOjo: {
    paddingRight: 48,
  },
  inputEnfocado: {
    borderColor: theme.colors.accentBorder,
    backgroundColor: theme.colors.surface2,
  },
  multilinea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  ojo: {
    position: 'absolute',
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  error: {
    color: theme.colors.error,
    fontSize: 13,
    marginTop: 4,
  },
});
