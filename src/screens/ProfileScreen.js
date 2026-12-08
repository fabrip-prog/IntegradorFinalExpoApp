import { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../components/Tipografia';
import Aparecer from '../components/Aparecer';
import FilaAjuste, { GrupoAjustes } from '../components/FilaAjuste';
import FondoDegradado from '../components/FondoDegradado';
import { useFocusEffect } from '@react-navigation/native';
import CustomButton from '../components/CustomButton';
import ZonaPicker from '../components/ZonaPicker';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import { cerrarSesion } from '../services/authService';
import { obtenerFiestasDeUsuario } from '../services/fiestaService';
import { detectarMiZona } from '../services/locationService';
import { actualizarZona, NOMBRE_ROL, ROLES, solicitarSerProductor } from '../services/usuarioService';
import { CONTACTO } from '../legal/textos';
import { theme } from '../theme';

function formatearAlta(creationTime) {
  if (!creationTime) return '';
  const fecha = new Date(creationTime);
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${fecha.getFullYear()}`;
}

export default function ProfileScreen({ navigation }) {
  const { usuario, perfil, rol, puedePublicar, esAdmin } = useAuth();
  const { confirmar, avisar } = useDialogo();
  const [cantidad, setCantidad] = useState(null);
  const [cerrando, setCerrando] = useState(false);
  const [detectando, setDetectando] = useState(false);
  const [solicitando, setSolicitando] = useState(false);
  const [mensajeZona, setMensajeZona] = useState('');

  useFocusEffect(
    useCallback(() => {
      if (!puedePublicar) return;
      obtenerFiestasDeUsuario(usuario.uid)
        .then((fiestas) => setCantidad(fiestas.length))
        .catch(() => setCantidad(null));
    }, [usuario.uid, puedePublicar])
  );

  async function guardarZona(zona) {
    setMensajeZona('');
    try {
      await actualizarZona(usuario.uid, zona);
    } catch {
      setMensajeZona('No se pudo guardar la zona. Probá de nuevo.');
    }
  }

  async function detectarZona() {
    setMensajeZona('');
    setDetectando(true);
    try {
      const zona = await detectarMiZona();
      await guardarZona(zona);
    } catch (error) {
      setMensajeZona(error.message);
    } finally {
      setDetectando(false);
    }
  }

  async function pedirSerProductor() {
    setSolicitando(true);
    try {
      await solicitarSerProductor(usuario.uid);
      avisar({
        tipo: 'exito',
        titulo: 'Solicitud enviada',
        mensaje: 'Te avisamos acá cuando un administrador te dé permiso para publicar.',
      });
    } catch {
      avisar({ titulo: 'No se pudo enviar la solicitud', mensaje: 'Probá de nuevo.' });
    } finally {
      setSolicitando(false);
    }
  }

  async function confirmarCerrarSesion() {
    const ok = await confirmar({
      titulo: 'Cerrar sesión',
      mensaje: '¿Querés salir de tu cuenta?',
      textoConfirmar: 'Salir',
      peligro: true,
    });
    if (ok) salir();
  }

  async function salir() {
    setCerrando(true);
    try {
      await cerrarSesion();
    } catch {
      setCerrando(false);
      avisar({ titulo: 'No se pudo cerrar sesión', mensaje: 'Probá de nuevo.' });
    }
  }

  const nombre = perfil?.nombre || usuario?.email;
  const cantidadBloqueados = Object.keys(perfil?.bloqueados || {}).length;
  const version = Constants.expoConfig?.version || '1.0.0';

  function escribirSoporte() {
    const asunto = encodeURIComponent('Ayuda con FiestaApp');
    Linking.openURL(`mailto:${CONTACTO.email}?subject=${asunto}`).catch(() =>
      avisar({ tipo: 'info', titulo: 'Escribinos', mensaje: CONTACTO.email })
    );
  }

  return (
    <View style={styles.flex}>
      <FondoDegradado alto={320} />
      <ScrollView contentContainerStyle={styles.contenedor}>
        <Aparecer style={styles.cabecera}>
          <LinearGradient
            colors={[theme.colors.accent, theme.colors.mint]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.anillo}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarLetra}>{nombre?.[0]?.toUpperCase()}</Text>
            </View>
          </LinearGradient>
          <Text style={styles.nombre} accessibilityRole="header">{nombre}</Text>
          <Text style={styles.email}>{usuario?.email}</Text>
          <View style={styles.chips}>
            <View style={styles.chip}>
              <Text style={styles.chipTexto}>{NOMBRE_ROL[rol] || 'Asistente'}</Text>
            </View>
            {formatearAlta(usuario?.metadata?.creationTime) ? (
              <View style={[styles.chip, styles.chipNeutro]}>
                <Text style={styles.chipTextoNeutro}>Desde {formatearAlta(usuario?.metadata?.creationTime)}</Text>
              </View>
            ) : null}
            {puedePublicar && cantidad !== null ? (
              <View style={[styles.chip, styles.chipNeutro]}>
                <Text style={styles.chipTextoNeutro}>
                  {cantidad} {cantidad === 1 ? 'fiesta' : 'fiestas'}
                </Text>
              </View>
            ) : null}
          </View>
        </Aparecer>

        <Aparecer retraso={80}>
          <View style={styles.separadorZona} />
          <ZonaPicker etiqueta="Tu zona" valor={perfil?.zona || null} onCambiar={guardarZona} />
          {mensajeZona ? <Text style={styles.error}>{mensajeZona}</Text> : null}
          <CustomButton
            titulo="Detectar con GPS"
            icono="locate-outline"
            variante="suave"
            onPress={detectarZona}
            cargando={detectando}
          />
        </Aparecer>

        {rol === ROLES.asistente ? (
          <Aparecer retraso={140}>
            <View style={styles.tarjetaProductor}>
              <Text style={styles.tituloProductor}>¿Organizás fiestas?</Text>
              {perfil?.solicitudProductor ? (
                <Text style={styles.textoProductor}>
                  Tu solicitud ya fue enviada. Cuando un administrador la apruebe vas a poder publicar.
                </Text>
              ) : (
                <>
                  <Text style={styles.textoProductor}>
                    Pedí permiso de productor para publicar tus fiestas en el calendario.
                  </Text>
                  <CustomButton titulo="Quiero ser productor" onPress={pedirSerProductor} cargando={solicitando} />
                </>
              )}
            </View>
          </Aparecer>
        ) : null}

        {esAdmin ? (
          <GrupoAjustes titulo="Administración">
            <FilaAjuste
              icono="shield-checkmark-outline"
              titulo="Panel de administración"
              detalle="Solicitudes de productor y reportes"
              onPress={() => navigation.navigate('Admin')}
              ultima
            />
          </GrupoAjustes>
        ) : null}

        <GrupoAjustes titulo="Privacidad y seguridad">
          <FilaAjuste
            icono="eye-off-outline"
            titulo="Productores bloqueados"
            valor={cantidadBloqueados || undefined}
            onPress={() => navigation.navigate('Bloqueados')}
          />
          <FilaAjuste
            icono="document-lock-outline"
            titulo="Política de privacidad"
            onPress={() => navigation.navigate('Legal', { documento: 'privacidad' })}
          />
          <FilaAjuste
            icono="document-text-outline"
            titulo="Términos y condiciones"
            onPress={() => navigation.navigate('Legal', { documento: 'terminos' })}
            ultima
          />
        </GrupoAjustes>

        <GrupoAjustes titulo="Ayuda">
          <FilaAjuste
            icono="chatbubble-ellipses-outline"
            titulo="Escribinos"
            detalle={CONTACTO.email}
            onPress={escribirSoporte}
            ultima
          />
        </GrupoAjustes>

        <GrupoAjustes titulo="Cuenta">
          <FilaAjuste icono="log-out-outline" titulo="Cerrar sesión" onPress={cerrando ? undefined : confirmarCerrarSesion} />
          <FilaAjuste
            icono="trash-outline"
            titulo="Eliminar cuenta"
            detalle="Borra tus datos de forma definitiva"
            peligro
            onPress={() => navigation.navigate('EliminarCuenta')}
            ultima
          />
        </GrupoAjustes>

        <Text style={styles.version}>FiestaApp {version}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contenedor: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 48,
  },
  cabecera: {
    alignItems: 'center',
    marginBottom: 8,
  },
  anillo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    padding: 3,
  },
  avatar: {
    flex: 1,
    borderRadius: 45,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetra: {
    color: theme.colors.accent,
    fontSize: 38,
    fontWeight: '800',
  },
  nombre: {
    ...theme.type.subtitulo,
    color: theme.colors.text,
    textAlign: 'center',
    marginTop: 14,
  },
  email: {
    color: theme.colors.secondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 2,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  chip: {
    height: 26,
    paddingHorizontal: 12,
    borderRadius: 13,
    justifyContent: 'center',
    backgroundColor: theme.colors.accentSoft,
  },
  chipTexto: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  chipNeutro: {
    backgroundColor: theme.colors.surface2,
  },
  chipTextoNeutro: {
    color: theme.colors.textSoft,
    fontSize: 13,
    fontWeight: '600',
  },
  separadorZona: {
    height: 20,
  },
  error: {
    color: theme.colors.error,
    fontSize: 13,
    marginBottom: 4,
  },
  tarjetaProductor: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.accentBorder,
    padding: 16,
    marginTop: 24,
  },
  tituloProductor: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  textoProductor: {
    color: theme.colors.secondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  version: {
    color: theme.colors.secondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 28,
  },
});
