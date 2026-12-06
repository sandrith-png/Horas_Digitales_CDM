/**
 * Autenticación por JWT y autorización por rol.
 *
 * `verificarToken` valida el token y adjunta `req.usuario`.
 * `autorizar('Administrador', ...)` restringe el acceso por nombre de rol.
 */
'use strict';

const ApiError = require('../utils/ApiError');
const { verificarToken: validarJwt } = require('../services/token.service');
const usuarioModel = require('../models/usuario.model');

async function verificarToken(req, _res, next) {
  const cabecera = req.headers.authorization;
  if (!cabecera) {
    return next(ApiError.noAutorizado('Falta el token de autenticación.'));
  }

  const coincidencia = cabecera.trim().match(/^Bearer(?:\s+(\S+))?$/i);
  if (!coincidencia) {
    return next(ApiError.noAutorizado('El token no es válido.'));
  }
  if (!coincidencia[1]) {
    return next(ApiError.noAutorizado('Falta el token de autenticación.'));
  }

  let claims;
  try {
    claims = validarJwt(coincidencia[1]);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.noAutorizado('El token ha expirado.'));
    }
    if (error.name === 'JsonWebTokenError' || error.name === 'NotBeforeError') {
      return next(ApiError.noAutorizado('El token no es válido.'));
    }
    return next(error);
  }

  if (
    !claims ||
    typeof claims !== 'object' ||
    !Number.isInteger(claims.id) ||
    claims.id < 1 ||
    typeof claims.rol !== 'string'
  ) {
    return next(ApiError.noAutorizado('El token no es válido.'));
  }

  try {
    const usuario = await usuarioModel.buscarPorId(claims.id);
    if (!usuario || !usuario.estado) {
      return next(ApiError.noAutorizado('La cuenta no existe o está inactiva.'));
    }
    req.usuario = usuario;
    return next();
  } catch (error) {
    return next(error);
  }
}

function autorizar(...rolesPermitidos) {
  return (req, _res, next) => {
    if (!req.usuario) return next(ApiError.noAutorizado());
    if (!rolesPermitidos.includes(req.usuario.rol)) return next(ApiError.prohibido());
    return next();
  };
}

module.exports = { verificarToken, autenticar: verificarToken, autorizar };
