/** Manejo centralizado de errores y de rutas no encontradas. */
'use strict';

const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const logger = require('../utils/logger');

/** Traduce códigos de error de MySQL a errores de aplicación legibles. */
function traducirErrorSql(error) {
  switch (error.code) {
    case 'ER_DUP_ENTRY':
      return ApiError.conflicto('Ya existe un registro con esos datos.');
    case 'ER_NO_REFERENCED_ROW':
    case 'ER_NO_REFERENCED_ROW_2':
      return ApiError.solicitudIncorrecta('El registro relacionado no existe.');
    case 'ER_ROW_IS_REFERENCED':
    case 'ER_ROW_IS_REFERENCED_2':
      return ApiError.conflicto('No se puede eliminar: el registro está en uso.');
    case 'ECONNREFUSED':
    case 'PROTOCOL_CONNECTION_LOST':
      return new ApiError(503, 'La base de datos no está disponible en este momento.');
    default:
      return null;
  }
}

function noEncontrado(req, _res, next) {
  next(ApiError.noEncontrado(`Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function manejadorErrores(error, req, res, _next) {
  let fallo = error;

  if (!(fallo instanceof ApiError)) {
    fallo = traducirErrorSql(error) || new ApiError(500, 'Ocurrió un error inesperado.');
  }

  if (fallo.estado >= 500) {
    logger.error(`${req.method} ${req.originalUrl}`, error);
  }

  const cuerpo = { ok: false, mensaje: fallo.mensaje, detalles: fallo.detalles || [] };
  if (!env.esProduccion && error.stack) cuerpo.stack = error.stack;

  res.status(fallo.estado || 500).json(cuerpo);
}

module.exports = { noEncontrado, manejadorErrores };
