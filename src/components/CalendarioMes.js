import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import { colorDeFiesta, theme } from '../theme';
import { claveDia, DIAS_CORTOS, NOMBRES_MESES, semanasDelMes } from '../utils/calendario';

const MAX_PUNTOS = 3;

// Grilla de un mes. Los días con fiestas llevan un punto del color de cada fiesta.
export default function CalendarioMes({
  mes,
  fiestasPorDia,
  diaSeleccionado,
  onSeleccionarDia,
  onMesAnterior,
  onMesSiguiente,
}) {
  const hoy = claveDia(new Date());
  const semanas = semanasDelMes(mes);

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <Pressable onPress={onMesAnterior} style={styles.flecha} hitSlop={10}>
          <Text style={styles.flechaTexto}>‹</Text>
        </Pressable>
        <Text style={styles.titulo}>
          {NOMBRES_MESES[mes.getMonth()]} {mes.getFullYear()}
        </Text>
        <Pressable onPress={onMesSiguiente} style={styles.flecha} hitSlop={10}>
          <Text style={styles.flechaTexto}>›</Text>
        </Pressable>
      </View>

      <View style={styles.fila}>
        {DIAS_CORTOS.map((dia, index) => (
          <Text key={`dia-${index}`} style={styles.diaSemana}>
            {dia}
          </Text>
        ))}
      </View>

      {semanas.map((semana, indexSemana) => (
        <View key={`semana-${indexSemana}`} style={styles.fila}>
          {semana.map((fecha, indexDia) => {
            if (!fecha) return <View key={`vacio-${indexDia}`} style={styles.casilla} />;

            const clave = claveDia(fecha);
            const fiestas = fiestasPorDia[clave] || [];
            const elegido = clave === diaSeleccionado;
            const esHoy = clave === hoy;

            return (
              <Pressable
                key={clave}
                onPress={() => onSeleccionarDia(elegido ? null : clave)}
                style={[styles.casilla, elegido && styles.casillaElegida]}
              >
                <Text
                  style={[
                    styles.numero,
                    esHoy && styles.numeroHoy,
                    fiestas.length > 0 && styles.numeroConFiesta,
                    elegido && styles.numeroElegido,
                  ]}
                >
                  {fecha.getDate()}
                </Text>
                <View style={styles.puntos}>
                  {fiestas.slice(0, MAX_PUNTOS).map((fiesta) => (
                    <View
                      key={fiesta.id}
                      style={[styles.punto, { backgroundColor: colorDeFiesta(fiesta.color) }]}
                    />
                  ))}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: 12,
  },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  flecha: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  flechaTexto: {
    color: theme.colors.accent,
    fontSize: 28,
    fontWeight: 'bold',
  },
  titulo: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: 'bold',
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
    marginBottom: 6,
  },
  casilla: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.sm,
  },
  casillaElegida: {
    backgroundColor: theme.colors.accent,
  },
  numero: {
    color: theme.colors.secondary,
    fontSize: 15,
  },
  numeroHoy: {
    color: theme.colors.accent,
    fontWeight: '800',
  },
  numeroConFiesta: {
    color: theme.colors.text,
    fontWeight: 'bold',
  },
  numeroElegido: {
    color: theme.colors.onAccent,
    fontWeight: '800',
  },
  puntos: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
    marginTop: 3,
  },
  punto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
