/** Controlador de autenticación: inicio de sesión, perfil y cambio de contraseña. */
'use strict';

const usuarioModel = require('../models/usuario.model');
const aprendizModel = require('../models/aprendiz.model');
const { generarToken } = require('../services/token.service');
const { cifrar, verificar } = require('../services/password.service');
const { exito } = require('../utils/respuesta');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const recuperacionModel = require('../models/recuperacion.model');
const { enviarCodigoRecuperacion } = require('../services/correo.service');
const env = require('../config/env');
const logger = require('../utils/logger');
const crypto = require('crypto');

/** Quita la contraseña antes de devolver el usuario al cliente. */
const sinClave = ({ contrasena: _omitida, ...resto }) => resto;

const iniciarSesion = asyncHandler(async (req, res) => {
  const { correo, contrasena } = req.body;

  const usuario = await usuarioModel.buscarPorCorreoConClave(correo);
  // Mensaje genérico: no revelamos si el correo existe o si falló la clave.
  if (!usuario) throw ApiError.noAutorizado('Correo o contraseña incorrectos.');
  if (!usuario.estado) throw ApiError.prohibido('Tu cuenta se encuentra inactiva.');

  const coincide = await verificar(contrasena, usuario.contrasena);
  if (!coincide) throw ApiError.noAutorizado('Correo o contraseña incorrectos.');

  const token = generarToken(usuario);
  const permisos = await usuarioModel.permisosDeRol(usuario.idRol);

  return exito(res, {
    mensaje: 'Inicio de sesión exitoso.',
    datos: { token, usuario: sinClave(usuario), permisos },
  });
});

const perfil = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorId(req.usuario.id);
  if (!usuario) throw ApiError.noEncontrado('El usuario ya no existe.');

  const permisos = await usuarioModel.permisosDeRol(usuario.idRol);
  const aprendiz = await aprendizModel.buscarPorCorreo(usuario.correo);
  return exito(res, { datos: { usuario, aprendiz, permisos } });
});

const cambiarContrasena = asyncHandler(async (req, res) => {
  const { contrasenaActual, contrasenaNueva } = req.body;

  const usuario = await usuarioModel.buscarPorCorreoConClave(req.usuario.correo);
  if (!usuario) throw ApiError.noEncontrado('El usuario ya no existe.');

  const coincide = await verificar(contrasenaActual, usuario.contrasena);
  if (!coincide) throw ApiError.solicitudIncorrecta('La contraseña actual no es correcta.');

  await usuarioModel.actualizarContrasena(usuario.id, await cifrar(contrasenaNueva));
  return exito(res, { mensaje: 'Contraseña actualizada correctamente.' });
});

const activarCuenta = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorCorreoConClave(req.body.correo);
  if (!usuario || usuario.contrasena) {
    throw ApiError.solicitudIncorrecta('El código de activación no es válido.');
  }

  const registro = await recuperacionModel.buscarVigente(usuario.id);
  const codigoHash = crypto.createHash('sha256').update(req.body.codigo).digest('hex');
  if (!registro || registro.codigoHash !== codigoHash) {
    throw ApiError.solicitudIncorrecta('El código de activación no es válido o ya expiró.');
  }

  await usuarioModel.actualizarContrasena(usuario.id, await cifrar(req.body.contrasenaNueva));
  await recuperacionModel.consumir(registro.id);
  return exito(res, { mensaje: 'Cuenta activada correctamente. Ya puedes iniciar sesión.' });
});

/**
 * Solicita un código de recuperación de contraseña. Siempre responde con
 * éxito (exista o no el correo) para no revelar qué correos están registrados.
 */
const solicitarRecuperacion = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorCorreoConClave(req.body.correo);
  const mensaje = 'Si el correo está registrado, te enviamos un código de recuperación.';

  if (usuario && usuario.estado) {
    const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
    const codigoHash = crypto.createHash('sha256').update(codigo).digest('hex');
    const expiraEn = new Date(Date.now() + env.PASSWORD_RESET_MINUTES * 60 * 1000);

    await recuperacionModel.invalidarAnteriores(usuario.id);
    await recuperacionModel.crear({ idUsuario: usuario.id, codigoHash, expiraEn });
    try {
      await enviarCodigoRecuperacion(usuario.correo, codigo);
    } catch (error) {
      // El envío de correo no debe romper el flujo ni revelar detalles del proveedor SMTP.
      logger.error('No fue posible enviar el correo de recuperación:', error.message);
    }
  }

  return exito(res, { mensaje });
});

/** Confirma el código de recuperación y establece la nueva contraseña. */
const confirmarRecuperacion = asyncHandler(async (req, res) => {
  const usuario = await usuarioModel.buscarPorCorreoConClave(req.body.correo);
  if (!usuario) throw ApiError.solicitudIncorrecta('El código no es válido o ya expiró.');

  const registro = await recuperacionModel.buscarVigente(usuario.id);
  const codigoHash = crypto.createHash('sha256').update(req.body.codigo).digest('hex');
  if (!registro || registro.codigoHash !== codigoHash) {
    throw ApiError.solicitudIncorrecta('El código no es válido o ya expiró.');
  }

  await usuarioModel.actualizarContrasena(usuario.id, await cifrar(req.body.contrasenaNueva));
  await recuperacionModel.consumir(registro.id);
  return exito(res, { mensaje: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.' });
});

/**
 * Consulta pública de un aprendiz por documento, usada por la vista de
 * autorregistro. No expone datos sensibles adicionales.
 */
const consultarAprendiz = asyncHandler(async (req, res) => {
  const aprendiz = await aprendizModel.buscarPorDocumento(req.params.documento);
  if (!aprendiz) throw ApiError.noEncontrado('No encontramos un aprendiz con ese documento.');

  return exito(res, {
    datos: {
      id: aprendiz.id,
      nombres: aprendiz.nombres,
      apellidos: aprendiz.apellidos,
      ficha: aprendiz.ficha,
      programa: aprendiz.programa,
    },
  });
});

const registrar = asyncHandler(async (req, res) => {
  const contrasena = await cifrar(req.body.contrasena);
  const idAprendiz = await aprendizModel.registrarCuenta({
    ...req.body,
    contrasena,
  });

  return exito(res, {
    datos: { idAprendiz },
    mensaje: 'Cuenta creada con éxito. Ahora puedes iniciar sesión.',
  });
});

module.exports = {
  iniciarSesion,
  perfil,
  cambiarContrasena,
  activarCuenta,
  solicitarRecuperacion,
  confirmarRecuperacion,
  consultarAprendiz,
  registrar,
};
