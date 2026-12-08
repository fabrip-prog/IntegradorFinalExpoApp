import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import Icono from './Icono';
import { theme } from '../theme';

// Fila de lista para el Perfil y pantallas de ajustes: ícono, título, detalle y flecha
export default function FilaAjuste({ icono, titulo, detalle, valor, onPress, peligro = false, ultima = false, insignia }) {
  const color = peligro ? theme.colors.error : theme.colors.text;
  const contenido = (
    <>
      {icono ? (
        <View style={[styles.icono, peligro && styles.iconoPeligro]}>
          <Icono nombre={icono} tamano={18} color={peligro ? theme.colors.error : theme.colors.accent} />
        </View>
      ) : null}
      <View style={styles.textos}>
        <Text style={[styles.titulo, { color }]}>{titulo}</Text>
        {detalle ? <Text style={styles.detalle}>{detalle}</Text> : null}
      </View>
      {insignia ? (
        <View style={styles.insignia}>
          <Text style={styles.insigniaTexto}>{insignia}</Text>
        </View>
      ) : null}
      {valor !== undefined && valor !== null ? <Text style={styles.valor}>{valor}</Text> : null}
      {onPress ? <Icono nombre="chevron-forward" tamano={18} color={theme.colors.secondary} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.fila, !ultima && styles.separador]}>{contenido}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detalle ? `${titulo}. ${detalle}` : titulo}
      style={({ pressed }) => [styles.fila, !ultima && styles.separador, pressed && styles.presionado]}
    >
      {contenido}
    </Pressable>
  );
}

// Grupo de filas con título, como en los ajustes del celular
export function GrupoAjustes({ titulo, children }) {
  return (
    <View style={styles.grupo}>
      {titulo ? <Text style={styles.tituloGrupo}>{titulo}</Text> : null}
      <View style={styles.tarjeta}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: {
    marginTop: 24,
  },
  tituloGrupo: {
    color: theme.colors.secondary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
  },
  tarjeta: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    overflow: 'hidden',
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  separador: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderStrong,
  },
  presionado: {
    backgroundColor: theme.colors.surface2,
  },
  icono: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoPeligro: {
    backgroundColor: theme.colors.errorSoft,
  },
  textos: {
    flex: 1,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '600',
  },
  detalle: {
    color: theme.colors.secondary,
    fontSize: 13,
    lineHeight: 17,
    marginTop: 2,
  },
  valor: {
    color: theme.colors.secondary,
    fontSize: 15,
    fontWeight: '600',
  },
  insignia: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insigniaTexto: {
    color: theme.colors.onAccent,
    fontSize: 12,
    fontWeight: '800',
  },
});
