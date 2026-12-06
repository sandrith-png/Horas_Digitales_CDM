/** Rutas de certificados: /api/certificados */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/certificado.controller');
const { validar } = require('../middlewares/validacion.middleware');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const reglas = require('../validators/certificado.validator');

const router = Router();

router.use(autenticar);

router.get('/', autorizar('Administrador', 'Profesional Bienestar'), controlador.listar);
router.get(
  '/aprendiz/:idAprendiz',
  reglas.reglasPorAprendiz,
  validar,
  controlador.listarPorAprendiz
);
router.post(
  '/',
  autorizar('Administrador', 'Profesional Bienestar', 'Aprendiz'),
  reglas.reglasEmitir,
  validar,
  controlador.emitir
);
router.get(
  '/:id/pdf',
  autorizar('Administrador', 'Profesional Bienestar', 'Aprendiz'),
  controlador.descargarPdf
);

module.exports = router;
