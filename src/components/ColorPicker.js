import { Pressable, StyleSheet, View } from 'react-native';
import { COLORES_FIESTA, colorDeFiesta, theme } from '../theme';

export { COLORES_FIESTA };

export default function ColorPicker({ valor, onCambiar }) {
  const actual = colorDeFiesta(valor);
  return (
    <View style={styles.fila}>
      {COLORES_FIESTA.map((color) => (
        <Pressable
          key={color}
          onPress={() => onCambiar(color)}
          accessibilityRole="radio"
          accessibilityState={{ selected: actual === color }}
          accessibilityLabel={`Color ${color}`}
          style={[styles.aro, actual === color && styles.seleccionado]}
        >
          <View style={[styles.circulo, { backgroundColor: color }]} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  aro: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circulo: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  seleccionado: {
    borderColor: theme.colors.text,
  },
});
