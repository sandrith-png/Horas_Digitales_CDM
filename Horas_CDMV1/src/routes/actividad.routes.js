/** Rutas de actividades: /api/actividades */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/actividad.controller');
const { validar } = require('../middlewares/validacion.middleware');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const reglas = require('../validators/actividad.validator');

const router = Router();
const GESTORES = ['Administrador', 'Profesional Bienestar'];

router.use(autenticar);

router.get('/', controlador.listar);
router.get('/siguiente-codigo', autorizar(...GESTORES), controlador.siguiente);
router.get('/:id', reglas.reglasId, validar, controlador.obtener);
router.post('/', autorizar(...GESTORES), reglas.reglasCrearActividad, validar, controlador.crear);
router.put(
  '/:id',
  autorizar(...GESTORES),
  reglas.reglasActualizarActividad,
  validar,
  controlador.actualizar
);
router.patch(
  '/:id/estado',
  autorizar(...GESTORES),
  reglas.reglasEstado,
  validar,
  controlador.cambiarEstado
);
router.delete('/:id', autorizar(...GESTORES), reglas.reglasId, validar, controlador.eliminar);

module.exports = router;
