import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from './Tipografia';
import { theme } from '../theme';
import { FILTROS_RAPIDOS } from '../utils/filtrosFiestas';

// Buscador por texto y chips de filtros rápidos
export default function BuscadorFiestas({ texto, onCambiarTexto, filtro, onCambiarFiltro }) {
  return (
    <View style={styles.contenedor}>
      <View style={styles.buscador}>
        <Text style={styles.lupa}>⌕</Text>
        <TextInput
          value={texto}
          onChangeText={onCambiarTexto}
          placeholder="Buscar por nombre, temática o productor"
          placeholderTextColor={theme.colors.secondary}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
        />
        {texto ? (
          <Pressable onPress={() => onCambiarTexto('')} hitSlop={10} accessibilityLabel="Borrar búsqueda">
            <Text style={styles.borrar}>✕</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTROS_RAPIDOS.map((opcion) => {
          const activo = filtro === opcion.id;
          return (
            <Pressable
              key={opcion.id}
              onPress={() => onCambiarFiltro(opcion.id)}
              style={[styles.chip, activo && styles.chipActivo]}
            >
              <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{opcion.texto}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 12,
  },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  lupa: {
    color: theme.colors.secondary,
    fontSize: 20,
    marginRight: 6,
  },
  input: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 15,
    paddingVertical: 10,
  },
  borrar: {
    color: theme.colors.secondary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  chips: {
    gap: 8,
    paddingTop: 10,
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
});
