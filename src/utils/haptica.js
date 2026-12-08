import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Vibraciones cortitas para confirmar acciones. Si el celular no tiene, no pasa nada.
const disponible = Platform.OS === 'ios' || Platform.OS === 'android';

export function toque() {
  if (disponible) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function exito() {
  if (disponible) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function aviso() {
  if (disponible) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
}
