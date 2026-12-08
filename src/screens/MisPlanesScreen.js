import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/Tipografia';
import { useFocusEffect } from '@react-navigation/native';
import Aparecer from '../components/Aparecer';
import CustomButton from '../components/CustomButton';
import EstadoVacio from '../components/EstadoVacio';
import FiestaCard from '../components/FiestaCard';
import { ListaSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { obtenerMisPlanes } from '../services/asistenciaService';
import { theme } from '../theme';
import { mensajeErrorFiesta } from '../utils/errores';
import { diasQueFaltan } from '../utils/fechas';

// Las fiestas a las que el usuario dijo "Voy"
export default function MisPlanesScreen({ navigation }) {
  const { usuario } = useAuth();
  const [fiestas, setFiestas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setError('');
    try {
      setFiestas(await obtenerMisPlanes(usuario.uid));
    } catch (err) {
      setError(mensajeErrorFiesta(err));
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, [usuario.uid]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const proximas = fiestas.filter((f) => diasQueFaltan(f.fecha) >= 0);
  const pasadas = fiestas.filter((f) => diasQueFaltan(f.fecha) < 0).reverse();
  const irAlDetalle = (fiesta) => navigation.navigate('FiestaDetail', { fiestaId: fiesta.id });

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.contenedor}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={() => {
            setRefrescando(true);
            cargar();
          }}
          tintColor={theme.colors.accent}
        />
      }
    >
      {cargando ? (
        <ListaSkeleton />
      ) : error ? (
        <EstadoVacio icono="cloud-offline-outline" titulo="No pudimos cargar tus planes" texto={error} accion="Reintentar" onAccion={cargar} />
      ) : fiestas.length === 0 ? (
        <EstadoVacio
          icono="hand-left-outline"
          titulo="Todavía no tenés planes"
          texto='Tocá "Voy" en una fiesta y aparece acá, con un recordatorio antes de que empiece.'
          accion="Ver el calendario"
          onAccion={() => navigation.navigate('Calendario')}
        />
      ) : (
        <>
          <Text style={styles.seccion}>Próximas</Text>
          {proximas.length === 0 ? (
            <Text style={styles.vacio}>No tenés fiestas próximas.</Text>
          ) : (
            proximas.map((f, i) => (
              <Aparecer key={f.id} retraso={i * 60}>
                <FiestaCard fiesta={f} onPress={() => irAlDetalle(f)} />
              </Aparecer>
            ))
          )}
          {pasadas.length > 0 ? (
            <>
              <Text style={styles.seccion}>Ya fuiste</Text>
              {pasadas.map((f) => (
                <FiestaCard key={f.id} fiesta={f} onPress={() => irAlDetalle(f)} />
              ))}
            </>
          ) : null}
          {proximas.length === 0 ? (
            <CustomButton
              titulo="Buscar fiestas"
              variante="secundario"
              onPress={() => navigation.navigate('Calendario')}
            />
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contenedor: {
    padding: 16,
    paddingBottom: 40,
    flexGrow: 1,
  },
  seccion: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 10,
  },
  vacio: {
    color: theme.colors.secondary,
    marginBottom: 12,
  },
});
