import { Component } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Tipografia';
import CustomButton from './CustomButton';
import Icono from './Icono';
import { theme } from '../theme';

// Si una pantalla falla al dibujarse, en lugar de cerrar la app mostramos un aviso con "Reintentar".
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    if (__DEV__) console.error('ErrorBoundary', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <View style={styles.contenedor}>
        <View style={styles.circulo}>
          <Icono nombre="alert-circle-outline" tamano={36} color={theme.colors.accent} />
        </View>
        <Text style={styles.titulo}>Algo salió mal</Text>
        <Text style={styles.texto}>
          Tuvimos un problema al mostrar esta pantalla. Tus datos están a salvo.
        </Text>
        <CustomButton titulo="Reintentar" onPress={() => this.setState({ error: null })} style={styles.boton} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  circulo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.colors.surface3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  titulo: {
    ...theme.type.subtitulo,
    color: theme.colors.text,
    textAlign: 'center',
  },
  texto: {
    ...theme.type.cuerpo,
    color: theme.colors.secondary,
    textAlign: 'center',
    marginTop: 8,
  },
  boton: {
    marginTop: 20,
    minWidth: 200,
  },
});
