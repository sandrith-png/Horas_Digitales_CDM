/** Rutas de aprendices: /api/aprendices */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/aprendiz.controller');
const { validar } = require('../middlewares/validacion.middleware');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const reglas = require('../validators/aprendiz.validator');

const router = Router();
const GESTORES = ['Administrador', 'Profesional Bienestar'];

router.use(autenticar);

router.get('/', autorizar(...GESTORES), reglas.reglasListado, validar, controlador.listar);
router.get('/:id', reglas.reglasId, validar, controlador.obtener);
router.get('/:id/horas', reglas.reglasId, validar, controlador.resumenHoras);
router.post('/', autorizar(...GESTORES), reglas.reglasCrear, validar, controlador.crear);
router.put(
  '/:id',
  autorizar(...GESTORES),
  reglas.reglasActualizar,
  validar,
  controlador.actualizar
);
router.patch(
  '/:id/estado',
  autorizar('Administrador'),
  reglas.reglasEstado,
  validar,
  controlador.cambiarEstado
);

module.exports = router;
