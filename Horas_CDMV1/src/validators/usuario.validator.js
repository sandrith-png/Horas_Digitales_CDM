/** Reglas de validación para la administración de usuarios internos. */
'use strict';

const { body, param } = require('express-validator');

const reglasId = [param('id').isInt({ min: 1 }).withMessage('Identificador no válido.')];

const reglasCrear = [
  body('nombre')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Indica un nombre entre 3 y 100 caracteres.'),
  body('documento')
    .trim()
    .isNumeric()
    .isLength({ min: 5, max: 20 })
    .withMessage('El documento debe ser numérico y tener entre 5 y 20 dígitos.'),
  body('cargo')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Indica un cargo entre 2 y 100 caracteres.'),
  body('correo').trim().isEmail().withMessage('Ingresa un correo válido.').normalizeEmail(),
  body('idRol')
    .isInt({ min: 1, max: 2 })
    .withMessage('Selecciona Administrador o Profesional Bienestar.'),
];

const reglasActualizar = [...reglasId, ...reglasCrear];

const reglasEstado = [
  ...reglasId,
  body('estado').isBoolean().withMessage('El estado debe ser verdadero o falso.'),
];

module.exports = { reglasId, reglasCrear, reglasActualizar, reglasEstado };