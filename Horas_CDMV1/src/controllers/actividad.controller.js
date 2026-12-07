/** Controlador de actividades de bienestar. */
'use strict';

const actividadModel = require('../models/actividad.model');
const { exito, creado } = require('../utils/respuesta');
const { obtenerPaginacion, construirMeta } = require('../utils/paginacion');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const crypto = require('crypto');

/** Genera el siguiente código con formato ACT001, ACT002, ... */
async function siguienteCodigo() {
  const ultimo = await actividadModel.ultimoConsecutivo();
  return `ACT${String(ultimo + 1).padStart(3, '0')}`;
}

function generarCodigoValidacion() {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bloque = () =>
    Array.from({ length: 4 }, () => caracteres[crypto.randomInt(0, caracteres.length)]).join('');
  return `${bloque()}-${bloque()}-${bloque()}-${bloque()}`;
}

async function siguienteCodigoValidacion() {
  let codigo;
  do {
    codigo = generarCodigoValidacion();
  } while (await actividadModel.buscarPorCodigoValidacion(codigo));
  return codigo;
}

const listar = asyncHandler(async (req, res) => {
  const { pagina, limite, desplazamiento } = obtenerPaginacion(req.query);
  const filtros = {
    busqueda: req.query.busqueda,
    idUsuario: req.query.idUsuario,
    desde: req.query.desde,
    hasta: req.query.hasta,
  };

  const [datos, total] = await Promise.all([
    actividadModel.listar({ ...filtros, limite, desplazamiento }),
    actividadModel.contar(filtros),
  ]);

  return exito(res, { datos, meta: construirMeta({ pagina, limite, total }) });
});

const siguiente = asyncHandler(async (_req, res) => {
  return exito(res, {
    datos: {
      codigo: await siguienteCodigo(),
      codigoValidacion: await siguienteCodigoValidacion(),
    },
  });
});

const obtener = asyncHandler(async (req, res) => {
  const actividad = await actividadModel.buscarPorId(req.params.id);
  if (!actividad) throw ApiError.noEncontrado('La actividad no existe.');
  return exito(res, { datos: actividad });
});

const crear = asyncHandler(async (req, res) => {
  const codigo = req.body.codigo || (await siguienteCodigo());
  const codigoValidacion = req.body.codigoValidacion || (await siguienteCodigoValidacion());

  const existente = await actividadModel.buscarPorCodigo(codigo);
  if (existente) throw ApiError.conflicto('Ya existe una actividad con ese código.');
  const validacionExistente = await actividadModel.buscarPorCodigoValidacion(codigoValidacion);
  if (validacionExistente) throw ApiError.conflicto('Ya existe un código de validación.');

  const actividad = await actividadModel.crear({
    ...req.body,
    codigo,
    codigoValidacion,
    idUsuario: req.usuario.id, // el profesional autenticado es el responsable
  });

  return creado(res, actividad, 'Actividad creada correctamente.');
});

const actualizar = asyncHandler(async (req, res) => {
  const actividad = await actividadModel.buscarPorId(req.params.id);
  if (!actividad) throw ApiError.noEncontrado('La actividad no existe.');

  // Un profesional sólo edita sus propias actividades; el administrador, todas.
  if (req.usuario.rol !== 'Administrador' && actividad.idUsuario !== req.usuario.id) {
    throw ApiError.prohibido('Sólo puedes editar las actividades que tú creaste.');
  }

  const actualizada = await actividadModel.actualizar(req.params.id, req.body);
  return exito(res, { datos: actualizada, mensaje: 'Actividad actualizada correctamente.' });
});

const cambiarEstado = asyncHandler(async (req, res) => {
  const actividad = await actividadModel.buscarPorId(req.params.id);
  if (!actividad) throw ApiError.noEncontrado('La actividad no existe.');

  const actualizada = await actividadModel.cambiarEstado(req.params.id, req.body.estado);
  return exito(res, { datos: actualizada, mensaje: 'Estado de la actividad actualizado.' });
});

const eliminar = asyncHandler(async (req, res) => {
  const actividad = await actividadModel.buscarPorId(req.params.id);
  if (!actividad) throw ApiError.noEncontrado('La actividad no existe.');

  if (req.usuario.rol !== 'Administrador' && actividad.idUsuario !== req.usuario.id) {
    throw ApiError.prohibido('Sólo puedes eliminar las actividades que tú creaste.');
  }

  try {
    await actividadModel.eliminar(req.params.id);
  } catch (error) {
    if (error && (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED')) {
      throw ApiError.conflicto(
        'No se puede eliminar: la actividad ya tiene participaciones registradas.'
      );
    }
    throw error;
  }

  return exito(res, { datos: null, mensaje: 'Actividad eliminada correctamente.' });
});

module.exports = { listar, siguiente, obtener, crear, actualizar, cambiarEstado, eliminar };
