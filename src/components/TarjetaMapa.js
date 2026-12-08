import { useEffect, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import Icono from './Icono';
import { colorDeFiesta, fondoDeFiesta, theme } from '../theme';
import { diasQueFaltan, formatearFecha } from '../utils/fechas';
import { toque } from '../utils/haptica';

function textoDias(fecha) {
  const dias = diasQueFaltan(fecha);
  if (dias <= 0) return 'Hoy';
  if (dias === 1) return 'Mañana';
  return `En ${dias} días`;
}

// Tarjeta que sube desde abajo al tocar un pin del mapa (reemplaza al globo blanco de Google)
export default function TarjetaMapa({ fiesta, onVer, onCerrar }) {
  const entrada = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!fiesta) return;
    toque();
    entrada.setValue(0);
    Animated.spring(entrada, { toValue: 1, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
  }, [fiesta, entrada]);

  if (!fiesta) return null;
  const color = colorDeFiesta(fiesta.color);

  return (
    <Animated.View
      style={[
        styles.envoltorio,
        {
          opacity: entrada,
          transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
        },
      ]}
    >
      <Pressable
        onPress={onVer}
        accessibilityRole="button"
        accessibilityLabel={`${fiesta.nombre}, ${formatearFecha(fiesta.fecha)}. Ver detalle`}
        style={({ pressed }) => [styles.tarjeta, pressed && styles.presionada]}
      >
        <View style={[styles.miniatura, { backgroundColor: fondoDeFiesta(fiesta.color) }]}>
          {fiesta.imagenUri ? (
            <Image source={{ uri: fiesta.imagenUri }} style={StyleSheet.absoluteFill} />
          ) : (
            <Icono nombre="musical-notes" tamano={26} color={color} />
          )}
        </View>

        <View style={styles.textos}>
          <View style={[styles.pastilla, { backgroundColor: fondoDeFiesta(fiesta.color) }]}>
            <Text style={[styles.pastillaTexto, { color }]}>{textoDias(fiesta.fecha)}</Text>
          </View>
          <Text style={styles.nombre} numberOfLines={1}>
            {fiesta.nombre}
          </Text>
          <View style={styles.fila}>
            <Icono nombre="time-outline" tamano={14} color={theme.colors.secondary} />
            <Text style={styles.dato} numberOfLines={1}>
              {formatearFecha(fiesta.fecha)}
            </Text>
          </View>
          {fiesta.ubicacion?.direccion ? (
            <View style={styles.fila}>
              <Icono nombre="location-outline" tamano={14} color={theme.colors.secondary} />
              <Text style={styles.dato} numberOfLines={1}>
                {fiesta.ubicacion.direccion}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={[styles.flecha, { backgroundColor: color }]}>
          <Icono nombre="arrow-forward" tamano={18} color={theme.colors.onAccent} />
        </View>
      </Pressable>

      <Pressable
        onPress={onCerrar}
        hitSlop={10}
        style={styles.cerrar}
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
      >
        <Icono nombre="close" tamano={16} color={theme.colors.text} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  envoltorio: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  presionada: {
    backgroundColor: theme.colors.surface2,
  },
  miniatura: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
    gap: 3,
  },
  pastilla: {
    alignSelf: 'flex-start',
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    justifyContent: 'center',
  },
  pastillaTexto: {
    fontSize: 12,
    fontWeight: '700',
  },
  nombre: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dato: {
    flex: 1,
    color: theme.colors.secondary,
    fontSize: 13,
  },
  flecha: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cerrar: {
    position: 'absolute',
    top: -10,
    right: -6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.surface3,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
