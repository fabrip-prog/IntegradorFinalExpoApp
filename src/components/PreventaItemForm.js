import { StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import FechaHoraPicker from './FechaHoraPicker';
import FormInput from './FormInput';
import { theme } from '../theme';
import { fechaATexto, parsearFechaCorta } from '../utils/fechas';

// Inicio y fin se guardan como texto "DD/MM/AAAA HH:MM" (las preventas viejas tienen "DD/MM HH:MM")
export default function PreventaItemForm({ item, index, onChange, onQuitar, errores = {}, fechaFiesta }) {
  const anio = fechaFiesta instanceof Date ? fechaFiesta.getFullYear() : undefined;
  const inicio = parsearFechaCorta(item.inicio, anio);
  const fin = parsearFechaCorta(item.fin, anio);

  // Sugerencias al abrir: el inicio arranca ahora y el fin, el día de la fiesta
  const ahora = new Date();
  ahora.setMinutes(Math.ceil(ahora.getMinutes() / 15) * 15, 0, 0);
  const finSugerido = fechaFiesta instanceof Date ? fechaFiesta : undefined;

  return (
    <View style={styles.tarjeta}>
      <View style={styles.filaEncabezado}>
        <Text style={styles.titulo}>Preventa #{index + 1}</Text>
        <CustomButton titulo="Quitar" variante="peligro" onPress={onQuitar} style={styles.botonQuitar} />
      </View>

      <FormInput
        etiqueta="Nombre"
        value={item.nombre}
        onChangeText={(val) => onChange('nombre', val)}
        placeholder="Ej: Preventa 1 / Early Bird"
        error={errores.nombre}
      />

      <FormInput
        etiqueta="Precio ($)"
        value={item.precio !== undefined && item.precio !== null ? String(item.precio) : ''}
        onChangeText={(val) => onChange('precio', val)}
        placeholder="Ej: 15000"
        keyboardType="numeric"
        error={errores.precio}
      />

      <FechaHoraPicker
        etiqueta="Empieza a venderse"
        titulo="¿Cuándo empieza esta preventa?"
        placeholder="Elegí inicio"
        valor={inicio}
        valorPorDefecto={ahora}
        conAnio={false}
        ayuda={null}
        permitirPasado
        onCambiar={(fecha) => onChange('inicio', fechaATexto(fecha))}
        error={errores.inicio}
      />
      <FechaHoraPicker
        etiqueta="Termina"
        titulo="¿Cuándo termina esta preventa?"
        placeholder="Elegí fin"
        valor={fin}
        valorPorDefecto={inicio || finSugerido}
        conAnio={false}
        ayuda="Tiene que terminar antes de que empiece la fiesta."
        onCambiar={(fecha) => onChange('fin', fechaATexto(fecha))}
        error={errores.fin}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.borderStrong,
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: 16,
    marginBottom: 16,
  },
  filaEncabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titulo: {
    color: theme.colors.accent,
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonQuitar: {
    minHeight: 36,
    paddingHorizontal: 12,
    marginVertical: 0,
  },
});
