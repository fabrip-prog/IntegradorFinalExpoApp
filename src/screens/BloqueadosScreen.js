import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text } from '../components/Tipografia';
import EstadoVacio from '../components/EstadoVacio';
import { GrupoAjustes } from '../components/FilaAjuste';
import FilaAjuste from '../components/FilaAjuste';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import { desbloquearProductor } from '../services/usuarioService';
import { theme } from '../theme';

// Productores que el usuario bloqueó: sus fiestas no aparecen en el calendario ni en el mapa
export default function BloqueadosScreen() {
  const { usuario, perfil } = useAuth();
  const { avisar } = useDialogo();
  const [quitando, setQuitando] = useState(null);
  const bloqueados = Object.entries(perfil?.bloqueados || {});

  async function desbloquear(productorId) {
    setQuitando(productorId);
    try {
      await desbloquearProductor(usuario.uid, productorId);
    } catch {
      avisar({ titulo: 'No se pudo desbloquear', mensaje: 'Probá de nuevo.' });
    } finally {
      setQuitando(null);
    }
  }

  if (bloqueados.length === 0) {
    return (
      <ScrollView style={styles.flex}>
        <EstadoVacio
          icono="shield-checkmark-outline"
          titulo="No bloqueaste a nadie"
          texto={'Si un productor publica algo que no querés ver, entrá a una de sus fiestas y tocá "Bloquear productor".'}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.contenedor}>
      <Text style={styles.texto}>No vas a ver sus fiestas en el calendario ni en el mapa.</Text>
      <GrupoAjustes>
        {bloqueados.map(([id, nombre], i) => (
          <FilaAjuste
            key={id}
            icono="person-remove-outline"
            titulo={nombre}
            detalle={quitando === id ? 'Desbloqueando…' : 'Tocá para desbloquear'}
            onPress={quitando ? undefined : () => desbloquear(id)}
            ultima={i === bloqueados.length - 1}
          />
        ))}
      </GrupoAjustes>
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
    paddingBottom: 40,
  },
  texto: {
    ...theme.type.cuerpo,
    color: theme.colors.secondary,
  },
});
