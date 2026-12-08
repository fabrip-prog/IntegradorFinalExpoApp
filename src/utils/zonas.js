// Las zonas son las 24 jurisdicciones de Argentina. Se usan nombres fijos
// para que el filtro del calendario compare siempre el mismo texto.
export const ZONAS = [
  'CABA',
  'Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
];

// Saca tildes, mayúsculas y prefijos como "Provincia de" para poder comparar
function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^provincia (de|del) /, '')
    .trim();
}

const ALIAS_CABA = [
  'caba',
  'ciudad autonoma de buenos aires',
  'autonomous city of buenos aires',
  'capital federal',
  'ciudad de buenos aires',
];

/**
 * Convierte un resultado de reverseGeocodeAsync en una zona de la lista.
 * Devuelve null si no se puede reconocer.
 * @param {Object} lugar - Resultado de Location.reverseGeocodeAsync
 * @returns {string|null}
 */
export function zonaDesdeLugar(lugar) {
  if (!lugar) return null;

  const region = normalizar(lugar.region);
  const ciudad = normalizar(lugar.city);
  if (ALIAS_CABA.includes(region) || (region === '' && ALIAS_CABA.includes(ciudad))) {
    return 'CABA';
  }

  const encontrada = ZONAS.find((zona) => normalizar(zona) === region);
  if (encontrada) return encontrada;

  // Algunos celulares devuelven "Tierra del Fuego, Antártida..." u otras variantes
  const parecida = ZONAS.find((zona) => region.startsWith(normalizar(zona)));
  return parecida || null;
}
