/** Rutas de participación: /api/participaciones */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/participacion.controller');
const { validar } = require('../middlewares/validacion.middleware');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const reglas = require('../validators/actividad.validator');

const router = Router();

router.use(autenticar);

router.get('/', controlador.listar);
router.post('/', reglas.reglasRegistrarParticipacion, validar, controlador.registrar);
router.patch(
  '/:id/estado',
  autorizar('Administrador', 'Profesional Bienestar'),
  reglas.reglasEstadoParticipacion,
  validar,
  controlador.actualizarEstado
);

module.exports = router;
