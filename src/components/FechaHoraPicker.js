import { useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import Icono from './Icono';
import { theme } from '../theme';
import { formatearFecha } from '../utils/fechas';
import { claveDia, DIAS_CORTOS, inicioDeMes, NOMBRES_MESES, semanasDelMes, sumarMeses } from '../utils/calendario';
import { toque } from '../utils/haptica';

// Selector propio de fecha y hora, con los colores de la app (el nativo de Android sale blanco y azul).
// Es una hoja que sube desde abajo: arriba el mes, abajo la hora y los minutos.

// Las horas arrancan a la tarde, que es cuando empiezan las fiestas
const HORAS = [...Array(24).keys()].map((h) => (h + 18) % 24);
const MINUTOS = [0, 15, 30, 45];
const DIAS_LARGOS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dosCifras = (n) => String(n).padStart(2, '0');

function proximoSabado() {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + ((6 - fecha.getDay() + 7) % 7 || 7));
  fecha.setHours(23, 0, 0, 0);
  return fecha;
}

export default function FechaHoraPicker({
  valor,
  onCambiar,
  etiqueta = 'Fecha y hora',
  error,
  titulo = '¿Cuándo es la fiesta?',
  placeholder = 'Elegí fecha y hora',
  valorPorDefecto,
  conAnio = true,
  ayuda = 'Si empieza después de medianoche, elegí el día siguiente.',
  permitirPasado = false,
}) {
  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState(null);
  const [mes, setMes] = useState(() => inicioDeMes(new Date()));
  const [aviso, setAviso] = useState('');

  function abrir() {
    const base = valor || valorPorDefecto || proximoSabado();
    const minutos = MINUTOS.includes(base.getMinutes()) ? base.getMinutes() : 0;
    const inicial = new Date(base);
    inicial.setMinutes(minutos, 0, 0);
    setBorrador(inicial);
    setMes(inicioDeMes(inicial));
    setAviso('');
    setAbierto(true);
  }

  function cambiar(cambios) {
    toque();
    setAviso('');
    setBorrador((actual) => {
      const nueva = new Date(actual);
      if (cambios.dia) nueva.setFullYear(cambios.dia.getFullYear(), cambios.dia.getMonth(), cambios.dia.getDate());
      if (cambios.hora !== undefined) nueva.setHours(cambios.hora);
      if (cambios.minutos !== undefined) nueva.setMinutes(cambios.minutos);
      return nueva;
    });
  }

  function confirmar() {
    if (!permitirPasado && borrador.getTime() < Date.now()) {
      setAviso('Esa fecha y hora ya pasaron. Elegí otra.');
      return;
    }
    onCambiar(borrador);
    setAbierto(false);
  }

  return (
    <View style={styles.contenedor}>
      {etiqueta ? <Text style={styles.etiqueta}>{etiqueta}</Text> : null}
      <Pressable
        onPress={abrir}
        style={({ pressed }) => [styles.selector, error && styles.selectorError, pressed && styles.presionado]}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${valor ? formatearFecha(valor) : 'sin elegir'}`}
      >
        <Icono nombre="calendar-outline" tamano={18} color={valor ? theme.colors.accent : theme.colors.secondary} />
        <Text style={[valor ? styles.valor : styles.placeholder, styles.flex1]}>
          {valor ? (conAnio ? `${formatearFecha(valor)} · ${valor.getFullYear()}` : formatearFecha(valor)) : placeholder}
        </Text>
        <Icono nombre="chevron-down" tamano={18} color={theme.colors.secondary} />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={abierto} transparent animationType="slide" statusBarTranslucent onRequestClose={() => setAbierto(false)}>
        <View style={styles.fondo}>
          <Pressable style={styles.areaCerrar} onPress={() => setAbierto(false)} accessibilityLabel="Cerrar" />
          {borrador ? (
            <View style={styles.hoja}>
              <View style={styles.manija} />
              <Text style={styles.tituloHoja}>{titulo}</Text>
              <Text style={styles.resumen}>
                {DIAS_LARGOS[borrador.getDay()]} {borrador.getDate()} de {NOMBRES_MESES[borrador.getMonth()].toLowerCase()}
                <Text style={styles.resumenHora}>
                  {'  ·  '}
                  {dosCifras(borrador.getHours())}:{dosCifras(borrador.getMinutes())}
                </Text>
              </Text>

              <GrillaMes
                mes={mes}
                permitirPasado={permitirPasado}
                elegido={claveDia(borrador)}
                onElegir={(dia) => cambiar({ dia })}
                onMesAnterior={() => setMes((m) => sumarMeses(m, -1))}
                onMesSiguiente={() => setMes((m) => sumarMeses(m, 1))}
              />

              <Text style={styles.subtitulo}>Hora</Text>
              <FilaOpciones
                opciones={HORAS}
                elegida={borrador.getHours()}
                texto={(h) => `${dosCifras(h)} h`}
                onElegir={(hora) => cambiar({ hora })}
              />
              <Text style={styles.subtitulo}>Minutos</Text>
              <View style={styles.minutos}>
                {MINUTOS.map((m) => {
                  const activo = borrador.getMinutes() === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => cambiar({ minutos: m })}
                      style={[styles.chip, styles.chipMinuto, activo && styles.chipActivo]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: activo }}
                    >
                      <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>:{dosCifras(m)}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {ayuda ? <Text style={styles.ayuda}>{ayuda}</Text> : null}
              {aviso ? <Text style={styles.error}>{aviso}</Text> : null}

              <View style={styles.botones}>
                <CustomButton titulo="Cancelar" variante="secundario" onPress={() => setAbierto(false)} style={styles.flex1} />
                <CustomButton titulo="Listo" onPress={confirmar} style={styles.flex1} />
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

// Grilla del mes; los días pasados se ven apagados y no se pueden tocar
function GrillaMes({ mes, elegido, onElegir, onMesAnterior, onMesSiguiente, permitirPasado }) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const claveHoy = claveDia(hoy);
  const semanas = useMemo(() => semanasDelMes(mes), [mes]);
  const puedeRetroceder = permitirPasado || mes > inicioDeMes(hoy);

  return (
    <View style={styles.grilla}>
      <View style={styles.encabezado}>
        <Pressable
          onPress={onMesAnterior}
          disabled={!puedeRetroceder}
          hitSlop={10}
          style={[styles.flecha, !puedeRetroceder && styles.apagado]}
          accessibilityRole="button"
          accessibilityLabel="Mes anterior"
        >
          <Icono nombre="chevron-back" tamano={20} color={theme.colors.accent} />
        </Pressable>
        <Text style={styles.tituloMes}>
          {NOMBRES_MESES[mes.getMonth()]} {mes.getFullYear()}
        </Text>
        <Pressable onPress={onMesSiguiente} hitSlop={10} style={styles.flecha} accessibilityRole="button" accessibilityLabel="Mes siguiente">
          <Icono nombre="chevron-forward" tamano={20} color={theme.colors.accent} />
        </Pressable>
      </View>
      <View style={styles.fila}>
        {DIAS_CORTOS.map((d, i) => (
          <Text key={i} style={styles.diaSemana}>
            {d}
          </Text>
        ))}
      </View>
      {semanas.map((semana, i) => (
        <View key={i} style={styles.fila}>
          {semana.map((fecha, j) => {
            if (!fecha) return <View key={j} style={styles.casilla} />;
            const clave = claveDia(fecha);
            const pasado = !permitirPasado && fecha < hoy;
            const activo = clave === elegido;
            return (
              <Pressable
                key={clave}
                disabled={pasado}
                onPress={() => onElegir(fecha)}
                style={[styles.casilla, activo && styles.casillaActiva]}
                accessibilityRole="button"
                accessibilityState={{ selected: activo, disabled: pasado }}
              >
                <Text
                  style={[
                    styles.numero,
                    pasado && styles.numeroPasado,
                    clave === claveHoy && styles.numeroHoy,
                    activo && styles.numeroActivo,
                  ]}
                >
                  {fecha.getDate()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

// Fila deslizable de opciones; arranca mostrando la elegida
function FilaOpciones({ opciones, elegida, texto, onElegir }) {
  const scroll = useRef(null);
  const ANCHO = 68;
  const indice = Math.max(0, opciones.indexOf(elegida));

  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filaOpciones}
      onLayout={() => scroll.current?.scrollTo({ x: Math.max(0, indice * ANCHO - ANCHO), animated: false })}
    >
      {opciones.map((op) => {
        const activo = op === elegida;
        return (
          <Pressable
            key={op}
            onPress={() => onElegir(op)}
            style={[styles.chip, { width: ANCHO - 8 }, activo && styles.chipActivo]}
            accessibilityRole="button"
            accessibilityState={{ selected: activo }}
          >
            <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{texto(op)}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 16,
  },
  flex1: {
    flex: 1,
  },
  etiqueta: {
    color: theme.colors.secondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  selectorError: {
    borderColor: theme.colors.error,
  },
  presionado: {
    opacity: 0.75,
  },
  valor: {
    color: theme.colors.text,
    fontSize: 16,
  },
  placeholder: {
    color: theme.colors.secondary,
    fontSize: 16,
  },
  error: {
    color: theme.colors.error,
    fontSize: 13,
    marginTop: 6,
  },
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(5,5,8,0.72)',
    justifyContent: 'flex-end',
  },
  areaCerrar: {
    flex: 1,
  },
  hoja: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
  },
  manija: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.borderStrong,
    alignSelf: 'center',
    marginBottom: 12,
  },
  tituloHoja: {
    color: theme.colors.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  resumen: {
    color: theme.colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 12,
  },
  resumenHora: {
    color: theme.colors.accent,
  },
  grilla: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    padding: 8,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  flecha: {
    padding: 8,
  },
  apagado: {
    opacity: 0.3,
  },
  tituloMes: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  fila: {
    flexDirection: 'row',
  },
  diaSemana: {
    flex: 1,
    textAlign: 'center',
    color: theme.colors.secondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  casilla: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  casillaActiva: {
    backgroundColor: theme.colors.accent,
  },
  numero: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '500',
  },
  numeroPasado: {
    color: theme.colors.borderStrong,
  },
  numeroHoy: {
    color: theme.colors.accent,
    fontWeight: '800',
  },
  numeroActivo: {
    color: theme.colors.onAccent,
    fontWeight: '800',
  },
  subtitulo: {
    color: theme.colors.secondary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 14,
    marginBottom: 8,
  },
  filaOpciones: {
    gap: 8,
  },
  minutos: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipMinuto: {
    flex: 1,
  },
  chipActivo: {
    backgroundColor: theme.colors.accent,
  },
  chipTexto: {
    color: theme.colors.textSoft,
    fontSize: 15,
    fontWeight: '600',
  },
  chipTextoActivo: {
    color: theme.colors.onAccent,
    fontWeight: '800',
  },
  ayuda: {
    color: theme.colors.secondary,
    fontSize: 12,
    marginTop: 10,
  },
  botones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
});
