import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

// Íconos de línea (Ionicons viene incluido en Expo). Reemplazan a los emojis.
export default function Icono({ nombre, tamano = 20, color = theme.colors.text, style }) {
  return <Ionicons name={nombre} size={tamano} color={color} style={style} accessibilityElementsHidden importantForAccessibility="no" />;
}
