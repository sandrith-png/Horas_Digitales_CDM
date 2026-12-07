/** Controlador de participación de aprendices en actividades. */
'use strict';

const participacionModel = require('../models/participacion.model');
const actividadModel = require('../models/actividad.model');
const aprendizModel = require('../models/aprendiz.model');
const { exito, creado } = require('../utils/respuesta');
const { obtenerPaginacion, construirMeta } = require('../utils/paginacion');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const ESTADO_ASISTIO = 'Asistió';
const ESTADO_NO_ASISTIO = 'No participó';

const listar = asyncHandler(async (req, res) => {
  const { pagina, limite, desplazamiento } = obtenerPaginacion(req.query);
  const filtros = { idAprendiz: req.query.idAprendiz, idActividad: req.query.idActividad };

  const [datos, total] = await Promise.all([
    participacionModel.listar({ ...filtros, limite, desplazamiento }),
    participacionModel.contar(filtros),
  ]);

  return exito(res, { datos, meta: construirMeta({ pagina, limite, total }) });
});

/**
 * Registra la asistencia de un aprendiz a una actividad usando el código
 * del código de validación y el documento del aprendiz.
 */
const registrar = asyncHandler(async (req, res) => {
  const { documento, codigoActividad, firma, estado = ESTADO_ASISTIO } = req.body;

  const aprendiz = await aprendizModel.buscarPorDocumento(documento);
  if (!aprendiz) throw ApiError.noEncontrado('No encontramos un aprendiz con ese documento.');
  if (!aprendiz.estado) throw ApiError.prohibido('El aprendiz se encuentra inactivo.');

  const actividad = await actividadModel.buscarPorCodigoValidacion(codigoActividad);
  if (!actividad) throw ApiError.noEncontrado('El código de validación no es válido.');
  if (!actividad.estado) throw ApiError.prohibido('La actividad ya no está disponible.');

  const duplicada = await participacionModel.existe(aprendiz.id, actividad.id);
  if (duplicada) throw ApiError.conflicto('Este aprendiz ya registró su participación.');

  const horas = estado === ESTADO_ASISTIO ? actividad.horas : 0;
  const id = await participacionModel.registrar({
    idAprendiz: aprendiz.id,
    idActividad: actividad.id,
    horas,
    estado,
    firma,
  });

  const participacion = await participacionModel.buscarPorId(id);
  return creado(res, participacion, 'Participación registrada correctamente.');
});

const actualizarEstado = asyncHandler(async (req, res) => {
  const participacion = await participacionModel.buscarPorId(req.params.id);
  if (!participacion) throw ApiError.noEncontrado('El registro de participación no existe.');

  const actividad = await actividadModel.buscarPorId(participacion.idActividad);
  const horas = req.body.estado === ESTADO_ASISTIO ? actividad.horas : 0;

  await participacionModel.actualizarEstado(req.params.id, { estado: req.body.estado, horas });
  const actualizada = await participacionModel.buscarPorId(req.params.id);

  return exito(res, { datos: actualizada, mensaje: 'Participación actualizada.' });
});

module.exports = { listar, registrar, actualizarEstado, ESTADO_ASISTIO, ESTADO_NO_ASISTIO };
