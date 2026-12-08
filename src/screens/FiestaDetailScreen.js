import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ImageBackground, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import { useFocusEffect } from '@react-navigation/native';
import ClimaCard from '../components/climaCard';
import Countdown from '../components/Countdown';
import CustomButton from '../components/CustomButton';
import MapaFiesta from '../components/MapaFiesta';
import PreventaCard from '../components/PreventaCard';
import ReportarSheet from '../components/ReportarSheet';
import RrppCard from '../components/RrppCard';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import {
  contarAsistentes,
  estoyAnotado,
  marcarVoy,
  quitarVoy,
} from '../services/asistenciaService';
import { eliminarFiesta, obtenerFiesta, sumarVista } from '../services/fiestaService';
import { cancelarRecordatorio, programarRecordatorio } from '../services/recordatorioService';
import { reportarFiesta } from '../services/reporteService';
import { bloquearProductor } from '../services/usuarioService';
import { exito, toque } from '../utils/haptica';
import { compartirFiesta } from '../utils/compartir';
import Icono from '../components/Icono';
import { colorDeFiesta, fondoDeFiesta, theme } from '../theme';
import { mensajeErrorFiesta } from '../utils/errores';
import { diasQueFaltan, formatearFecha } from '../utils/fechas';

export default function FiestaDetailScreen({ navigation, route }) {
  const fiestaId = route?.params?.fiestaId;
  const { usuario, puedePublicar, esAdmin } = useAuth();
  const { confirmar, avisar } = useDialogo();

  const [fiesta, setFiesta] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [eliminando, setEliminando] = useState(false);
  const [errorImagen, setErrorImagen] = useState(false);
  const [voy, setVoy] = useState(false);
  const [cambiandoVoy, setCambiandoVoy] = useState(false);
  const [cantidadVan, setCantidadVan] = useState(null);
  const [reportando, setReportando] = useState(false);
  const vistaContada = useRef(false);

  const cargar = useCallback(async () => {
    setError('');
    setErrorImagen(false);
    try {
      const datos = await obtenerFiesta(fiestaId);
      if (!datos) {
        setError('La fiesta no existe o fue eliminada.');
      }
      setFiesta(datos);
    } catch (err) {
      setError(mensajeErrorFiesta(err));
    } finally {
      setCargando(false);
    }
  }, [fiestaId]);

  // Datos extra según quién mira: el dueño ve estadísticas; el resto, si dijo "Voy"
  useEffect(() => {
    if (!fiesta || !usuario) return;
    if (fiesta.userId === usuario.uid) {
      contarAsistentes(fiesta.id, usuario.uid)
        .then(setCantidadVan)
        .catch(() => setCantidadVan(null));
      return;
    }
    estoyAnotado(fiesta.id, usuario.uid)
      .then(setVoy)
      .catch(() => setVoy(false));
    // Una vista por cada vez que se abre el detalle
    if (!vistaContada.current && fiesta.publicada) {
      vistaContada.current = true;
      sumarVista(fiesta.id).catch(() => {});
    }
  }, [fiesta, usuario]);

  async function alternarVoy() {
    setCambiandoVoy(true);
    try {
      if (voy) {
        toque();
        await quitarVoy(fiesta.id, usuario.uid);
        await cancelarRecordatorio(fiesta.id);
        setVoy(false);
      } else {
        await marcarVoy(fiesta, usuario.uid);
        setVoy(true);
        exito();
        const conRecordatorio = await programarRecordatorio(fiesta);
        avisar({
          tipo: 'exito',
          titulo: '¡Anotado!',
          mensaje: conRecordatorio
            ? 'La guardamos en Mis planes y te vamos a mandar un recordatorio antes de la fiesta.'
            : 'La guardamos en Mis planes.',
          textoBoton: 'Genial',
        });
      }
    } catch (err) {
      avisar({ titulo: 'No se pudo guardar', mensaje: mensajeErrorFiesta(err) });
    } finally {
      setCambiandoVoy(false);
    }
  }

  async function enviarReporte(motivo) {
    setReportando(false);
    try {
      await reportarFiesta(fiesta, usuario.uid, motivo);
      avisar({
        tipo: 'exito',
        titulo: 'Gracias por avisar',
        mensaje: 'Un administrador va a revisar la fiesta.',
      });
    } catch (err) {
      avisar({ titulo: 'No se pudo enviar el reporte', mensaje: mensajeErrorFiesta(err) });
    }
  }

  // Bloquear: las fiestas de este productor dejan de aparecer en el calendario y el mapa
  async function confirmarBloqueo() {
    const nombreProductor = fiesta.productorNombre || 'este productor';
    const ok = await confirmar({
      titulo: `¿Bloquear a ${nombreProductor}?`,
      mensaje: 'No vas a ver sus fiestas en el calendario ni en el mapa. Lo podés deshacer desde tu Perfil.',
      textoConfirmar: 'Bloquear',
      peligro: true,
    });
    if (!ok) return;
    try {
      await bloquearProductor(usuario.uid, fiesta.userId, fiesta.productorNombre);
      navigation.goBack();
    } catch (err) {
      avisar({ titulo: 'No se pudo bloquear', mensaje: mensajeErrorFiesta(err) });
    }
  }

  // Recarga cada vez que se vuelve a esta pantalla (por ejemplo, después de editar)
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  async function confirmarEliminar() {
    const ok = await confirmar({
      titulo: 'Eliminar fiesta',
      mensaje: `¿Seguro que querés eliminar "${fiesta.nombre}"? No se puede deshacer.`,
      textoConfirmar: 'Eliminar',
      peligro: true,
    });
    if (ok) eliminar();
  }

  async function eliminar() {
    setEliminando(true);
    try {
      await eliminarFiesta(fiestaId);
      navigation.goBack();
    } catch (err) {
      setEliminando(false);
      avisar({ titulo: 'No se pudo eliminar', mensaje: mensajeErrorFiesta(err) });
    }
  }

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }

  if (error || !fiesta) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <CustomButton titulo="Volver" variante="secundario" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const color = colorDeFiesta(fiesta.color);
  // Editar solo lo puede el productor dueño; eliminar, el dueño o el admin
  const esDuenio = fiesta.userId === usuario?.uid;
  const puedeEditar = esDuenio && puedePublicar;
  const puedeEliminar = esDuenio || esAdmin;
  const mostrarFlyer = Boolean(fiesta.imagenUri) && !errorImagen;
  const textosEncabezado = (
    <>
      <View style={styles.pastillas}>
        <View style={styles.pastillaFecha}>
          <Icono nombre="calendar-outline" tamano={15} color={color} />
          <Text style={[styles.pastillaFechaTexto, { color }]}>{formatearFecha(fiesta.fecha)}</Text>
        </View>
        {fiesta.destacada ? (
          <View style={styles.pastillaFecha}>
            <Icono nombre="star" tamano={14} color={color} />
            <Text style={[styles.pastillaFechaTexto, { color }]}>Destacada</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.nombre}>{fiesta.nombre}</Text>
      {fiesta.tematica ? <Text style={styles.tematica}>{fiesta.tematica}</Text> : null}
      {fiesta.zona ? (
        <View style={styles.filaDato}>
          <Icono nombre="location-outline" tamano={15} color={theme.colors.secondary} />
          <Text style={styles.organiza}>{fiesta.zona}</Text>
        </View>
      ) : null}
      {fiesta.productorNombre ? (
        <Text style={styles.organiza}>Organiza {fiesta.productorNombre}</Text>
      ) : null}
      {fiesta.publicada === false ? <Text style={styles.borrador}>Borrador</Text> : null}
    </>
  );
  const yaPaso = diasQueFaltan(fiesta.fecha) < 0;

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.contenedor}>
      <View style={[styles.encabezado, { backgroundColor: fondoDeFiesta(fiesta.color) }]}>
        {mostrarFlyer ? (
          <ImageBackground
            source={{ uri: fiesta.imagenUri }}
            style={styles.flyer}
            onError={() => setErrorImagen(true)}
          >
            <View style={styles.capaOscura}>{textosEncabezado}</View>
          </ImageBackground>
        ) : (
          <View style={styles.encabezadoSinFlyer}>{textosEncabezado}</View>
        )}
      </View>

      {esDuenio && fiesta.moderada && fiesta.publicada === false ? (
        <View style={styles.avisoModerada}>
          <Text style={styles.avisoModeradaTexto}>
            Un administrador sacó esta fiesta del calendario por un reporte. Revisá los datos antes
            de volver a publicarla.
          </Text>
        </View>
      ) : null}

      {esDuenio ? (
        <View style={styles.estadisticas}>
          <View style={styles.estadistica}>
            <Text style={[styles.estadisticaNumero, { color }]}>{fiesta.vistas || 0}</Text>
            <Text style={styles.estadisticaTexto}>Vistas</Text>
          </View>
          <View style={styles.estadistica}>
            <Text style={[styles.estadisticaNumero, { color }]}>
              {cantidadVan === null ? '–' : cantidadVan}
            </Text>
            <Text style={styles.estadisticaTexto}>Van</Text>
          </View>
        </View>
      ) : (
        <View style={styles.filaAcciones}>
          {!yaPaso ? (
            <Pressable
              onPress={alternarVoy}
              disabled={cambiandoVoy}
              style={({ pressed }) => [
                styles.botonVoy,
                voy ? { backgroundColor: color, borderColor: color } : { borderColor: color },
                (pressed || cambiandoVoy) && styles.presionado,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: voy, busy: cambiandoVoy }}
              accessibilityLabel={voy ? 'Voy. Tocá para quitarla de Mis planes' : 'Quiero ir'}
            >
              {cambiandoVoy ? (
                <ActivityIndicator color={voy ? theme.colors.background : color} />
              ) : (
                <Text style={[styles.botonVoyTexto, { color: voy ? theme.colors.background : color }]}>
                  {voy ? 'Voy' : 'Quiero ir'}
                </Text>
              )}
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => compartirFiesta(fiesta).catch(() => {})}
            style={({ pressed }) => [styles.botonCompartir, pressed && styles.presionado]}
            accessibilityRole="button"
          >
            <Icono nombre="share-outline" tamano={18} color={theme.colors.text} />
            <Text style={styles.botonCompartirTexto}>Compartir</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.seccion}>Cuenta regresiva</Text>
      <Countdown fecha={fiesta.fecha} color={color} />

      {fiesta.descripcion ? (
        <>
          <Text style={styles.seccion}>Información de la fiesta</Text>
          <Text style={styles.descripcion}>{fiesta.descripcion}</Text>
        </>
      ) : null}

      <Text style={styles.seccion}>Ubicación</Text>
      <MapaFiesta ubicacion={fiesta.ubicacion} color={color} nombre={fiesta.nombre} />

      {diasQueFaltan(fiesta.fecha) >= 0 ? (
        <>
          <Text style={styles.seccion}>Clima para la fiesta</Text>
          <ClimaCard ubicacion={fiesta.ubicacion} fecha={fiesta.fecha} />
        </>
      ) : null}

      <Text style={styles.seccion}>Tickets y preventas</Text>
      {fiesta.preventas?.length ? (
        fiesta.preventas.map((preventa, index) => (
          <PreventaCard
            key={`preventa-${index}`}
            preventa={preventa}
            fechaFiesta={fiesta.fecha}
          />
        ))
      ) : (
        <Text style={styles.textoVacio}>Todavía no hay preventas cargadas.</Text>
      )}

      <Text style={styles.seccion}>Vendedores oficiales</Text>
      {fiesta.rrpp?.length ? (
        fiesta.rrpp.map((vendedor, index) => (
          <RrppCard
            key={`rrpp-${index}`}
            rrpp={vendedor}
            nombreFiesta={fiesta.nombre}
          />
        ))
      ) : (
        <Text style={styles.textoVacio}>Todavía no hay vendedores RRPP cargados.</Text>
      )}

      {esDuenio ? (
        <CustomButton
          titulo="Compartir"
          variante="secundario"
          onPress={() => compartirFiesta(fiesta).catch(() => {})}
          style={styles.acciones}
        />
      ) : null}

      {puedeEditar || puedeEliminar ? (
        <View style={esDuenio ? null : styles.acciones}>
          {puedeEditar ? (
            <CustomButton
              titulo="Editar"
              variante="secundario"
              onPress={() => navigation.navigate('FiestaForm', { fiestaId })}
            />
          ) : null}
          {puedeEditar ? (
            <CustomButton
              titulo="Duplicar para otra fecha"
              variante="secundario"
              onPress={() => navigation.navigate('FiestaForm', { duplicarDe: fiestaId })}
            />
          ) : null}
          {puedeEliminar ? (
            <CustomButton
              titulo="Eliminar"
              variante="peligro"
              onPress={confirmarEliminar}
              cargando={eliminando}
            />
          ) : null}
        </View>
      ) : null}

      {!esDuenio ? (
        <View style={styles.filaModeracion}>
          <Pressable
            onPress={() => setReportando(true)}
            style={styles.reportar}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Icono nombre="flag-outline" tamano={15} color={theme.colors.secondary} />
            <Text style={styles.reportarTexto}>Reportar fiesta</Text>
          </Pressable>
          <Pressable onPress={confirmarBloqueo} style={styles.reportar} accessibilityRole="button" hitSlop={8}>
            <Icono nombre="eye-off-outline" tamano={15} color={theme.colors.secondary} />
            <Text style={styles.reportarTexto}>Bloquear productor</Text>
          </Pressable>
        </View>
      ) : null}

      <ReportarSheet
        visible={reportando}
        onElegir={enviarReporte}
        onCerrar={() => setReportando(false)}
      />
    </ScrollView>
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
  contenedor: {
    padding: 20,
    paddingBottom: 40,
  },
  encabezado: {
    borderRadius: theme.radius.lg,
    overflow: 'hidden',
  },
  encabezadoSinFlyer: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 20,
  },
  flyer: {
    minHeight: 260,
  },
  capaOscura: {
    flex: 1,
    minHeight: 260,
    padding: 20,
    justifyContent: 'flex-end',
    backgroundColor: theme.colors.background + 'B3',
  },
  pastillas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  pastillaFecha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    backgroundColor: theme.colors.background,
  },
  pastillaFechaTexto: {
    fontSize: 14,
    fontWeight: '600',
  },
  nombre: {
    color: theme.colors.text,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  tematica: {
    color: theme.colors.textSoft,
    fontSize: 16,
    marginTop: 6,
  },
  filaDato: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  organiza: {
    color: theme.colors.secondary,
    fontSize: 14,
    marginTop: 6,
  },
  borrador: {
    color: theme.colors.error,
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
  },
  seccion: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 28,
    marginBottom: 10,
  },
  descripcion: {
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 24,
  },
  textoVacio: {
    color: theme.colors.secondary,
    fontSize: 14,
  },
  acciones: {
    marginTop: 32,
  },
  avisoModerada: {
    backgroundColor: theme.colors.errorSoft,
    borderColor: theme.colors.error,
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: 12,
    marginTop: 16,
  },
  avisoModeradaTexto: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  estadisticas: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  estadistica: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  estadisticaNumero: {
    fontSize: 24,
    fontWeight: '800',
  },
  estadisticaTexto: {
    color: theme.colors.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  filaAcciones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  botonVoy: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonVoyTexto: {
    fontSize: 16,
    fontWeight: '700',
  },
  botonCompartir: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonCompartirTexto: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  presionado: {
    opacity: 0.7,
  },
  filaModeracion: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 16,
  },
  reportar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  reportarTexto: {
    color: theme.colors.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  error: {
    color: theme.colors.error,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
});