// Filtros rápidos del calendario. Se aplican sobre las fiestas ya traídas del mes.
export const FILTROS_RAPIDOS = [
  { id: 'todas', texto: 'Todas' },
  { id: 'finde', texto: 'Este finde' },
  { id: 'destacadas', texto: '★ Destacadas' },
  { id: 'preventa', texto: 'Con preventa' },
];

function sinTildes(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Viernes 00:00 a lunes 06:00 del fin de semana actual (o el próximo). */
export function rangoDelFinde(hoy = new Date()) {
  const viernes = new Date(hoy);
  const dia = hoy.getDay(); // 0 domingo ... 6 sábado
  const diasHastaViernes = dia === 0 ? -2 : dia === 6 ? -1 : 5 - dia;
  viernes.setDate(hoy.getDate() + diasHastaViernes);
  viernes.setHours(0, 0, 0, 0);
  const lunes = new Date(viernes);
  lunes.setDate(viernes.getDate() + 3);
  lunes.setHours(6, 0, 0, 0);
  return { desde: viernes, hasta: lunes };
}

export function aplicarFiltros(fiestas, { texto = '', filtro = 'todas' }) {
  const buscado = sinTildes(texto.trim());
  const { desde, hasta } = rangoDelFinde();

  return fiestas.filter((fiesta) => {
    if (buscado) {
      const campos = [fiesta.nombre, fiesta.tematica, fiesta.productorNombre, fiesta.ubicacion?.direccion];
      if (!campos.some((campo) => sinTildes(campo).includes(buscado))) return false;
    }
    if (filtro === 'finde') {
      const t = fiesta.fecha?.getTime?.() || 0;
      return t >= desde.getTime() && t < hasta.getTime();
    }
    if (filtro === 'destacadas') return Boolean(fiesta.destacada);
    if (filtro === 'preventa') return Array.isArray(fiesta.preventas) && fiesta.preventas.length > 0;
    return true;
  });
}

/** Saca las fiestas de los productores que el usuario bloqueó. */
export function sinBloqueados(fiestas, bloqueados) {
  if (!bloqueados || Object.keys(bloqueados).length === 0) return fiestas;
  return fiestas.filter((fiesta) => !bloqueados[fiesta.userId]);
}
