/** Reglas de validación para certificados. */
'use strict';

const { body, param } = require('express-validator');

const reglasEmitir = [
  body('idAprendiz').isInt({ min: 1 }).withMessage('Selecciona un aprendiz válido.'),
];

const reglasPorAprendiz = [
  param('idAprendiz').isInt({ min: 1 }).withMessage('Identificador de aprendiz no válido.'),
];

module.exports = { reglasEmitir, reglasPorAprendiz };
