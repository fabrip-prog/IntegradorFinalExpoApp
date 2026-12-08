import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import { elegirDeGaleria, sacarFoto } from '../services/imageService';
import { theme } from '../theme';

export default function FlyerPicker({ valor, onCambiar, color = theme.colors.accent }) {
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);

  async function elegir(funcion) {
    setError('');
    setProcesando(true);
    try {
      const uri = await funcion();
      if (uri) onCambiar(uri);
    } catch (err) {
      setError(err.message || 'No se pudo cargar la imagen. Probá con otra.');
    } finally {
      setProcesando(false);
    }
  }

  return (
    <View style={styles.contenedor}>
      {valor ? (
        <Image source={{ uri: valor }} style={styles.vistaPrevia} />
      ) : (
        <View style={[styles.vistaPrevia, styles.vacio, { borderColor: color }]}>
          <Text style={styles.vacioTexto}>Sin flyer</Text>
        </View>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {procesando ? (
        <ActivityIndicator color={theme.colors.accent} style={styles.cargando} />
      ) : null}
      <CustomButton
        titulo="Elegir de la galería"
        variante="secundario"
        onPress={() => elegir(elegirDeGaleria)}
        deshabilitado={procesando}
      />
      <CustomButton
        titulo="Sacar foto"
        variante="secundario"
        onPress={() => elegir(sacarFoto)}
        deshabilitado={procesando}
      />
      {valor ? (
        <CustomButton titulo="Quitar flyer" variante="peligro" onPress={() => onCambiar(null)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 8,
  },
  vistaPrevia: {
    width: 160,
    height: 200,
    borderRadius: theme.radius.md,
    alignSelf: 'center',
    marginBottom: 8,
  },
  vacio: {
    borderWidth: 1,
    borderStyle: 'dashed',
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vacioTexto: {
    color: theme.colors.secondary,
  },
  cargando: {
    marginVertical: 8,
  },
  error: {
    color: theme.colors.error,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 6,
  },
});
