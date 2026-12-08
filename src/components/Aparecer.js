import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

// Entrada suave: sube unos pixeles y aparece. `retraso` permite escalonar listas.
// Si la persona activó "Reducir movimiento", aparece sin animación.
export default function Aparecer({ children, retraso = 0, distancia = 12, style }) {
  const valor = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelado = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reducir) => {
        if (cancelado) return;
        if (reducir) {
          valor.setValue(1);
          return;
        }
        Animated.timing(valor, {
          toValue: 1,
          duration: 320,
          delay: Math.min(retraso, 400),
          useNativeDriver: true,
        }).start();
      });
    return () => {
      cancelado = true;
    };
  }, [valor, retraso]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: valor,
          transform: [{ translateY: valor.interpolate({ inputRange: [0, 1], outputRange: [distancia, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
