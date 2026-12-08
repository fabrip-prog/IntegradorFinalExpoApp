import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import { useFocusEffect } from '@react-navigation/native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import CustomButton from '../components/CustomButton';
import FiltroZona from '../components/FiltroZona';
import PinFiesta from '../components/PinFiesta';
import TarjetaMapa from '../components/TarjetaMapa';
import { useAuth } from '../context/AuthContext';
import { obtenerFiestasPublicadas } from '../services/fiestaService';
import { obtenerUbicacionActual, pedirPermisoUbicacion } from '../services/locationService';
import { colorDeFiesta, theme } from '../theme';
import { mensajeErrorFiesta } from '../utils/errores';
import { sinBloqueados } from '../utils/filtrosFiestas';
import { ESTILO_MAPA, REGION_INICIAL, regionDesdeUbicacion, regionQueContiene } from '../utils/mapa';

// Mapa con las próximas fiestas publicadas que tengan ubicación
export default function MapaScreen({ navigation }) {
  const { perfil } = useAuth();
  const miZona = perfil?.zona || null;
  const mapaRef = useRef(null);
  const [soloMiZona, setSoloMiZona] = useState(Boolean(miZona));

  useEffect(() => {
    setSoloMiZona(Boolean(miZona));
  }, [miZona]);

  const zonaFiltro = soloMiZona ? miZona : null;

  const [fiestas, setFiestas] = useState([]);
  const [elegida, setElegida] = useState(null);
  const [miUbicacion, setMiUbicacion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    try {
      const todas = await obtenerFiestasPublicadas({ zona: zonaFiltro, desde: new Date() });
      const conUbicacion = sinBloqueados(todas, perfil?.bloqueados).filter((f) => f.ubicacion?.latitud != null);
      setFiestas(conUbicacion);
      setElegida((actual) => conUbicacion.find((f) => f.id === actual?.id) || null);

      // Si el usuario da permiso, el mapa se centra en él; si no, en sus fiestas
      let centro = null;
      try {
        if (await pedirPermisoUbicacion()) {
          centro = await obtenerUbicacionActual();
          setMiUbicacion(centro);
        }
      } catch {
        // Sin GPS igual se muestra el mapa con las fiestas
      }

      const region = centro
        ? regionDesdeUbicacion(centro, 0.1)
        : regionQueContiene(conUbicacion.map((f) => f.ubicacion));
      if (region) mapaRef.current?.animateToRegion(region, 500);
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
      <MapView
        ref={mapaRef}
        style={styles.flex}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        customMapStyle={ESTILO_MAPA}
        userInterfaceStyle="dark"
        initialRegion={REGION_INICIAL}
        showsUserLocation={Boolean(miUbicacion)}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        showsPointsOfInterest={false}
        onPress={(e) => {
          // Tocar el mapa (no un pin) cierra la tarjeta
          if (e.nativeEvent.action !== 'marker-press') setElegida(null);
        }}
      >
        {fiestas.map((fiesta) => (
          <PinFiesta
            key={fiesta.id}
            coordinate={{ latitude: fiesta.ubicacion.latitud, longitude: fiesta.ubicacion.longitud }}
            color={colorDeFiesta(fiesta.color)}
            elegido={elegida?.id === fiesta.id}
            accessibilityLabel={fiesta.nombre}
            onPress={(e) => {
              e?.stopPropagation?.();
              setElegida(fiesta);
              mapaRef.current?.animateCamera?.(
                { center: { latitude: fiesta.ubicacion.latitud, longitude: fiesta.ubicacion.longitud } },
                { duration: 350 }
              );
            }}
          />
        ))}
      </MapView>

      <View style={styles.filtro}>
        <FiltroZona
          zona={miZona}
          soloMiZona={soloMiZona}
          onCambiar={(valor) => {
            setCargando(true);
            setSoloMiZona(valor);
          }}
        />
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
      ) : null}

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
  filtro: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
  },
  aviso: {
    position: 'absolute',
    top: 72,
    left: 16,
    right: 16,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 12,
    alignItems: 'center',
  },
  avisoTexto: {
    color: theme.colors.text,
    textAlign: 'center',
  },
});
