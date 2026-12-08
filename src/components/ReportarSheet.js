import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import { MOTIVOS_REPORTE } from '../services/reporteService';
import { theme } from '../theme';

// Hoja inferior para elegir por qué se reporta una fiesta
export default function ReportarSheet({ visible, onElegir, onCerrar }) {
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onCerrar}>
      <View style={styles.fondo}>
        <Pressable style={styles.areaCerrar} onPress={onCerrar} accessibilityLabel="Cerrar" />
        <View style={styles.hoja}>
          <View style={styles.manija} />
          <Text style={styles.titulo}>Reportar fiesta</Text>
          <Text style={styles.subtitulo}>
            Un administrador lo va a revisar. El productor no ve quién la reportó.
          </Text>
          {MOTIVOS_REPORTE.map((motivo) => (
            <Pressable
              key={motivo}
              onPress={() => onElegir(motivo)}
              style={({ pressed }) => [styles.opcion, pressed && styles.presionado]}
            >
              <Text style={styles.opcionTexto}>{motivo}</Text>
              <Text style={styles.flecha}>›</Text>
            </Pressable>
          ))}
          <Pressable onPress={onCerrar} style={styles.cancelar}>
            <Text style={styles.cancelarTexto}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  titulo: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitulo: {
    color: theme.colors.secondary,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 12,
  },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surface2,
  },
  presionado: {
    backgroundColor: theme.colors.surface2,
  },
  opcionTexto: {
    color: theme.colors.text,
    fontSize: 16,
  },
  flecha: {
    color: theme.colors.secondary,
    fontSize: 20,
  },
  cancelar: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 6,
  },
  cancelarTexto: {
    color: theme.colors.secondary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
