/**
 * CDM Regis — Configuración de la aplicación Express.
 *
 * El archivo no levanta el servidor: sólo arma la aplicación. Así se puede
 * importar tal cual en pruebas automatizadas sin abrir un puerto.
 *
 * Orden de middlewares (importa):
 *   seguridad → parseo → registro → estáticos → API → 404 → errores
 */
'use strict';

const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const rutasApi = require('./routes');
const { limitadorGeneral } = require('./middlewares/limitador.middleware');
const { noEncontrado, manejadorErrores } = require('./middlewares/error.middleware');

const app = express();

// Necesario si la aplicación se publica detrás de un proxy (Nginx, Render, etc.)
app.set('trust proxy', 1);
app.disable('x-powered-by');

// ---------- Seguridad ----------
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

// ---------- Parseo del cuerpo ----------
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(compression());

// ---------- Registro de peticiones ----------
app.use(morgan(env.esProduccion ? 'combined' : 'dev'));

// ---------- Archivos estáticos (frontend) ----------
app.use(
  express.static(path.join(__dirname, '..', 'public'), {
    maxAge: env.esProduccion ? '7d' : 0,
    extensions: ['html'],
  })
);

// ---------- API ----------
app.use('/api', limitadorGeneral, rutasApi);

// ---------- Rutas no encontradas y manejo de errores ----------
app.use(noEncontrado);
app.use(manejadorErrores);

module.exports = app;
