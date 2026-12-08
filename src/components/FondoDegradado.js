import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

// Un velo de color muy suave arriba de la pantalla que se funde con el azul noche.
// Le da profundidad a las pantallas de bienvenida sin brillos ni neón.
export default function FondoDegradado({ color = theme.colors.accent, alto = 420 }) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={[color + '2E', color + '0D', theme.colors.background + '00']}
      locations={[0, 0.55, 1]}
      style={[StyleSheet.absoluteFill, { height: alto }]}
    />
  );
}
