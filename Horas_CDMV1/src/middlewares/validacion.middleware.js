/** Recolecta los resultados de express-validator y corta la petición si hay errores. */
'use strict';

const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validar(req, _res, next) {
  const resultado = validationResult(req);
  if (resultado.isEmpty()) return next();

  const detalles = resultado.array().map((fallo) => ({
    campo: fallo.path || fallo.param,
    mensaje: fallo.msg,
  }));

  return next(ApiError.solicitudIncorrecta('Los datos enviados no son válidos.', detalles));
}

module.exports = { validar };
