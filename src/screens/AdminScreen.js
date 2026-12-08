import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../components/Tipografia';
import { useFocusEffect } from '@react-navigation/native';
import CustomButton from '../components/CustomButton';
import EstadoVacio from '../components/EstadoVacio';
import { BloqueSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import {
  descartarReporte,
  despublicarPorReporte,
  obtenerReportes,
} from '../services/reporteService';
import { cambiarRol, NOMBRE_ROL, obtenerUsuarios, ROLES } from '../services/usuarioService';
import { theme } from '../theme';
import { mensajeErrorFiesta } from '../utils/errores';

const FILTROS_ROL = [
  { id: 'pendientes', texto: 'Pendientes' },
  { id: 'todos', texto: 'Todos' },
  { id: ROLES.asistente, texto: 'Asistentes' },
  { id: ROLES.productor, texto: 'Productores' },
  { id: ROLES.admin, texto: 'Admins' },
];

function sinTildes(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

function esPendiente(u) {
  return u.rol === ROLES.asistente && u.solicitudProductor;
}

// Panel del administrador: usuarios (permisos de productor) y reportes de fiestas
export default function AdminScreen({ navigation }) {
  const { usuario } = useAuth();
  const { confirmar, avisar } = useDialogo();

  const [pestania, setPestania] = useState('usuarios');
  const [usuarios, setUsuarios] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');
  const [cambiando, setCambiando] = useState(null);

  const cargar = useCallback(async () => {
    setError('');
    try {
      const [listaUsuarios, listaReportes] = await Promise.all([obtenerUsuarios(), obtenerReportes()]);
      setUsuarios(listaUsuarios);
      setReportes(listaReportes);
      // Si hay solicitudes, se arranca mostrándolas
      setFiltroRol((actual) => (actual === 'todos' && listaUsuarios.some(esPendiente) ? 'pendientes' : actual));
    } catch (err) {
      setError(mensajeErrorFiesta(err));
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const usuariosFiltrados = useMemo(() => {
    const texto = sinTildes(busqueda.trim());
    return usuarios.filter((u) => {
      if (filtroRol === 'pendientes' && !esPendiente(u)) return false;
      if (![ 'pendientes', 'todos' ].includes(filtroRol) && u.rol !== filtroRol) return false;
      if (!texto) return true;
      return [u.nombre, u.email, u.zona].some((campo) => sinTildes(campo).includes(texto));
    });
  }, [usuarios, busqueda, filtroRol]);

  const pendientes = usuarios.filter(esPendiente).length;

  async function asignarRol(item, rol) {
    const nombre = item.nombre || item.email;
    const haciendoProductor = rol === ROLES.productor;
    const ok = await confirmar(
      haciendoProductor
        ? {
            titulo: 'Dar permiso de productor',
            mensaje: `${nombre} va a poder crear y publicar fiestas en el calendario.`,
            textoConfirmar: 'Aprobar',
            tipo: 'exito',
          }
        : {
            titulo: 'Quitar permiso de productor',
            mensaje: `${nombre} ya no va a poder crear ni editar fiestas. Las que publicó siguen visibles.`,
            textoConfirmar: 'Quitar',
            peligro: true,
          }
    );
    if (!ok) return;

    setCambiando(item.id);
    try {
      await cambiarRol(item.id, rol);
      setUsuarios((actuales) =>
        actuales.map((u) => (u.id === item.id ? { ...u, rol, solicitudProductor: false } : u))
      );
    } catch (err) {
      avisar({ titulo: 'No se pudo cambiar el rol', mensaje: mensajeErrorFiesta(err) });
    } finally {
      setCambiando(null);
    }
  }

  async function resolverReporte(reporte, despublicar) {
    const ok = await confirmar(
      despublicar
        ? {
            titulo: 'Despublicar fiesta',
            mensaje: `"${reporte.fiestaNombre}" sale del calendario y el mapa. No se borra: su productor la sigue viendo como borrador.`,
            textoConfirmar: 'Despublicar',
            peligro: true,
          }
        : {
            titulo: 'Descartar reporte',
            mensaje: 'La fiesta sigue publicada y el reporte se borra.',
            textoConfirmar: 'Descartar',
          }
    );
    if (!ok) return;

    setCambiando(reporte.id);
    try {
      if (despublicar) await despublicarPorReporte(reporte);
      else await descartarReporte(reporte.id);
      setReportes((actuales) => actuales.filter((r) => r.id !== reporte.id));
    } catch (err) {
      avisar({ titulo: 'No se pudo resolver', mensaje: mensajeErrorFiesta(err) });
    } finally {
      setCambiando(null);
    }
  }

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={() => {
        setRefrescando(true);
        cargar();
      }}
      tintColor={theme.colors.accent}
    />
  );

  const encabezado = (
    <View>
      <View style={styles.pestanias}>
        {[
          { id: 'usuarios', texto: 'Usuarios', numero: pendientes },
          { id: 'reportes', texto: 'Reportes', numero: reportes.length },
        ].map((p) => {
          const activa = pestania === p.id;
          return (
            <Pressable
              key={p.id}
              onPress={() => setPestania(p.id)}
              style={[styles.pestania, activa && styles.pestaniaActiva]}
            >
              <Text style={[styles.pestaniaTexto, activa && styles.pestaniaTextoActiva]}>{p.texto}</Text>
              {p.numero > 0 ? (
                <View style={[styles.contador, activa && styles.contadorActivo]}>
                  <Text style={[styles.contadorTexto, activa && styles.contadorTextoActivo]}>{p.numero}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {pestania === 'usuarios' ? (
        <>
          <TextInput
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar por nombre, email o zona"
            placeholderTextColor={theme.colors.secondary}
            style={styles.buscador}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <FlatList
            horizontal
            data={FILTROS_ROL}
            keyExtractor={(f) => f.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
            renderItem={({ item: f }) => {
              const activo = filtroRol === f.id;
              return (
                <Pressable onPress={() => setFiltroRol(f.id)} style={[styles.chip, activo && styles.chipActivo]}>
                  <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>
                    {f.texto}
                    {f.id === 'pendientes' && pendientes > 0 ? ` (${pendientes})` : ''}
                  </Text>
                </Pressable>
              );
            }}
          />
        </>
      ) : null}
    </View>
  );

  if (cargando) {
    return (
      <View style={[styles.flex, styles.contenedor]}>
        {[0, 1, 2, 3].map((i) => (
          <BloqueSkeleton key={i} style={styles.skeleton} />
        ))}
      </View>
    );
  }

  if (pestania === 'reportes') {
    return (
      <FlatList
        style={styles.flex}
        contentContainerStyle={styles.contenedor}
        data={reportes}
        keyExtractor={(item) => item.id}
        refreshControl={refresco}
        ListHeaderComponent={encabezado}
        ListEmptyComponent={
          <EstadoVacio compacto icono="shield-checkmark-outline" titulo="Sin reportes" texto="Cuando alguien reporte una fiesta, aparece acá." />
        }
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            <Pressable onPress={() => navigation.navigate('FiestaDetail', { fiestaId: item.fiestaId })}>
              <Text style={styles.nombre}>{item.fiestaNombre}</Text>
              <Text style={styles.email}>Motivo: {item.motivo}</Text>
              <Text style={styles.verFiesta}>Ver fiesta ›</Text>
            </Pressable>
            <View style={styles.filaBotones}>
              <CustomButton
                titulo="Descartar"
                variante="secundario"
                onPress={() => resolverReporte(item, false)}
                cargando={cambiando === item.id}
                style={styles.botonMitad}
              />
              <CustomButton
                titulo="Despublicar"
                variante="peligro"
                onPress={() => resolverReporte(item, true)}
                cargando={cambiando === item.id}
                style={styles.botonMitad}
              />
            </View>
          </View>
        )}
      />
    );
  }

  return (
    <FlatList
      style={styles.flex}
      contentContainerStyle={styles.contenedor}
      data={usuariosFiltrados}
      keyExtractor={(item) => item.id}
      refreshControl={refresco}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={encabezado}
      ListEmptyComponent={
        <EstadoVacio
          compacto
          icono={filtroRol === 'pendientes' ? 'checkmark-done-outline' : 'search-outline'}
          titulo={filtroRol === 'pendientes' ? 'No hay solicitudes pendientes' : 'No encontramos usuarios'}
          texto={filtroRol === 'pendientes' ? 'Cuando alguien pida ser productor, aparece acá.' : 'Probá con otra búsqueda o filtro.'}
        />
      }
      renderItem={({ item }) => {
        const pendiente = esPendiente(item);
        const esYo = item.id === usuario?.uid;
        return (
          <View style={[styles.tarjeta, pendiente && styles.tarjetaPendiente]}>
            <View style={styles.fila}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetra}>{(item.nombre || item.email || '?')[0].toUpperCase()}</Text>
              </View>
              <View style={styles.datos}>
                <Text style={styles.nombre} numberOfLines={1}>
                  {item.nombre || item.email}
                  {esYo ? ' (vos)' : ''}
                </Text>
                <Text style={styles.email} numberOfLines={1}>
                  {item.email}
                  {item.zona ? ` · ${item.zona}` : ''}
                </Text>
              </View>
              <Text style={styles.rol}>{NOMBRE_ROL[item.rol] || 'Asistente'}</Text>
            </View>
            {pendiente ? <Text style={styles.textoPendiente}>Pidió ser productor</Text> : null}

            {!esYo && item.rol === ROLES.asistente ? (
              <CustomButton
                titulo={pendiente ? 'Aprobar como productor' : 'Hacer productor'}
                variante={pendiente ? 'primario' : 'secundario'}
                onPress={() => asignarRol(item, ROLES.productor)}
                cargando={cambiando === item.id}
              />
            ) : null}
            {!esYo && item.rol === ROLES.productor ? (
              <CustomButton
                titulo="Quitar permiso de productor"
                variante="peligro"
                onPress={() => asignarRol(item, ROLES.asistente)}
                cargando={cambiando === item.id}
              />
            ) : null}
          </View>
        );
      }}
    />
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
  },
  skeleton: {
    height: 88,
    borderRadius: theme.radius.md,
    marginBottom: 10,
  },
  pestanias: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 4,
    marginBottom: 12,
  },
  pestania: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 9,
  },
  pestaniaActiva: {
    backgroundColor: theme.colors.accent,
  },
  pestaniaTexto: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },
  pestaniaTextoActiva: {
    color: theme.colors.background,
  },
  contador: {
    minWidth: 20,
    height: 20,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 5,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contadorActivo: {
    backgroundColor: theme.colors.background,
  },
  contadorTexto: {
    color: theme.colors.onAccent,
    fontSize: 11,
    fontWeight: '800',
  },
  contadorTextoActivo: {
    color: theme.colors.accent,
  },
  error: {
    color: theme.colors.error,
    marginBottom: 12,
  },
  buscador: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
    fontSize: 15,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  chips: {
    gap: 8,
    paddingVertical: 10,
  },
  chip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipActivo: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  chipTexto: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextoActivo: {
    color: theme.colors.background,
    fontWeight: '800',
  },
  tarjeta: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 14,
    marginBottom: 10,
  },
  tarjetaPendiente: {
    borderColor: theme.colors.accent,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarLetra: {
    color: theme.colors.accent,
    fontWeight: '800',
    fontSize: 16,
  },
  datos: {
    flex: 1,
    marginRight: 8,
  },
  nombre: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  email: {
    color: theme.colors.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  rol: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: 'bold',
  },
  textoPendiente: {
    color: theme.colors.accent,
    fontSize: 13,
    marginTop: 8,
  },
  verFiesta: {
    color: theme.colors.accent,
    fontSize: 13,
    marginTop: 6,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  botonMitad: {
    flex: 1,
  },
});
