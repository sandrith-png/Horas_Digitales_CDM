/** Rutas de autenticación: /api/auth */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/auth.controller');
const { validar } = require('../middlewares/validacion.middleware');
const { verificarToken } = require('../middlewares/auth.middleware');
const { limitadorAuth } = require('../middlewares/limitador.middleware');
const reglas = require('../validators/auth.validator');

const router = Router();

router.post('/registro', limitadorAuth, reglas.reglasRegistro, validar, controlador.registrar);
router.post(
  '/iniciar-sesion',
  limitadorAuth,
  reglas.reglasLogin,
  validar,
  controlador.iniciarSesion
);
router.get('/perfil', verificarToken, controlador.perfil);
router.patch(
  '/contrasena',
  verificarToken,
  reglas.reglasCambioContrasena,
  validar,
  controlador.cambiarContrasena
);
router.post(
  '/establecer-contrasena',
  limitadorAuth,
  reglas.reglasEstablecerContrasena,
  validar,
  controlador.establecerContrasenaInicial
);
router.post(
  '/recuperar-contrasena',
  limitadorAuth,
  reglas.reglasSolicitarRecuperacion,
  validar,
  controlador.solicitarRecuperacion
);
router.post(
  '/confirmar-recuperacion',
  limitadorAuth,
  reglas.reglasConfirmarRecuperacion,
  validar,
  controlador.confirmarRecuperacion
);
router.get(
  '/aprendices/:documento',
  limitadorAuth,
  reglas.reglasDocumento,
  validar,
  controlador.consultarAprendiz
);

module.exports = router;
