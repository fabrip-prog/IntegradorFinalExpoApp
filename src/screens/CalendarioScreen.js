import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Aparecer from '../components/Aparecer';
import BuscadorFiestas from '../components/BuscadorFiestas';
import CalendarioMes from '../components/CalendarioMes';
import CustomButton from '../components/CustomButton';
import EstadoVacio from '../components/EstadoVacio';
import FiestaCard from '../components/FiestaCard';
import FiltroZona from '../components/FiltroZona';
import { ListaSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { obtenerFiestasPublicadas } from '../services/fiestaService';
import { theme } from '../theme';
import { agruparPorDia, claveDia, inicioDeMes, NOMBRES_MESES, sumarMeses } from '../utils/calendario';
import { mensajeErrorFiesta } from '../utils/errores';
import { aplicarFiltros, rangoDelFinde, sinBloqueados } from '../utils/filtrosFiestas';
import { esNueva, guardarVisita, leerUltimaVisita } from '../utils/nuevas';

// Calendario con las fiestas publicadas por todos los productores
export default function CalendarioScreen({ navigation }) {
  const { perfil } = useAuth();
  const insets = useSafeAreaInsets();
  const miZona = perfil?.zona || null;

  const [mes, setMes] = useState(() => inicioDeMes(new Date()));
  const [soloMiZona, setSoloMiZona] = useState(Boolean(miZona));
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [fiestas, setFiestas] = useState([]);
  const [ultimaVisita, setUltimaVisita] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');

  // Si el usuario elige o cambia su zona en el Perfil, el filtro la usa
  useEffect(() => {
    setSoloMiZona(Boolean(miZona));
  }, [miZona]);

  // Se lee la visita anterior y se guarda la actual, para marcar las fiestas nuevas
  useEffect(() => {
    leerUltimaVisita().then((fecha) => {
      setUltimaVisita(fecha);
      guardarVisita();
    });
  }, []);

  const zonaFiltro = soloMiZona ? miZona : null;
  const esFinde = filtro === 'finde';

  const cargar = useCallback(async () => {
    setError('');
    try {
      // "Este finde" puede caer entre dos meses: se pide justo ese rango
      const rango = esFinde ? rangoDelFinde() : { desde: mes, hasta: sumarMeses(mes, 1) };
      setFiestas(await obtenerFiestasPublicadas({ zona: zonaFiltro, ...rango }));
    } catch (err) {
      setError(mensajeErrorFiesta(err));
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, [mes, zonaFiltro, esFinde]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const bloqueados = perfil?.bloqueados;
  const filtradas = useMemo(
    () => aplicarFiltros(sinBloqueados(fiestas, bloqueados), { texto, filtro }),
    [fiestas, bloqueados, texto, filtro]
  );
  const fiestasPorDia = useMemo(() => agruparPorDia(filtradas), [filtradas]);

  function cambiarMes(cantidad) {
    setCargando(true);
    setDiaSeleccionado(null);
    if (esFinde) setFiltro('todas');
    setMes((actual) => sumarMeses(actual, cantidad));
  }

  function irAHoy() {
    setCargando(true);
    setMes(inicioDeMes(new Date()));
    setDiaSeleccionado(claveDia(new Date()));
  }

  function cambiarFiltro(nuevo) {
    setDiaSeleccionado(null);
    if (nuevo === 'finde') {
      setCargando(true);
      setMes(inicioDeMes(rangoDelFinde().desde));
    } else if (esFinde) {
      setCargando(true);
    }
    setFiltro(nuevo);
  }

  const lista = diaSeleccionado ? fiestasPorDia[diaSeleccionado] || [] : filtradas;
  let tituloLista = `Fiestas de ${NOMBRES_MESES[mes.getMonth()].toLowerCase()}`;
  if (esFinde) tituloLista = 'Fiestas de este finde';
  if (diaSeleccionado) {
    tituloLista = `Fiestas del ${diaSeleccionado.slice(8)}/${diaSeleccionado.slice(5, 7)}`;
  }
  const hayFiltros = Boolean(texto) || filtro !== 'todas';
  const primerNombre = String(perfil?.nombre || '').trim().split(' ')[0];
  const saludo = primerNombre ? `Hola, ${primerNombre}` : 'Hola';

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.contenedor, { paddingTop: insets.top + 16 }]}
      keyboardShouldPersistTaps="handled"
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
      <Aparecer>
        <Text style={styles.saludo}>{saludo}</Text>
        <Text style={styles.bajada}>
          {miZona ? `Mirá lo que se viene en ${miZona}` : 'Mirá lo que se viene'}
        </Text>
      </Aparecer>

      <FiltroZona
        zona={miZona}
        soloMiZona={soloMiZona}
        onCambiar={(valor) => {
          setCargando(true);
          setSoloMiZona(valor);
        }}
      />
      {!miZona ? (
        <Text style={styles.ayudaZona} onPress={() => navigation.navigate('Perfil')}>
          Elegí tu zona en el Perfil para ver primero las fiestas cerca tuyo ›
        </Text>
      ) : null}

      <BuscadorFiestas
        texto={texto}
        onCambiarTexto={setTexto}
        filtro={filtro}
        onCambiarFiltro={cambiarFiltro}
      />

      <CalendarioMes
        mes={mes}
        fiestasPorDia={fiestasPorDia}
        diaSeleccionado={diaSeleccionado}
        onSeleccionarDia={setDiaSeleccionado}
        onMesAnterior={() => cambiarMes(-1)}
        onMesSiguiente={() => cambiarMes(1)}
      />
      <CustomButton titulo="Hoy" variante="secundario" onPress={irAHoy} />

      <View style={styles.filaSeccion}>
        <Text style={styles.seccion}>{tituloLista}</Text>
        {!cargando && !error ? <Text style={styles.cantidad}>{lista.length}</Text> : null}
      </View>

      {cargando ? (
        <ListaSkeleton cantidad={2} />
      ) : error ? (
        <EstadoVacio compacto icono="cloud-offline-outline" titulo="No pudimos cargar las fiestas" texto={error} accion="Reintentar" onAccion={cargar} />
      ) : lista.length === 0 ? (
        <EstadoVacio
          compacto
          icono={hayFiltros ? 'search-outline' : 'calendar-outline'}
          titulo={hayFiltros ? 'Nada con esos filtros' : 'Sin fiestas por ahora'}
          texto={
            hayFiltros
              ? 'Probá con otra búsqueda o sacá los filtros.'
              : soloMiZona
                ? `No hay fiestas publicadas en ${miZona} para estas fechas. Mirá en todas las zonas.`
                : 'Todavía no hay fiestas publicadas para estas fechas.'
          }
          accion={hayFiltros ? 'Sacar filtros' : soloMiZona ? 'Ver todas las zonas' : null}
          onAccion={() => {
            if (hayFiltros) {
              setTexto('');
              cambiarFiltro('todas');
            } else {
              setCargando(true);
              setSoloMiZona(false);
            }
          }}
        />
      ) : (
        lista.map((fiesta, i) => (
          <Aparecer key={fiesta.id} retraso={i * 60}>
            <FiestaCard
              fiesta={fiesta}
              nueva={esNueva(fiesta, ultimaVisita)}
              onPress={() => navigation.navigate('FiestaDetail', { fiestaId: fiesta.id })}
            />
          </Aparecer>
        ))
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
    padding: 20,
    paddingBottom: 40,
  },
  saludo: {
    ...theme.type.titulo,
    color: theme.colors.text,
  },
  bajada: {
    ...theme.type.cuerpo,
    color: theme.colors.secondary,
    marginTop: 2,
    marginBottom: 16,
  },
  ayudaZona: {
    color: theme.colors.accent,
    fontSize: 13,
    marginTop: -4,
    marginBottom: 12,
  },
  filaSeccion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  seccion: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  cantidad: {
    color: theme.colors.secondary,
    fontSize: 13,
    fontWeight: 'bold',
    backgroundColor: theme.colors.surface2,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
});
