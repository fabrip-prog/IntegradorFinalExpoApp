import { Linking, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import Icono from './Icono';
import { useDialogo } from '../context/DialogoContext';
import { theme } from '../theme';
import { linkComoLlegar } from '../utils/mapa';

// Versión Web del mapa de solo lectura para el detalle de la fiesta
export default function MapaFiesta({ ubicacion, color = theme.colors.accent }) {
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
      <View style={[styles.marco, { borderColor: color }]}>
        <Icono nombre="location-outline" tamano={28} color={color} />
        <Text style={styles.titulo}>Vista previa de mapa no disponible en Web</Text>
        <Text style={styles.coords}>
          {ubicacion.latitud.toFixed(4)}, {ubicacion.longitud.toFixed(4)}
        </Text>
      </View>
      {ubicacion.direccion ? <Text style={styles.direccion}>{ubicacion.direccion}</Text> : null}
      <CustomButton titulo="Cómo llegar" variante="secundario" onPress={abrirComoLlegar} />
    </View>
  );
}

const styles = StyleSheet.create({
  marco: {
    height: 140,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 6,
  },
  titulo: {
    color: theme.colors.textSoft,
    fontSize: 13,
    textAlign: 'center',
  },
  coords: {
    color: theme.colors.secondary,
    fontSize: 12,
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
