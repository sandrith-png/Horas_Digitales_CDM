/** Controlador de administración de usuarios internos. */
'use strict';

const usuarioModel = require('../models/usuario.model');
const catalogoModel = require('../models/catalogo.model');
const recuperacionModel = require('../models/recuperacion.model');
const { enviarCodigoActivacion } = require('../services/correo.service');
const { exito, creado } = require('../utils/respuesta');
const { obtenerPaginacion, construirMeta } = require('../utils/paginacion');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const crypto = require('crypto');
const env = require('../config/env');

const ROLES_INTERNOS = new Set(['Administrador', 'Profesional Bienestar']);

const listar = asyncHandler(async (req, res) => {
  const { pagina, limite, desplazamiento } = obtenerPaginacion(req.query);
  const [datos, total] = await Promise.all([
    usuarioModel.listar({ limite, desplazamiento }),
    usuarioModel.contar(),
  ]);

  return exito(res, { datos, meta: construirMeta({ pagina, limite, total }) });
});

const crear = asyncHandler(async (req, res) => {
  const roles = await catalogoModel.listarRoles();
  const rol = roles.find((item) => Number(item.id) === Number(req.body.idRol));
  if (!rol || !ROLES_INTERNOS.has(rol.nombre)) {
    throw ApiError.solicitudIncorrecta('Solo puedes crear administradores o profesionales de bienestar.');
  }

  const existente = await usuarioModel.buscarPorCorreoConClave(req.body.correo);
  if (existente) throw ApiError.conflicto('Ya existe un usuario con ese correo.');

  const usuario = await usuarioModel.crear({
    nombre: req.body.nombre.trim(),
    documento: req.body.documento.trim(),
    cargo: req.body.cargo.trim(),
    correo: req.body.correo.trim().toLowerCase(),
    idRol: rol.id,
  });

  const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  const codigoHash = crypto.createHash('sha256').update(codigo).digest('hex');
  const expiraEn = new Date(Date.now() + env.PASSWORD_RESET_MINUTES * 60 * 1000);

  try {
    await recuperacionModel.invalidarAnteriores(usuario.id);
    await recuperacionModel.crear({ idUsuario: usuario.id, codigoHash, expiraEn });
  } catch (error) {
    await usuarioModel.eliminar(usuario.id);
    throw error;
  }

  let mensaje = 'Usuario creado. Revisa el correo para activarlo.';
  try {
    await enviarCodigoActivacion(usuario.correo, codigo);
  } catch (error) {
    // El usuario ya quedó creado: un fallo de envío no debe perder el registro.
    logger.error('No fue posible enviar el correo de activación:', error.message);
    mensaje = 'Usuario creado, pero no fue posible enviar el correo de activación. Contacta al administrador del sistema.';
  }

  return creado(res, { id: usuario.id, correo: usuario.correo }, mensaje);
});

const actualizar = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorId(req.params.id);
  if (!usuario) throw ApiError.noEncontrado('El usuario no existe.');

  const roles = await catalogoModel.listarRoles();
  const rol = roles.find((item) => Number(item.id) === Number(req.body.idRol));
  if (!rol || !ROLES_INTERNOS.has(rol.nombre)) {
    throw ApiError.solicitudIncorrecta('Solo puedes asignar Administrador o Profesional Bienestar.');
  }

  const existente = await usuarioModel.buscarPorCorreoConClave(req.body.correo);
  if (existente && Number(existente.id) !== Number(usuario.id)) {
    throw ApiError.conflicto('Ya existe otro usuario con ese correo.');
  }

  const actualizado = await usuarioModel.actualizar(req.params.id, {
    nombre: req.body.nombre.trim(),
    documento: req.body.documento.trim(),
    cargo: req.body.cargo.trim(),
    correo: req.body.correo.trim().toLowerCase(),
    idRol: rol.id,
  });

  return exito(res, { datos: actualizado, mensaje: 'Usuario actualizado correctamente.' });
});

const cambiarEstado = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorId(req.params.id);
  if (!usuario) throw ApiError.noEncontrado('El usuario no existe.');
  if (Number(usuario.id) === Number(req.usuario.id)) {
    throw ApiError.solicitudIncorrecta('No puedes deshabilitar tu propia cuenta.');
  }

  const actualizado = await usuarioModel.cambiarEstado(req.params.id, req.body.estado);
  return exito(res, { datos: actualizado, mensaje: 'Estado actualizado.' });
});

const eliminar = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorId(req.params.id);
  if (!usuario) throw ApiError.noEncontrado('El usuario no existe.');
  if (Number(usuario.id) === Number(req.usuario.id)) {
    throw ApiError.solicitudIncorrecta('No puedes eliminar tu propia cuenta.');
  }

  try {
    await recuperacionModel.eliminarPorUsuario(usuario.id);
    await usuarioModel.eliminar(req.params.id);
  } catch (error) {
    if (error && (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED')) {
      throw ApiError.conflicto(
        'No se puede eliminar: el usuario tiene actividades u otros registros asociados. Deshabilítalo en su lugar.'
      );
    }
    throw error;
  }

  return exito(res, { mensaje: 'Usuario eliminado correctamente.' });
});

module.exports = { listar, crear, actualizar, cambiarEstado, eliminar };