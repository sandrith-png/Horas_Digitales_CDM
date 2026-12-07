/** Validaciones para programas y fichas de formación. */
'use strict';

const { body, param } = require('express-validator');

const reglasIdPrograma = [param('id').isInt({ min: 1 }).withMessage('Programa no válido.')];
const reglasPrograma = [
  body('nombre')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('El nombre del programa debe tener entre 2 y 150 caracteres.'),
];

const reglasIdFicha = [param('id').isInt({ min: 1 }).withMessage('Ficha no válida.')];
const reglasFicha = [
  body('numero')
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('El número de ficha debe tener entre 1 y 20 caracteres.'),
  body('idPrograma').isInt({ min: 1 }).withMessage('El programa no es válido.'),
];

module.exports = { reglasIdPrograma, reglasPrograma, reglasIdFicha, reglasFicha };