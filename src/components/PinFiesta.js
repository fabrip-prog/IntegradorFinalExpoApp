import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';
import Icono from './Icono';
import { theme } from '../theme';

// Pin propio: un círculo azul noche con borde del color de la fiesta y una notita musical.
// El elegido se agranda y se rellena con el color.
export default function PinFiesta({ coordinate, color, elegido, onPress, accessibilityLabel }) {
  // En Android el pin es una "foto" de la vista: se redibuja solo un momento al cambiar
  const [redibujar, setRedibujar] = useState(true);
  useEffect(() => {
    setRedibujar(true);
    const t = setTimeout(() => setRedibujar(false), 600);
    return () => clearTimeout(t);
  }, [elegido, color]);

  return (
    <Marker
      coordinate={coordinate}
      onPress={onPress}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={redibujar}
      zIndex={elegido ? 10 : 1}
      accessibilityLabel={accessibilityLabel}
    >
      <View style={styles.contenedor}>
        <View
          style={[
            styles.circulo,
            elegido && styles.circuloElegido,
            { borderColor: color, backgroundColor: elegido ? color : theme.colors.background },
          ]}
        >
          <Icono nombre="musical-notes" tamano={elegido ? 18 : 14} color={elegido ? theme.colors.onAccent : color} />
        </View>
        <View style={[styles.punta, { borderTopColor: color }]} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    padding: 2,
  },
  circulo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloElegido: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  punta: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
