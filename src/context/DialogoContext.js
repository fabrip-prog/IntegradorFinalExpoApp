import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Tipografia';
import Icono from '../components/Icono';
import { theme } from '../theme';
import { aviso, exito } from '../utils/haptica';

// Pop ups propios con el estilo de la app, en lugar de Alert.alert (que no se puede personalizar).
//
// Uso:
//   const { confirmar, avisar } = useDialogo();
//   const ok = await confirmar({ titulo, mensaje, textoConfirmar: 'Eliminar', peligro: true });
//   avisar({ titulo: 'Listo', mensaje: '...', tipo: 'exito' });

const TIPOS = {
  info: { icono: 'information', color: theme.colors.accent },
  exito: { icono: 'checkmark', color: theme.colors.mint },
  error: { icono: 'alert', color: theme.colors.error },
  peligro: { icono: 'alert', color: theme.colors.error },
  pregunta: { icono: 'help', color: theme.colors.accent },
};

const DialogoContext = createContext({
  confirmar: async () => false,
  avisar: () => {},
});

export function DialogoProvider({ children }) {
  const [dialogo, setDialogo] = useState(null);
  const resolverRef = useRef(null);

  const cerrar = useCallback((resultado) => {
    resolverRef.current?.(resultado);
    resolverRef.current = null;
    setDialogo(null);
  }, []);

  const confirmar = useCallback(
    ({ titulo, mensaje, textoConfirmar = 'Aceptar', textoCancelar = 'Cancelar', peligro = false, tipo }) =>
      new Promise((resolver) => {
        resolverRef.current?.(false);
        resolverRef.current = resolver;
        setDialogo({
          titulo,
          mensaje,
          tipo: tipo || (peligro ? 'peligro' : 'pregunta'),
          botones: [
            { texto: textoCancelar, variante: 'cancelar', valor: false },
            { texto: textoConfirmar, variante: peligro ? 'peligro' : 'primario', valor: true },
          ],
        });
      }),
    []
  );

  const avisar = useCallback(
    ({ titulo, mensaje, tipo = 'error', textoBoton = 'Entendido' }) =>
      new Promise((resolver) => {
        resolverRef.current?.(false);
        resolverRef.current = resolver;
        setDialogo({
          titulo,
          mensaje,
          tipo,
          botones: [{ texto: textoBoton, variante: 'primario', valor: true }],
        });
      }),
    []
  );

  return (
    <DialogoContext.Provider value={{ confirmar, avisar }}>
      {children}
      <Dialogo dialogo={dialogo} onCerrar={cerrar} />
    </DialogoContext.Provider>
  );
}

export function useDialogo() {
  return useContext(DialogoContext);
}

function Dialogo({ dialogo, onCerrar }) {
  const animacion = useRef(new Animated.Value(0)).current;
  const visible = Boolean(dialogo);

  useEffect(() => {
    if (!visible) return;
    if (dialogo?.tipo === 'exito') exito();
    else if (dialogo?.tipo === 'error' || dialogo?.tipo === 'peligro') aviso();
    animacion.setValue(0);
    Animated.timing(animacion, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, animacion]);

  if (!dialogo) return null;

  const { icono, color } = TIPOS[dialogo.tipo] || TIPOS.info;
  const cancelable = dialogo.botones.some((b) => b.variante === 'cancelar');

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => onCerrar(false)}>
      <Animated.View style={[styles.fondo, { opacity: animacion }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => (cancelable ? onCerrar(false) : null)}
          accessibilityLabel="Cerrar"
        />
        <Animated.View
          style={[
            styles.tarjeta,
            { borderColor: `${color}40` },
            {
              transform: [
                { scale: animacion.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
              ],
            },
          ]}
          accessibilityViewIsModal
        >
          <View style={[styles.icono, { borderColor: color, backgroundColor: `${color}1A` }]}>
            <Icono nombre={icono} tamano={26} color={color} />
          </View>

          <Text style={styles.titulo} accessibilityRole="header">
            {dialogo.titulo}
          </Text>
          {dialogo.mensaje ? <Text style={styles.mensaje}>{dialogo.mensaje}</Text> : null}

          <View style={[styles.botones, dialogo.botones.length === 1 && styles.botonesUno]}>
            {dialogo.botones.map((boton) => (
              <BotonDialogo key={boton.texto} boton={boton} onPress={() => onCerrar(boton.valor)} />
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

function BotonDialogo({ boton, onPress }) {
  const estilos = {
    primario: { fondo: theme.colors.accent, texto: theme.colors.background, borde: theme.colors.accent },
    peligro: { fondo: theme.colors.error, texto: theme.colors.onAccent, borde: theme.colors.error },
    cancelar: { fondo: 'transparent', texto: theme.colors.text, borde: theme.colors.borderStrong },
  }[boton.variante];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        { backgroundColor: estilos.fondo, borderColor: estilos.borde },
        pressed && styles.botonPresionado,
      ]}
      accessibilityRole="button"
    >
      <Text style={[styles.botonTexto, { color: estilos.texto }]}>{boton.texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(5,5,8,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  tarjeta: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 18,
    alignItems: 'center',
  },
  icono: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  titulo: {
    color: theme.colors.text,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  mensaje: {
    color: theme.colors.secondary,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
  },
  botones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    alignSelf: 'stretch',
  },
  botonesUno: {
    justifyContent: 'center',
  },
  boton: {
    flex: 1,
    minHeight: 46,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  botonPresionado: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  botonTexto: {
    fontSize: 15,
    fontWeight: 'bold',
  },
});
