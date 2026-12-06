/**
 * Envuelve controladores asíncronos para que cualquier rechazo llegue
 * al middleware de errores sin necesidad de try/catch repetido.
 * @param {Function} fn Controlador async.
 */
'use strict';

module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
