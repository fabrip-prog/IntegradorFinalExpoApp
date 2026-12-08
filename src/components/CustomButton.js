import { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import Icono from './Icono';
import { theme } from '../theme';
import { toque } from '../utils/haptica';

const VARIANTES = {
  primario: { fondo: theme.colors.accent, texto: theme.colors.onAccent, borde: theme.colors.accent },
  secundario: { fondo: 'transparent', texto: theme.colors.text, borde: theme.colors.borderStrong },
  suave: { fondo: theme.colors.accentSoft, texto: theme.colors.accent, borde: 'transparent' },
  peligro: { fondo: 'transparent', texto: theme.colors.error, borde: theme.colors.errorBorder },
  peligroLleno: { fondo: theme.colors.error, texto: theme.colors.onAccent, borde: theme.colors.error },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Botón base de la app. Al apretarlo se achica apenas (resorte) y vibra suave.
export default function CustomButton({
  titulo,
  onPress,
  variante = 'primario',
  icono,
  deshabilitado = false,
  cargando = false,
  style,
  accessibilityHint,
}) {
  const colores = VARIANTES[variante] || VARIANTES.primario;
  const inactivo = deshabilitado || cargando;
  const escala = useRef(new Animated.Value(1)).current;

  function animar(valor) {
    Animated.spring(escala, { toValue: valor, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  }

  return (
    <AnimatedPressable
      onPress={(e) => {
        toque();
        onPress?.(e);
      }}
      onPressIn={() => animar(0.97)}
      onPressOut={() => animar(1)}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      style={[
        styles.boton,
        { backgroundColor: colores.fondo, borderColor: colores.borde, transform: [{ scale: escala }] },
        inactivo && styles.atenuado,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colores.texto} />
      ) : (
        <View style={styles.fila}>
          {icono ? <Icono nombre={icono} tamano={18} color={colores.texto} /> : null}
          <Text style={[styles.texto, { color: colores.texto }]}>{titulo}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginVertical: 6,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  texto: {
    fontSize: 16,
    fontWeight: '700',
  },
  atenuado: {
    opacity: 0.6,
  },
});
