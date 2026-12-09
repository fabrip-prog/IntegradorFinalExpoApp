import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import { useFocusEffect } from '@react-navigation/native';
import CustomButton from '../components/CustomButton';
import FiltroZona from '../components/FiltroZona';
import Icono from '../components/Icono';
import TarjetaMapa from '../components/TarjetaMapa';
import { useAuth } from '../context/AuthContext';
import { obtenerFiestasPublicadas } from '../services/fiestaService';
import { colorDeFiesta, theme } from '../theme';
import { mensajeErrorFiesta } from '../utils/errores';
import { sinBloqueados } from '../utils/filtrosFiestas';

// Versión Web de MapaScreen: lista las próximas fiestas con ubicación
export default function MapaScreen({ navigation }) {
  const { perfil } = useAuth();
  const miZona = perfil?.zona || null;
  const [soloMiZona, setSoloMiZona] = useState(Boolean(miZona));

  useEffect(() => {
    setSoloMiZona(Boolean(miZona));
  }, [miZona]);

  const zonaFiltro = soloMiZona ? miZona : null;

  const [fiestas, setFiestas] = useState([]);
  const [elegida, setElegida] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    try {
      const todas = await obtenerFiestasPublicadas({ zona: zonaFiltro, desde: new Date() });
      const conUbicacion = sinBloqueados(todas, perfil?.bloqueados).filter((f) => f.ubicacion?.latitud != null);
      setFiestas(conUbicacion);
      setElegida((actual) => conUbicacion.find((f) => f.id === actual?.id) || null);
    } catch (err) {
      setError(mensajeErrorFiesta(err));
    } finally {
      setCargando(false);
    }
  }, [zonaFiltro, perfil?.bloqueados]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  if (error) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <CustomButton titulo="Reintentar" variante="secundario" onPress={cargar} />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <View style={styles.cabecera}>
        <FiltroZona
          zona={miZona}
          soloMiZona={soloMiZona}
          onCambiar={(valor) => {
            setCargando(true);
            setSoloMiZona(valor);
          }}
        />
        <Text style={styles.subtituloWeb}>
          El mapa interactivo está disponible en la app móvil. Tocá una fiesta para ver su tarjeta.
        </Text>
      </View>

      {cargando ? (
        <View style={styles.aviso}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      ) : fiestas.length === 0 ? (
        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>
            No hay próximas fiestas publicadas con ubicación en esta zona.
          </Text>
        </View>
      ) : (
        <FlatList
          data={fiestas}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => {
            const color = colorDeFiesta(item.color);
            const seleccionada = elegida?.id === item.id;
            return (
              <Pressable
                style={[styles.item, seleccionada && { borderColor: color }]}
                onPress={() => setElegida(item)}
              >
                <View style={[styles.punto, { backgroundColor: color }]} />
                <View style={styles.info}>
                  <Text style={styles.nombre}>{item.nombre}</Text>
                  <Text style={styles.direccion}>
                    {item.ubicacion?.direccion ||
                      `${item.ubicacion.latitud.toFixed(4)}, ${item.ubicacion.longitud.toFixed(4)}`}
                  </Text>
                </View>
                <Icono nombre="chevron-forward" tamano={18} color={theme.colors.secondary} />
              </Pressable>
            );
          }}
        />
      )}

      <TarjetaMapa
        fiesta={elegida}
        onVer={() => navigation.navigate('FiestaDetail', { fiestaId: elegida.id })}
        onCerrar={() => setElegida(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centrado: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  error: {
    color: theme.colors.error,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  cabecera: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  subtituloWeb: {
    color: theme.colors.secondary,
    fontSize: 13,
  },
  aviso: {
    margin: 16,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 16,
    alignItems: 'center',
  },
  avisoTexto: {
    color: theme.colors.text,
    textAlign: 'center',
  },
  lista: {
    padding: 16,
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    gap: 12,
  },
  punto: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  info: {
    flex: 1,
  },
  nombre: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  direccion: {
    color: theme.colors.secondary,
    fontSize: 13,
    marginTop: 2,
  },
});
