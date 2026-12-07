/** Normaliza los parámetros de paginación recibidos por query string. */
'use strict';

const LIMITE_POR_DEFECTO = 20;
const LIMITE_MAXIMO = 100;

function obtenerPaginacion(query = {}) {
  const pagina = Math.max(1, Number.parseInt(query.pagina, 10) || 1);
  const limiteSolicitado = Number.parseInt(query.limite, 10) || LIMITE_POR_DEFECTO;
  const limite = Math.min(Math.max(1, limiteSolicitado), LIMITE_MAXIMO);
  return { pagina, limite, desplazamiento: (pagina - 1) * limite };
}

function construirMeta({ pagina, limite, total }) {
  return { pagina, limite, total, totalPaginas: Math.max(1, Math.ceil(total / limite)) };
}

module.exports = { obtenerPaginacion, construirMeta };
