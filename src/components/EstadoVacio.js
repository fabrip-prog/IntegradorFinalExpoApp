import { StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import Icono from './Icono';
import { theme } from '../theme';

// Pantalla vacía con ilustración, un texto claro y una acción opcional
export default function EstadoVacio({ icono = 'sparkles-outline', titulo, texto, accion, onAccion, compacto = false }) {
  return (
    <View style={[styles.contenedor, compacto && styles.compacto]}>
      <View style={styles.circulo}>
        <Icono nombre={icono} tamano={34} color={theme.colors.accent} />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
      {texto ? <Text style={styles.texto}>{texto}</Text> : null}
      {accion && onAccion ? (
        <CustomButton titulo={accion} onPress={onAccion} style={styles.boton} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
  },
  compacto: {
    paddingVertical: 24,
  },
  circulo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  titulo: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  texto: {
    color: theme.colors.secondary,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
  },
  boton: {
    marginTop: 16,
    minWidth: 200,
  },
});
