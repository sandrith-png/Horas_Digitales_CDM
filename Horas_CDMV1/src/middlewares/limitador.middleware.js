/** Límites de peticiones para mitigar abuso y ataques de fuerza bruta. */
'use strict';

const rateLimit = require('express-rate-limit');

const limitadorGeneral = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, mensaje: 'Demasiadas peticiones. Intenta de nuevo en unos minutos.' },
});

const limitadorAuth = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    mensaje: 'Demasiados intentos de inicio de sesión. Espera unos minutos antes de reintentar.',
  },
});

module.exports = { limitadorGeneral, limitadorAuth };
