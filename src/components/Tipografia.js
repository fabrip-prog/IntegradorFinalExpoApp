import { forwardRef } from 'react';
import { StyleSheet, Text as RNText, TextInput as RNTextInput } from 'react-native';
import { theme } from '../theme';

// Con fuentes propias, cada peso es una familia distinta (Figtree_700Bold, etc.).
// Estos Text y TextInput leen el fontWeight del estilo y eligen la familia de Figtree que corresponde,
// así las pantallas siguen escribiendo fontWeight: 'bold' como siempre.
const PESOS = {
  normal: theme.fonts.regular,
  100: theme.fonts.regular,
  200: theme.fonts.regular,
  300: theme.fonts.regular,
  400: theme.fonts.regular,
  500: theme.fonts.medium,
  600: theme.fonts.semibold,
  bold: theme.fonts.bold,
  700: theme.fonts.bold,
  800: theme.fonts.extrabold,
  900: theme.fonts.extrabold,
};

function conFigtree(style) {
  const plano = StyleSheet.flatten(style) || {};
  if (plano.fontFamily) return plano;
  const { fontWeight = 'normal', ...resto } = plano;
  return { ...resto, fontFamily: PESOS[fontWeight] || theme.fonts.regular };
}

// Respeta el tamaño de letra que eligió la persona en su celular, con un tope
// para que los diseños no se rompan con los tamaños más grandes.
const ESCALA_MAXIMA = 1.35;

export const Text = forwardRef(function Text({ style, ...props }, ref) {
  return <RNText ref={ref} maxFontSizeMultiplier={ESCALA_MAXIMA} style={conFigtree(style)} {...props} />;
});

export const TextInput = forwardRef(function TextInput({ style, ...props }, ref) {
  return (
    <RNTextInput
      ref={ref}
      maxFontSizeMultiplier={ESCALA_MAXIMA}
      placeholderTextColor={theme.colors.secondary}
      selectionColor={theme.colors.accent}
      style={conFigtree(style)}
      {...props}
    />
  );
});
