'use strict';

const crypto = require('crypto');
const env = require('../config/env');
const recuperacionModel = require('../models/recuperacion.model');

async function crearCodigoRecuperacion(idUsuario) {
  const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const codigoHash = crypto.createHash('sha256').update(codigo).digest('hex');
  const expiraEn = new Date(Date.now() + env.PASSWORD_RESET_MINUTES * 60 * 1000);

  await recuperacionModel.invalidarAnteriores(idUsuario);
  await recuperacionModel.crear({ idUsuario, codigoHash, expiraEn });
  return codigo;
}

module.exports = { crearCodigoRecuperacion };
