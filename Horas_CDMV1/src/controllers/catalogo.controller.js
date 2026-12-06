/** Controlador de catálogos (programas, fichas, roles y permisos). */
'use strict';

const catalogoModel = require('../models/catalogo.model');
const { exito, creado } = require('../utils/respuesta');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const programas = asyncHandler(async (_req, res) =>
  exito(res, { datos: await catalogoModel.listarProgramas() })
);

const fichas = asyncHandler(async (_req, res) =>
  exito(res, { datos: await catalogoModel.listarFichas() })
);

const crearPrograma = asyncHandler(async (req, res) => {
  const programa = await catalogoModel.crearPrograma(req.body.nombre.trim());
  return creado(res, programa, 'Programa creado correctamente.');
});

const actualizarPrograma = asyncHandler(async (req, res) => {
  const existente = await catalogoModel.buscarProgramaPorId(req.params.id);
  if (!existente) throw ApiError.noEncontrado('El programa no existe.');
  const programa = await catalogoModel.actualizarPrograma(req.params.id, req.body.nombre.trim());
  return exito(res, { datos: programa, mensaje: 'Programa actualizado correctamente.' });
});

const eliminarPrograma = asyncHandler(async (req, res) => {
  const existente = await catalogoModel.buscarProgramaPorId(req.params.id);
  if (!existente) throw ApiError.noEncontrado('El programa no existe.');
  if (await catalogoModel.contarFichasPorPrograma(req.params.id)) {
    throw ApiError.conflicto('No se puede eliminar un programa que tiene fichas asociadas.');
  }
  await catalogoModel.eliminarPrograma(req.params.id);
  return exito(res, { mensaje: 'Programa eliminado correctamente.' });
});

const crearFicha = asyncHandler(async (req, res) => {
  const programa = await catalogoModel.buscarProgramaPorId(req.body.idPrograma);
  if (!programa) throw ApiError.solicitudIncorrecta('El programa indicado no existe.');
  const ficha = await catalogoModel.crearFicha(req.body.numero.trim(), req.body.idPrograma);
  return creado(res, ficha, 'Ficha creada correctamente.');
});

const actualizarFicha = asyncHandler(async (req, res) => {
  const fichaExistente = await catalogoModel.buscarFichaPorId(req.params.id);
  if (!fichaExistente) throw ApiError.noEncontrado('La ficha no existe.');
  const programa = await catalogoModel.buscarProgramaPorId(req.body.idPrograma);
  if (!programa) throw ApiError.solicitudIncorrecta('El programa indicado no existe.');
  const ficha = await catalogoModel.actualizarFicha(
    req.params.id,
    req.body.numero.trim(),
    req.body.idPrograma
  );
  return exito(res, { datos: ficha, mensaje: 'Ficha actualizada correctamente.' });
});

const eliminarFicha = asyncHandler(async (req, res) => {
  const ficha = await catalogoModel.buscarFichaPorId(req.params.id);
  if (!ficha) throw ApiError.noEncontrado('La ficha no existe.');
  if (await catalogoModel.contarAprendicesPorFicha(req.params.id)) {
    throw ApiError.conflicto('No se puede eliminar una ficha que tiene aprendices asociados.');
  }
  await catalogoModel.eliminarFicha(req.params.id);
  return exito(res, { mensaje: 'Ficha eliminada correctamente.' });
});

const roles = asyncHandler(async (_req, res) =>
  exito(res, { datos: await catalogoModel.listarRoles() })
);

const permisos = asyncHandler(async (_req, res) =>
  exito(res, { datos: await catalogoModel.listarPermisos() })
);

module.exports = {
  programas,
  fichas,
  crearPrograma,
  actualizarPrograma,
  eliminarPrograma,
  crearFicha,
  actualizarFicha,
  eliminarFicha,
  roles,
  permisos,
};
