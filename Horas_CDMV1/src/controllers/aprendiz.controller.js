/** Controlador de aprendices. */
'use strict';

const aprendizModel = require('../models/aprendiz.model');
const participacionModel = require('../models/participacion.model');
const { exito, creado } = require('../utils/respuesta');
const { obtenerPaginacion, construirMeta } = require('../utils/paginacion');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const HORAS_META = 40;

const listar = asyncHandler(async (req, res) => {
  const { pagina, limite, desplazamiento } = obtenerPaginacion(req.query);
  const filtros = { busqueda: req.query.busqueda, idFicha: req.query.idFicha };

  const [datos, total] = await Promise.all([
    aprendizModel.listar({ ...filtros, limite, desplazamiento }),
    aprendizModel.contar(filtros),
  ]);

  return exito(res, { datos, meta: construirMeta({ pagina, limite, total }) });
});

const obtener = asyncHandler(async (req, res) => {
  const aprendiz = await aprendizModel.buscarPorId(req.params.id);
  if (!aprendiz) throw ApiError.noEncontrado('El aprendiz no existe.');
  return exito(res, { datos: aprendiz });
});

const crear = asyncHandler(async (req, res) => {
  const existente = await aprendizModel.buscarPorDocumento(req.body.documento);
  if (existente) throw ApiError.conflicto('Ya existe un aprendiz con ese documento.');

  const aprendiz = await aprendizModel.crear(req.body);
  return creado(res, aprendiz, 'Aprendiz registrado correctamente.');
});

const actualizar = asyncHandler(async (req, res) => {
  const aprendiz = await aprendizModel.buscarPorId(req.params.id);
  if (!aprendiz) throw ApiError.noEncontrado('El aprendiz no existe.');

  const documentoExistente = await aprendizModel.buscarPorDocumento(req.body.documento);
  if (documentoExistente && documentoExistente.id !== aprendiz.id) {
    throw ApiError.conflicto('Ya existe otro aprendiz con ese documento.');
  }

  const actualizado = await aprendizModel.actualizar(req.params.id, req.body);
  return exito(res, { datos: actualizado, mensaje: 'Aprendiz actualizado correctamente.' });
});

const cambiarEstado = asyncHandler(async (req, res) => {
  const aprendiz = await aprendizModel.buscarPorId(req.params.id);
  if (!aprendiz) throw ApiError.noEncontrado('El aprendiz no existe.');

  const actualizado = await aprendizModel.cambiarEstado(req.params.id, req.body.estado);
  return exito(res, { datos: actualizado, mensaje: 'Estado actualizado.' });
});

/** Resumen de horas del aprendiz: acumuladas, meta y porcentaje de avance. */
const resumenHoras = asyncHandler(async (req, res) => {
  const aprendiz = await aprendizModel.buscarPorId(req.params.id);
  if (!aprendiz) throw ApiError.noEncontrado('El aprendiz no existe.');

  const { limite, desplazamiento } = obtenerPaginacion(req.query);
  const [horasAcumuladas, historial] = await Promise.all([
    aprendizModel.totalHoras(aprendiz.id),
    participacionModel.listar({ idAprendiz: aprendiz.id, limite, desplazamiento }),
  ]);

  const porcentaje = Math.min(100, Math.round((horasAcumuladas / HORAS_META) * 100));

  return exito(res, {
    datos: {
      aprendiz,
      horasAcumuladas,
      horasMeta: HORAS_META,
      horasPendientes: Math.max(0, HORAS_META - horasAcumuladas),
      porcentaje,
      cumpleMeta: horasAcumuladas >= HORAS_META,
      historial,
    },
  });
});

module.exports = { listar, obtener, crear, actualizar, cambiarEstado, resumenHoras, HORAS_META };
