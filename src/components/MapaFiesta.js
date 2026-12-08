import { Linking, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import MapView from 'react-native-maps';
import PinFiesta from './PinFiesta';
import CustomButton from './CustomButton';
import { useDialogo } from '../context/DialogoContext';
import { theme } from '../theme';
import { ESTILO_MAPA, linkComoLlegar, regionDesdeUbicacion } from '../utils/mapa';

// Mapa chico, de solo lectura, para el detalle de la fiesta
export default function MapaFiesta({ ubicacion, color = theme.colors.accent, nombre }) {
  const { avisar } = useDialogo();

  if (!ubicacion) {
    return <Text style={styles.vacio}>Sin ubicación cargada.</Text>;
  }

  function abrirComoLlegar() {
    Linking.openURL(linkComoLlegar(ubicacion)).catch(() => {
      avisar({ titulo: 'No se pudo abrir el mapa', mensaje: 'Probá de nuevo más tarde.' });
    });
  }

  return (
    <View>
      <View style={styles.marco} pointerEvents="none">
        <MapView
          style={styles.mapa}
          initialRegion={regionDesdeUbicacion(ubicacion, 0.01)}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          customMapStyle={ESTILO_MAPA}
          userInterfaceStyle="dark"
          toolbarEnabled={false}
          showsPointsOfInterest={false}
        >
          <PinFiesta
            coordinate={{ latitude: ubicacion.latitud, longitude: ubicacion.longitud }}
            color={color}
            elegido
            accessibilityLabel={nombre}
          />
        </MapView>
      </View>
      {ubicacion.direccion ? <Text style={styles.direccion}>{ubicacion.direccion}</Text> : null}
      <CustomButton titulo="Cómo llegar" variante="secundario" onPress={abrirComoLlegar} />
    </View>
  );
}

const styles = StyleSheet.create({
  marco: {
    borderRadius: theme.radius.md,
    overflow: 'hidden',
  },
  mapa: {
    height: 180,
  },
  direccion: {
    color: theme.colors.text,
    fontSize: 14,
    marginTop: 8,
  },
  vacio: {
    color: theme.colors.secondary,
    fontSize: 14,
  },
});
