import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const OPCIONES = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 5],
  quality: 1,
};

// El flyer se guarda dentro de la fiesta en Firestore (máximo 1 MB por documento),
// así que se achica a 480 px de ancho y se comprime: queda en unos 40 a 80 KB.
const ANCHO_FLYER = 480;
const CALIDAD_FLYER = 0.5;

/**
 * Achica la imagen y la devuelve como data URI ("data:image/jpeg;base64,...").
 * Ese texto sirve directo como uri de <Image> en cualquier celular.
 */
async function achicarImagen(uri) {
  const contexto = ImageManipulator.manipulate(uri);
  contexto.resize({ width: ANCHO_FLYER });
  const imagen = await contexto.renderAsync();
  const resultado = await imagen.saveAsync({
    compress: CALIDAD_FLYER,
    format: SaveFormat.JPEG,
    base64: true,
  });
  return `data:image/jpeg;base64,${resultado.base64}`;
}

export async function elegirDeGaleria() {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) {
    throw new Error('No diste permiso para acceder a tus fotos.');
  }

  const resultado = await ImagePicker.launchImageLibraryAsync(OPCIONES);
  if (resultado.canceled) return null;
  return achicarImagen(resultado.assets[0].uri);
}

export async function sacarFoto() {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();
  if (!permiso.granted) {
    throw new Error('No diste permiso para usar la cámara.');
  }

  const resultado = await ImagePicker.launchCameraAsync(OPCIONES);
  if (resultado.canceled) return null;
  return achicarImagen(resultado.assets[0].uri);
}
