export const NOMBRES_MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

// La semana arranca el lunes, como en los calendarios de Argentina
export const DIAS_CORTOS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export function inicioDeMes(fecha) {
  return new Date(fecha.getFullYear(), fecha.getMonth(), 1);
}

export function sumarMeses(fecha, cantidad) {
  return new Date(fecha.getFullYear(), fecha.getMonth() + cantidad, 1);
}

/** Clave "AAAA-MM-DD" para agrupar fiestas por día (en hora local). */
export function claveDia(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/**
 * Arma las semanas del mes para dibujar la grilla.
 * Cada semana tiene 7 casillas: un Date o null para los huecos antes del 1 y después del último día.
 * @param {Date} mes - Cualquier fecha del mes
 * @returns {Array<Array<Date|null>>}
 */
export function semanasDelMes(mes) {
  const anio = mes.getFullYear();
  const numeroMes = mes.getMonth();
  const diasEnMes = new Date(anio, numeroMes + 1, 0).getDate();
  // getDay(): 0 domingo ... 6 sábado. Se corre para que el lunes sea 0.
  const huecosAntes = (new Date(anio, numeroMes, 1).getDay() + 6) % 7;

  const casillas = [];
  for (let i = 0; i < huecosAntes; i += 1) casillas.push(null);
  for (let dia = 1; dia <= diasEnMes; dia += 1) casillas.push(new Date(anio, numeroMes, dia));
  while (casillas.length % 7 !== 0) casillas.push(null);

  const semanas = [];
  for (let i = 0; i < casillas.length; i += 7) semanas.push(casillas.slice(i, i + 7));
  return semanas;
}

/**
 * Agrupa las fiestas por día: { 'AAAA-MM-DD': [fiesta, ...] }
 */
export function agruparPorDia(fiestas) {
  return fiestas.reduce((grupos, fiesta) => {
    if (!(fiesta.fecha instanceof Date)) return grupos;
    const clave = claveDia(fiesta.fecha);
    grupos[clave] = [...(grupos[clave] || []), fiesta];
    return grupos;
  }, {});
}
