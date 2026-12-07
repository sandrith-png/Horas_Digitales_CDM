/** Rutas de catálogos: /api/catalogos */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/catalogo.controller');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const { validar } = require('../middlewares/validacion.middleware');
const reglas = require('../validators/catalogo.validator');

const router = Router();

// Los programas son información pública que necesita el formulario de registro.
router.get('/programas', controlador.programas);
router.get('/fichas', autenticar, controlador.fichas);
router.post('/programas', autenticar, autorizar('Administrador'), reglas.reglasPrograma, validar, controlador.crearPrograma);
router.put('/programas/:id', autenticar, autorizar('Administrador'), reglas.reglasIdPrograma, reglas.reglasPrograma, validar, controlador.actualizarPrograma);
router.delete('/programas/:id', autenticar, autorizar('Administrador'), reglas.reglasIdPrograma, validar, controlador.eliminarPrograma);
router.post('/fichas', autenticar, autorizar('Administrador'), reglas.reglasFicha, validar, controlador.crearFicha);
router.put('/fichas/:id', autenticar, autorizar('Administrador'), reglas.reglasIdFicha, reglas.reglasFicha, validar, controlador.actualizarFicha);
router.delete('/fichas/:id', autenticar, autorizar('Administrador'), reglas.reglasIdFicha, validar, controlador.eliminarFicha);
router.get('/roles', autenticar, autorizar('Administrador'), controlador.roles);
router.get('/permisos', autenticar, autorizar('Administrador'), controlador.permisos);

module.exports = router;
