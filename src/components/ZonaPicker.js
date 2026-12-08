import { useMemo, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from './Tipografia';
import { theme } from '../theme';
import { ZONAS } from '../utils/zonas';

function sinTildes(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// Botón que muestra la zona elegida y abre una hoja inferior con buscador para cambiarla
export default function ZonaPicker({ valor, onCambiar, etiqueta = 'Zona', error }) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const zonasFiltradas = useMemo(() => {
    const texto = sinTildes(busqueda.trim());
    if (!texto) return ZONAS;
    return ZONAS.filter((zona) => sinTildes(zona).includes(texto));
  }, [busqueda]);

  function cerrar() {
    setAbierto(false);
    setBusqueda('');
  }

  function elegir(zona) {
    onCambiar(zona);
    cerrar();
  }

  return (
    <View style={styles.contenedor}>
      {etiqueta ? <Text style={styles.etiqueta}>{etiqueta}</Text> : null}
      <Pressable
        onPress={() => setAbierto(true)}
        style={({ pressed }) => [styles.selector, error && styles.selectorError, pressed && styles.presionado]}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${valor || 'sin elegir'}`}
      >
        <Text style={valor ? styles.valor : styles.placeholder}>
          {valor || 'Elegí una zona'}
        </Text>
        <Text style={styles.flecha}>▾</Text>
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={abierto} animationType="slide" transparent statusBarTranslucent onRequestClose={cerrar}>
        <KeyboardAvoidingView
          style={styles.fondo}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.areaCerrar} onPress={cerrar} accessibilityLabel="Cerrar" />
          <View style={styles.hoja}>
            <View style={styles.manija} />

            <View style={styles.cabecera}>
              <Text style={styles.tituloHoja}>Elegí la zona</Text>
              <Pressable onPress={cerrar} hitSlop={12} style={styles.botonCerrar} accessibilityLabel="Cerrar">
                <Text style={styles.botonCerrarTexto}>✕</Text>
              </Pressable>
            </View>

            <TextInput
              value={busqueda}
              onChangeText={setBusqueda}
              placeholder="Buscar provincia"
              placeholderTextColor={theme.colors.secondary}
              style={styles.buscador}
              autoCorrect={false}
            />

            <FlatList
              data={zonasFiltradas}
              keyExtractor={(zona) => zona}
              keyboardShouldPersistTaps="handled"
              ItemSeparatorComponent={() => <View style={styles.separador} />}
              ListEmptyComponent={<Text style={styles.sinResultados}>No encontramos esa zona.</Text>}
              renderItem={({ item }) => {
                const elegida = item === valor;
                return (
                  <Pressable
                    onPress={() => elegir(item)}
                    style={({ pressed }) => [
                      styles.opcion,
                      elegida && styles.opcionElegida,
                      pressed && styles.presionado,
                    ]}
                  >
                    <Text style={[styles.opcionTexto, elegida && styles.opcionTextoElegida]}>{item}</Text>
                    {elegida ? <Text style={styles.check}>✓</Text> : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    marginBottom: 16,
  },
  etiqueta: {
    color: theme.colors.secondary,
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  selector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 14,
    minHeight: 50,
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
  flecha: {
    color: theme.colors.secondary,
    fontSize: 16,
  },
  error: {
    color: theme.colors.error,
    fontSize: 13,
    marginTop: 4,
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
    maxHeight: '78%',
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
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tituloHoja: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  botonCerrar: {
    width: 32,
    height: 32,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonCerrarTexto: {
    color: theme.colors.secondary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  buscador: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
    fontSize: 16,
    paddingHorizontal: 14,
    minHeight: 46,
    marginBottom: 8,
  },
  separador: {
    height: 1,
    backgroundColor: theme.colors.surface2,
  },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 50,
    paddingHorizontal: 12,
    borderRadius: theme.radius.sm,
  },
  opcionElegida: {
    backgroundColor: theme.colors.accentSoft,
  },
  opcionTexto: {
    color: theme.colors.text,
    fontSize: 16,
  },
  opcionTextoElegida: {
    color: theme.colors.accent,
    fontWeight: 'bold',
  },
  check: {
    color: theme.colors.accent,
    fontSize: 16,
    fontWeight: '800',
  },
  sinResultados: {
    color: theme.colors.secondary,
    textAlign: 'center',
    marginVertical: 20,
  },
});
