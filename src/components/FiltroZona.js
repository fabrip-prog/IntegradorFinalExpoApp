import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import { theme } from '../theme';

// Dos pestañas: las fiestas de la zona del usuario o las de todo el país
export default function FiltroZona({ zona, soloMiZona, onCambiar }) {
  const opciones = [
    { valor: true, texto: zona || 'Mi zona', deshabilitada: !zona },
    { valor: false, texto: 'Todas', deshabilitada: false },
  ];

  return (
    <View style={styles.contenedor}>
      {opciones.map((opcion) => {
        const activa = soloMiZona === opcion.valor;
        return (
          <Pressable
            key={opcion.texto}
            disabled={opcion.deshabilitada}
            onPress={() => onCambiar(opcion.valor)}
            style={[styles.opcion, activa && styles.opcionActiva, opcion.deshabilitada && styles.opcionApagada]}
          >
            <Text style={[styles.texto, activa && styles.textoActivo]} numberOfLines={1}>
              {opcion.texto}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: 4,
    marginBottom: 12,
  },
  opcion: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  opcionActiva: {
    backgroundColor: theme.colors.accent,
  },
  opcionApagada: {
    opacity: 0.4,
  },
  texto: {
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },
  textoActivo: {
    color: theme.colors.background,
  },
});
