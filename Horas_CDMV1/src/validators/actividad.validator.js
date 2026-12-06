/** Reglas de validación para actividades y participación. */
'use strict';

const { body, param } = require('express-validator');

const reglasId = [param('id').isInt({ min: 1 }).withMessage('Identificador no válido.')];

const reglasCrearActividad = [
  body('codigo')
    .optional()
    .trim()
    .matches(/^ACT\d{3,}$/)
    .withMessage('El código debe tener el formato ACT001.'),
  body('codigoValidacion')
    .optional()
    .trim()
    .matches(/^[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/)
    .withMessage('El código de validación debe tener el formato XXXX-XXXX-XXXX-XXXX.'),
  body('nombre')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Indica el nombre de la actividad.'),
  body('descripcion')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede superar 500 caracteres.'),
  body('fecha').isISO8601().withMessage('Indica una fecha válida (AAAA-MM-DD).'),
  body('horas').isInt({ min: 1, max: 40 }).withMessage('Las horas deben estar entre 1 y 40.'),
];

const reglasActualizarActividad = [...reglasId, ...reglasCrearActividad.slice(1)];

const reglasEstado = [
  ...reglasId,
  body('estado').isBoolean().withMessage('El estado debe ser verdadero o falso.'),
];

const reglasRegistrarParticipacion = [
  body('documento')
    .trim()
    .isNumeric()
    .isLength({ min: 5, max: 20 })
    .withMessage('El documento debe ser numérico y tener entre 5 y 20 dígitos.'),
  body('codigoActividad')
    .trim()
    .matches(/^[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/)
    .withMessage('El código de validación debe tener el formato XXXX-XXXX-XXXX-XXXX.'),
  body('estado')
    .optional()
    .isIn(['Asistió', 'No participó'])
    .withMessage('El estado de participación no es válido.'),
  body('firma')
    .optional()
    .isLength({ max: 5000 })
    .withMessage('La firma digital es demasiado extensa.'),
];

const reglasEstadoParticipacion = [
  ...reglasId,
  body('estado')
    .isIn(['Asistió', 'No participó'])
    .withMessage('El estado de participación no es válido.'),
];

module.exports = {
  reglasId,
  reglasCrearActividad,
  reglasActualizarActividad,
  reglasEstado,
  reglasRegistrarParticipacion,
  reglasEstadoParticipacion,
};
