/** Emisión y verificación de JSON Web Tokens. */
'use strict';

const jwt = require('jsonwebtoken');
require('../config/env');

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * @param {{id:number, rol:string}} usuario
 * @returns {string} Token firmado.
 */
function generarToken(usuario) {
  return jwt.sign({ id: usuario.id, rol: usuario.rol }, JWT_SECRET, {
    expiresIn: '15m',
    issuer: 'cdm-regis',
  });
}

function verificarToken(token) {
  return jwt.verify(token, JWT_SECRET, { issuer: 'cdm-regis' });
}

module.exports = { generarToken, verificarToken };
