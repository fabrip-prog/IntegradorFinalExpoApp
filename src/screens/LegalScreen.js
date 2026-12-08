import { ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/Tipografia';
import { ACTUALIZADO, PRIVACIDAD, TERMINOS } from '../legal/textos';
import { theme } from '../theme';

// Política de privacidad o Términos, leídos desde src/legal/textos.js
export default function LegalScreen({ route }) {
  const documento = route?.params?.documento === 'terminos' ? TERMINOS : PRIVACIDAD;

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo} accessibilityRole="header">
        {documento.titulo}
      </Text>
      <Text style={styles.fecha}>Última actualización: {ACTUALIZADO}</Text>
      {documento.secciones.map((seccion) => (
        <Text key={seccion.titulo}>
          <Text style={styles.seccion}>{`${seccion.titulo}\n`}</Text>
          {seccion.parrafos.map((parrafo, i) => (
            <Text key={i} style={styles.parrafo}>{`${parrafo}\n\n`}</Text>
          ))}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contenedor: {
    padding: 20,
    paddingBottom: 48,
  },
  titulo: {
    ...theme.type.titulo,
    color: theme.colors.text,
  },
  fecha: {
    color: theme.colors.secondary,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },
  seccion: {
    ...theme.type.seccion,
    color: theme.colors.accent,
  },
  parrafo: {
    ...theme.type.cuerpo,
    color: theme.colors.textSoft,
  },
});
