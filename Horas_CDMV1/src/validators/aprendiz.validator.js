/** Reglas de validación para el módulo de aprendices. */
'use strict';

const { body, param, query } = require('express-validator');

const reglasId = [param('id').isInt({ min: 1 }).withMessage('Identificador no válido.')];

const reglasListado = [
  query('pagina')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un entero positivo.'),
  query('limite')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe estar entre 1 y 100.'),
  query('idFicha').optional().isInt({ min: 1 }).withMessage('Ficha no válida.'),
];

const reglasCrear = [
  body('documento')
    .trim()
    .isNumeric()
    .isLength({ min: 5, max: 20 })
    .withMessage('El documento debe ser numérico y tener entre 5 y 20 dígitos.'),
  body('nombres')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Indica los nombres del aprendiz.'),
  body('apellidos')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Indica los apellidos del aprendiz.'),
  body('correo')
    .trim()
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido.')
    .normalizeEmail(),
  body('idFicha').isInt({ min: 1 }).withMessage('Selecciona una ficha válida.'),
];

const reglasActualizar = [
  ...reglasId,
  body('documento')
    .trim()
    .isNumeric()
    .isLength({ min: 5, max: 20 })
    .withMessage('El documento debe ser numérico y tener entre 5 y 20 dígitos.'),
  body('nombres')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Indica los nombres del aprendiz.'),
  body('apellidos')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Indica los apellidos del aprendiz.'),
  body('correo')
    .trim()
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido.')
    .normalizeEmail(),
  body('idFicha').isInt({ min: 1 }).withMessage('Selecciona una ficha válida.'),
];

const reglasEstado = [
  ...reglasId,
  body('estado').isBoolean().withMessage('El estado debe ser verdadero o falso.'),
];

module.exports = { reglasId, reglasListado, reglasCrear, reglasActualizar, reglasEstado };
