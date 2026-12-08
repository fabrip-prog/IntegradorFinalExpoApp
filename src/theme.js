// Estilo de FiestaApp: azul noche con lavanda y menta (basado en el diseño "Joda", opción C).
// Todo color, tamaño de letra, borde y espacio de la app sale de acá.

const colors = {
  // Fondos, de más oscuro a más claro
  background: '#0F1522',
  card: '#182032',
  surface2: '#232C45',
  surface3: '#2C3751',
  tabBar: '#131A29',

  // Bordes
  border: '#232C42',
  borderStrong: '#2E3852',

  // Texto
  text: '#E6EAF2',
  textSoft: '#C9D1E3',
  secondary: '#9AA6BF',

  // Acentos
  accent: '#9DB7FF', // lavanda: acción principal, día elegido, links
  onAccent: '#0F1522', // texto sobre lavanda, menta o rojo
  accentSoft: '#9DB7FF1F',
  accentBorder: '#9DB7FF59',
  mint: '#86D9C3', // verificado, gratis, estados positivos
  mintSoft: '#293C48',
  error: '#FF8F8F',
  errorSoft: '#3A2230',
  errorBorder: '#5A2E3C',
  warning: '#F2C879',
};

// Figtree se carga en App.js con expo-font. Cada peso es una familia distinta.
const fonts = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  extrabold: 'Figtree_800ExtraBold',
};

// Escala de texto: título, sección, cuerpo y datos chicos
const type = {
  titulo: { fontSize: 30, lineHeight: 35, fontWeight: '800', letterSpacing: -0.4 },
  subtitulo: { fontSize: 22, lineHeight: 27, fontWeight: '800', letterSpacing: -0.2 },
  seccion: { fontSize: 18, lineHeight: 23, fontWeight: '700' },
  cuerpo: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  etiqueta: { fontSize: 14, lineHeight: 18, fontWeight: '600' },
  chico: { fontSize: 13, lineHeight: 17, fontWeight: '500' },
};

const radius = {
  sm: 12,
  md: 16,
  lg: 22,
  pill: 999,
};

const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const theme = { colors, fonts, type, radius, spacing };

// Colores que puede elegir el productor para su fiesta (suaves, no neón)
export const COLORES_FIESTA = ['#9DB7FF', '#86D9C3', '#F2A7C3', '#F2C879', '#F59E8B', '#C3A6F5'];

// Las fiestas viejas se guardaron con colores neón: los pasamos a su versión suave
const NEON_A_SUAVE = {
  '#39FF14': '#86D9C3',
  '#FF00FF': '#F2A7C3',
  '#00FFFF': '#9DB7FF',
  '#FFD700': '#F2C879',
  '#FF4500': '#F59E8B',
  '#8A2BE2': '#C3A6F5',
};

export function colorDeFiesta(color) {
  if (!color) return colors.accent;
  return NEON_A_SUAVE[String(color).toUpperCase()] || color;
}

// Fondo oscuro teñido con el color de la fiesta (para franjas y pastillas)
export function fondoDeFiesta(color) {
  return colorDeFiesta(color) + '26';
}
