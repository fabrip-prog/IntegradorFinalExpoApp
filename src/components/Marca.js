import { Image, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import { theme } from '../theme';

// Logo de FiestaApp: la entrada lavanda con destellos menta, y el nombre al lado o abajo
export default function Marca({ tamano = 72, conNombre = true, vertical = true }) {
  return (
    <View style={[styles.contenedor, !vertical && styles.horizontal]} accessibilityRole="header" accessibilityLabel="FiestaApp">
      <View style={[styles.sello, { width: tamano, height: tamano, borderRadius: tamano * 0.3 }]}>
        <Image source={require('../../assets/marca.png')} style={{ width: tamano * 0.86, height: tamano * 0.86 }} />
      </View>
      {conNombre ? (
        <Text style={[styles.nombre, !vertical && styles.nombreHorizontal]}>
          Fiesta<Text style={styles.nombreAcento}>App</Text>
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
  },
  horizontal: {
    flexDirection: 'row',
    gap: 10,
  },
  sello: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nombre: {
    color: theme.colors.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: 14,
  },
  nombreHorizontal: {
    fontSize: 22,
    lineHeight: 28,
    marginTop: 0,
  },
  nombreAcento: {
    color: theme.colors.accent,
  },
});
