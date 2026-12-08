// Completa app.json con datos que no van al repositorio (se leen de .env o de las variables de EAS).
// En Android, react-native-maps usa Google Maps y necesita una API key propia para funcionar
// en la versión publicada (en Expo Go funciona sin ella).
module.exports = ({ config }) => {
  const mapsKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY;
  const projectId = process.env.EAS_PROJECT_ID;

  return {
    ...config,
    android: {
      ...config.android,
      ...(mapsKey ? { config: { ...(config.android?.config || {}), googleMaps: { apiKey: mapsKey } } } : {}),
    },
    extra: {
      ...(config.extra || {}),
      ...(projectId ? { eas: { projectId } } : {}),
    },
  };
};
