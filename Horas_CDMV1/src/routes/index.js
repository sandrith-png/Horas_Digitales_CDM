/**
 * Enrutador principal de la API.
 * Cada módulo se monta bajo su propio prefijo para mantener las URL predecibles.
 */
'use strict';

const { Router } = require('express');

const router = Router();

/** Comprobación de salud del servicio (útil para monitoreo y despliegues). */
router.get('/salud', (_req, res) =>
  res.json({ ok: true, servicio: 'CDM Regis API', marcaTiempo: new Date().toISOString() })
);

router.use('/auth', require('./auth.routes'));
router.use('/aprendices', require('./aprendiz.routes'));
router.use('/actividades', require('./actividad.routes'));
router.use('/participaciones', require('./participacion.routes'));
router.use('/certificados', require('./certificado.routes'));
router.use('/reportes', require('./reporte.routes'));
router.use('/catalogos', require('./catalogo.routes'));
router.use('/usuarios', require('./usuario.routes'));

module.exports = router;
