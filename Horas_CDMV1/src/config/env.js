/**
 * Carga y valida las variables de entorno.
 * La clave JWT es obligatoria en todos los entornos.
 */
'use strict';

require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const esProduccion = NODE_ENV === 'production';

if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  throw new Error('Falta la variable de entorno obligatoria: JWT_SECRET');
}

const requeridas = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const faltantes = requeridas.filter((clave) => !process.env[clave]);

if (faltantes.length && esProduccion) {
  throw new Error(`Faltan variables de entorno obligatorias: ${faltantes.join(', ')}`);
}

const env = {
  NODE_ENV,
  esProduccion,
  PORT: Number(process.env.PORT) || 3000,
  CORS_ORIGIN: (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean),

  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: Number(process.env.DB_PORT) || 3306,
  DB_USER: process.env.DB_USER || 'root',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'horas_bienestar_cdm',
  DB_CONNECTION_LIMIT: Number(process.env.DB_CONNECTION_LIMIT) || 10,

  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || '',
  SMTP_FROM: process.env.SMTP_FROM || process.env.SMTP_USER || '',
  PASSWORD_RESET_MINUTES: Number(process.env.PASSWORD_RESET_MINUTES) || 15,
  APP_URL: process.env.APP_URL || 'http://localhost:3000',

  JWT_SECRET: process.env.JWT_SECRET,
  BCRYPT_ROUNDS: Number(process.env.BCRYPT_ROUNDS) || 10,
};

module.exports = env;
