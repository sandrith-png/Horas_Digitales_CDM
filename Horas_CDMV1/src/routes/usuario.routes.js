/** Rutas de administración de usuarios internos: /api/usuarios */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/usuario.controller');
const { validar } = require('../middlewares/validacion.middleware');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const reglas = require('../validators/usuario.validator');

const router = Router();

router.use(autenticar, autorizar('Administrador'));
router.get('/', controlador.listar);
router.post('/', reglas.reglasCrear, validar, controlador.crear);
router.put('/:id', reglas.reglasActualizar, validar, controlador.actualizar);
router.patch('/:id/estado', reglas.reglasEstado, validar, controlador.cambiarEstado);
router.delete('/:id', reglas.reglasId, validar, controlador.eliminar);

module.exports = router;