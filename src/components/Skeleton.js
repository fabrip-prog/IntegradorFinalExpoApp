import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { theme } from '../theme';

// Bloque gris que "respira" mientras carga el contenido real
export function BloqueSkeleton({ style }) {
  const opacidad = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animacion = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidad, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacidad, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    animacion.start();
    return () => animacion.stop();
  }, [opacidad]);

  return <Animated.View style={[styles.bloque, style, { opacity: opacidad }]} />;
}

// Imita la forma de una FiestaCard
export function TarjetaSkeleton() {
  return (
    <View style={styles.tarjeta}>
      <BloqueSkeleton style={styles.franja} />
      <View style={styles.contenido}>
        <BloqueSkeleton style={styles.lineaTitulo} />
        <BloqueSkeleton style={styles.lineaCorta} />
        <View style={styles.filaInferior}>
          <BloqueSkeleton style={styles.lineaFecha} />
          <BloqueSkeleton style={styles.badge} />
        </View>
      </View>
    </View>
  );
}

export function ListaSkeleton({ cantidad = 3 }) {
  return (
    <View>
      {Array.from({ length: cantidad }).map((_, i) => (
        <TarjetaSkeleton key={`skeleton-${i}`} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: {
    backgroundColor: theme.colors.border,
    borderRadius: 6,
  },
  tarjeta: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  franja: {
    width: 6,
    borderRadius: 0,
  },
  contenido: {
    flex: 1,
    padding: 16,
  },
  lineaTitulo: {
    height: 18,
    width: '65%',
    marginBottom: 10,
  },
  lineaCorta: {
    height: 12,
    width: '40%',
    marginBottom: 16,
  },
  filaInferior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  lineaFecha: {
    height: 14,
    width: '35%',
  },
  badge: {
    height: 18,
    width: 70,
    borderRadius: 6,
  },
});
