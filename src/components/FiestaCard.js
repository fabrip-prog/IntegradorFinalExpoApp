import { useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Tipografia';
import Icono from './Icono';
import { colorDeFiesta, fondoDeFiesta, theme } from '../theme';
import { diasQueFaltan, formatearFecha } from '../utils/fechas';

// Tarjeta de fiesta: arriba una franja con el color de la fiesta (o su flyer) y la hora en grande,
// abajo el nombre, la zona y las pastillas de estado.
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function FiestaCard({ fiesta, onPress, nueva = false }) {
  const escala = useRef(new Animated.Value(1)).current;
  if (!fiesta) return null;

  const animar = (valor) =>
    Animated.spring(escala, { toValue: valor, useNativeDriver: true, speed: 40, bounciness: 5 }).start();

  const color = colorDeFiesta(fiesta.color);
  const dias = diasQueFaltan(fiesta.fecha);
  const esFinalizada = dias < 0;

  let textoDias;
  if (esFinalizada) textoDias = 'Finalizada';
  else if (dias === 0) textoDias = 'Hoy';
  else if (dias === 1) textoDias = 'Mañana';
  else textoDias = `En ${dias} días`;

  // formatearFecha devuelve "sáb 25/12 23:30": separamos el día de la hora
  const fechaTexto = formatearFecha(fiesta.fecha);
  const partes = fechaTexto.split(' ');
  const hora = partes.length > 2 ? partes.pop() : '';
  const dia = partes.join(' ');

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => animar(0.98)}
      onPressOut={() => animar(1)}
      accessibilityRole="button"
      accessibilityLabel={`${fiesta.nombre}, ${fechaTexto}${fiesta.zona ? `, ${fiesta.zona}` : ''}. ${textoDias}`}
      style={[styles.tarjeta, { transform: [{ scale: escala }] }]}
    >
      <View style={[styles.franja, { backgroundColor: fondoDeFiesta(fiesta.color) }]}>
        {fiesta.imagenUri ? (
          <>
            <Image source={{ uri: fiesta.imagenUri }} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors />
            <LinearGradient
              colors={[theme.colors.background + '59', theme.colors.background + 'D9']}
              style={StyleSheet.absoluteFill}
            />
          </>
        ) : (
          <View style={styles.ondas} pointerEvents="none">
            <LinearGradient
              colors={[color + '00', color + '1F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {[96, 66, 36].map((r) => (
              <View
                key={r}
                style={[styles.onda, { width: r * 2, height: r * 2, borderRadius: r, right: -r, bottom: -r, borderColor: color + '40' }]}
              />
            ))}
          </View>
        )}
        <View style={styles.filaFranja}>
          {fiesta.tematica ? (
            <View style={styles.pastillaOscura}>
              <Text style={styles.pastillaOscuraTexto} numberOfLines={1}>{fiesta.tematica}</Text>
            </View>
          ) : <View />}
          {fiesta.destacada ? (
            <View style={styles.pastillaOscura}>
              <Icono nombre="star" tamano={13} color={color} />
              <Text style={[styles.pastillaOscuraTexto, { color }]}>Destacada</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.hora, { color: fiesta.imagenUri ? theme.colors.text : color }]}>{hora}</Text>
      </View>

      <View style={styles.contenido}>
        <Text style={styles.nombre} numberOfLines={2}>{fiesta.nombre}</Text>
        <View style={styles.filaDato}>
          <Icono nombre="calendar-outline" tamano={15} color={theme.colors.secondary} />
          <Text style={styles.dato} numberOfLines={1}>
            {dia}
            {fiesta.zona ? ` · ${fiesta.zona}` : ''}
          </Text>
        </View>
        <View style={styles.pastillas}>
          <View style={[styles.pastilla, esFinalizada ? styles.pastillaError : styles.pastillaNeutra]}>
            <Text style={[styles.pastillaTexto, esFinalizada && styles.pastillaTextoError]}>{textoDias}</Text>
          </View>
          {nueva ? (
            <View style={[styles.pastilla, styles.pastillaMenta]}>
              <Text style={[styles.pastillaTexto, styles.pastillaTextoMenta]}>Nueva</Text>
            </View>
          ) : null}
          {fiesta.publicada === false ? (
            <View style={[styles.pastilla, styles.pastillaContorno]}>
              <Text style={styles.pastillaTexto}>Borrador</Text>
            </View>
          ) : null}
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.borderStrong,
    marginBottom: 14,
    overflow: 'hidden',
  },
  franja: {
    height: 104,
    paddingHorizontal: 16,
    paddingVertical: 14,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  ondas: {
    ...StyleSheet.absoluteFillObject,
  },
  onda: {
    position: 'absolute',
    borderWidth: 1.5,
  },
  filaFranja: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  pastillaOscura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 26,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: theme.colors.background,
    maxWidth: '70%',
  },
  pastillaOscuraTexto: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  hora: {
    fontSize: 34,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  contenido: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 6,
  },
  nombre: {
    color: theme.colors.text,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '700',
  },
  filaDato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dato: {
    color: theme.colors.secondary,
    fontSize: 14,
    flex: 1,
  },
  pastillas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  pastilla: {
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    justifyContent: 'center',
  },
  pastillaNeutra: {
    backgroundColor: theme.colors.surface2,
  },
  pastillaError: {
    backgroundColor: theme.colors.errorSoft,
  },
  pastillaMenta: {
    backgroundColor: theme.colors.mintSoft,
  },
  pastillaContorno: {
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
  },
  pastillaTexto: {
    color: theme.colors.textSoft,
    fontSize: 13,
    fontWeight: '600',
  },
  pastillaTextoError: {
    color: theme.colors.error,
  },
  pastillaTextoMenta: {
    color: theme.colors.mint,
  },
});
