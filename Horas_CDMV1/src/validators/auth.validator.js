/** Reglas de validación para el módulo de autenticación. */
'use strict';

const { body, param } = require('express-validator');

const reglasLogin = [
  body('correo')
    .trim()
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido.')
    .normalizeEmail(),
  body('contrasena')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres.'),
];

const reglasCambioContrasena = [
  body('contrasenaActual').notEmpty().withMessage('Indica tu contraseña actual.'),
  body('contrasenaNueva')
    .isLength({ min: 8 })
    .withMessage('La nueva contraseña debe tener al menos 8 caracteres.')
    .matches(/[A-Za-z]/)
    .withMessage('La nueva contraseña debe incluir al menos una letra.')
    .matches(/\d/)
    .withMessage('La nueva contraseña debe incluir al menos un número.'),
];

const reglasDocumento = [
  param('documento')
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('El documento debe tener entre 5 y 20 caracteres.')
    .isNumeric()
    .withMessage('El documento sólo admite números.'),
];

const reglasRegistro = [
  body('nombres').trim().isLength({ min: 2, max: 100 }).withMessage('Indica los nombres.'),
  body('apellidos').trim().isLength({ min: 2, max: 100 }).withMessage('Indica los apellidos.'),
  body('documento')
    .trim()
    .isNumeric()
    .isLength({ min: 5, max: 20 })
    .withMessage('El documento debe ser numérico y tener entre 5 y 20 dígitos.'),
  body('correo').trim().isEmail().withMessage('Ingresa un correo válido.').normalizeEmail(),
  body('contrasena')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres.')
    .matches(/[A-Za-z]/)
    .withMessage('La contraseña debe incluir una letra.')
    .matches(/\d/)
    .withMessage('La contraseña debe incluir un número.'),
  body('idFicha').optional().isInt({ min: 1 }).withMessage('La ficha no es válida.'),
  body('idPrograma').optional().isInt({ min: 1 }).withMessage('El programa no es válido.'),
  body('numeroFicha')
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('La ficha no es válida.'),
];

const reglasSolicitarRecuperacion = [
  body('correo')
    .trim()
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido.')
    .normalizeEmail(),
];

const reglasConfirmarRecuperacion = [
  body('correo')
    .trim()
    .isEmail()
    .withMessage('Ingresa un correo electrónico válido.')
    .normalizeEmail(),
  body('codigo')
    .trim()
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('El código no es válido.'),
  body('contrasenaNueva')
    .isLength({ min: 8 })
    .withMessage('La nueva contraseña debe tener al menos 8 caracteres.')
    .matches(/[A-Za-z]/)
    .withMessage('La nueva contraseña debe incluir al menos una letra.')
    .matches(/\d/)
    .withMessage('La nueva contraseña debe incluir al menos un número.'),
];

const reglasEstablecerContrasena = [
  body('correo').trim().isEmail().withMessage('Ingresa un correo válido.').normalizeEmail(),
  body('codigo')
    .trim()
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('El código debe tener seis dígitos.'),
  body('contrasenaNueva')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres.')
    .matches(/[A-Za-z]/)
    .withMessage('La contraseña debe incluir una letra.')
    .matches(/\d/)
    .withMessage('La contraseña debe incluir un número.'),
];

module.exports = {
  reglasLogin,
  reglasCambioContrasena,
  reglasDocumento,
  reglasRegistro,
  reglasSolicitarRecuperacion,
  reglasConfirmarRecuperacion,
  reglasEstablecerContrasena,
};
