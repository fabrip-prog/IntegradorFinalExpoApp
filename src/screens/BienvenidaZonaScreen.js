import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/Tipografia';
import CustomButton from '../components/CustomButton';
import ZonaPicker from '../components/ZonaPicker';
import { useAuth } from '../context/AuthContext';
import { detectarMiZona } from '../services/locationService';
import { actualizarZona, omitirZona } from '../services/usuarioService';
import Icono from '../components/Icono';
import { theme } from '../theme';

// Se muestra una sola vez, al entrar sin zona elegida
export default function BienvenidaZonaScreen() {
  const { usuario, perfil } = useAuth();
  const [zona, setZona] = useState(null);
  const [detectando, setDetectando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  async function detectar() {
    setMensaje('');
    setDetectando(true);
    try {
      setZona(await detectarMiZona());
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setDetectando(false);
    }
  }

  async function guardar() {
    setGuardando(true);
    try {
      // Al guardarse, el AuthContext recibe la zona y la app sigue sola
      await actualizarZona(usuario.uid, zona);
    } catch {
      setMensaje('No se pudo guardar. Probá de nuevo.');
      setGuardando(false);
    }
  }

  async function ahoraNo() {
    try {
      await omitirZona(usuario.uid);
    } catch {
      setMensaje('No se pudo guardar. Probá de nuevo.');
    }
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.contenedor}>
      <Icono nombre="location" tamano={44} color={theme.colors.accent} style={styles.icono} />
      <Text style={styles.titulo}>¡Hola{perfil?.nombre ? `, ${perfil.nombre}` : ''}!</Text>
      <Text style={styles.texto}>
        ¿Dónde salís? Así te mostramos primero las fiestas de tu zona en el calendario y el mapa.
      </Text>

      <CustomButton titulo="Usar mi ubicación" onPress={detectar} cargando={detectando} />
      <Text style={styles.o}>o elegila de la lista</Text>
      <ZonaPicker etiqueta={null} valor={zona} onCambiar={setZona} />

      {mensaje ? <Text style={styles.error}>{mensaje}</Text> : null}

      <CustomButton
        titulo={zona ? `Continuar con ${zona}` : 'Continuar'}
        onPress={guardar}
        deshabilitado={!zona}
        cargando={guardando}
      />
      <CustomButton titulo="Ahora no" variante="secundario" onPress={ahoraNo} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contenedor: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  icono: {
    alignSelf: 'center',
  },
  titulo: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 12,
  },
  texto: {
    color: theme.colors.secondary,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 28,
  },
  o: {
    color: theme.colors.secondary,
    textAlign: 'center',
    marginVertical: 12,
  },
  error: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 8,
  },
});
