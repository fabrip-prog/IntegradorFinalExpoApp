import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import Icono from './Icono';
import {
  obtenerLugar,
  obtenerUbicacionActual,
  pedirPermisoUbicacion,
} from '../services/locationService';
import { theme } from '../theme';

// Versión Web del selector de ubicación: permite usar GPS del navegador
export default function UbicacionPicker({ valor, onCambiar, color = theme.colors.accent }) {
  const [buscando, setBuscando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  async function usarMiUbicacion() {
    setMensaje('');
    setBuscando(true);
    try {
      const permitido = await pedirPermisoUbicacion();
      if (!permitido) {
        setMensaje('No diste permiso de ubicación en el navegador.');
        return;
      }
      const { latitud, longitud } = await obtenerUbicacionActual();
      onCambiar({ latitud, longitud, direccion: '', zona: null });
      const { direccion, zona } = await obtenerLugar(latitud, longitud);
      onCambiar({ latitud, longitud, direccion, zona });
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setBuscando(false);
    }
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.mapaPlaceholder}>
        <Icono nombre="map-outline" tamano={28} color={color} />
        <Text style={styles.ayuda}>
          El mapa interactivo está disponible en la app móvil. En Web podés usar tu ubicación actual.
        </Text>
      </View>

      {valor ? (
        <Text style={styles.direccion}>
          {valor.direccion || `Ubicación marcada (${valor.latitud.toFixed(4)}, ${valor.longitud.toFixed(4)})`}
        </Text>
      ) : (
        <Text style={styles.sinUbicacion}>Todavía no marcaste una ubicación.</Text>
      )}

      {mensaje ? <Text style={styles.error}>{mensaje}</Text> : null}

      {buscando ? (
        <ActivityIndicator color={theme.colors.accent} style={styles.cargando} />
      ) : (
        <CustomButton titulo="Usar mi ubicación" variante="secundario" onPress={usarMiUbicacion} />
      )}
      {valor ? (
        <CustomButton titulo="Quitar ubicación" variante="peligro" onPress={() => onCambiar(null)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 8,
  },
  mapaPlaceholder: {
    height: 140,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  ayuda: {
    color: theme.colors.secondary,
    fontSize: 13,
    textAlign: 'center',
  },
  direccion: {
    color: theme.colors.text,
    fontSize: 14,
    marginTop: 8,
  },
  sinUbicacion: {
    color: theme.colors.secondary,
    fontSize: 14,
    marginTop: 8,
  },
  error: {
    color: theme.colors.error,
    fontSize: 13,
    marginTop: 6,
  },
  cargando: {
    marginVertical: 14,
  },
});
