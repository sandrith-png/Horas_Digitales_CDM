/** Rutas de reportes: /api/reportes */
'use strict';

const { Router } = require('express');
const controlador = require('../controllers/reporte.controller');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');

const router = Router();

router.use(autenticar, autorizar('Administrador', 'Profesional Bienestar'));

router.get('/resumen', controlador.resumen);
router.get('/profesionales', controlador.porProfesional);
router.get('/actividades', controlador.porActividad);
router.get('/fichas', controlador.porFicha);
router.get('/horas-aprendices', controlador.horasPorAprendiz);
router.get('/:reporte/exportar', controlador.exportar);

module.exports = router;
