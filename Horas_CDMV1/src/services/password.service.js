/**
 * Cifrado y verificación de contraseñas con bcrypt.
 *
 * Nota importante: el volcado SQL incluido trae contraseñas en texto plano
 * (datos de prueba). `verificar()` contempla ese caso sólo para facilitar la
 * migración; ejecuta `npm run start` y usa el endpoint de cambio de contraseña,
 * o actualiza los registros, para dejar todo cifrado.
 */
'use strict';

const bcrypt = require('bcryptjs');
const env = require('../config/env');

const PREFIJOS_BCRYPT = ['$2a$', '$2b$', '$2y$'];

const estaCifrada = (valor = '') => PREFIJOS_BCRYPT.some((p) => valor.startsWith(p));

async function cifrar(contrasena) {
  return bcrypt.hash(contrasena, env.BCRYPT_ROUNDS);
}

async function verificar(contrasenaPlana, contrasenaGuardada) {
  if (!contrasenaGuardada) return false;
  if (!estaCifrada(contrasenaGuardada)) return contrasenaPlana === contrasenaGuardada;
  return bcrypt.compare(contrasenaPlana, contrasenaGuardada);
}

module.exports = { cifrar, verificar, estaCifrada };
