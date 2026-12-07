/**
 * Formato único de respuesta de la API.
 * Todas las respuestas comparten la misma forma para simplificar el frontend.
 */
'use strict';

function exito(res, { datos = null, mensaje = 'Operación exitosa.', estado = 200, meta } = {}) {
  const cuerpo = { ok: true, mensaje, datos };
  if (meta) cuerpo.meta = meta;
  return res.status(estado).json(cuerpo);
}

function creado(res, datos, mensaje = 'Registro creado correctamente.') {
  return exito(res, { datos, mensaje, estado: 201 });
}

module.exports = { exito, creado };
