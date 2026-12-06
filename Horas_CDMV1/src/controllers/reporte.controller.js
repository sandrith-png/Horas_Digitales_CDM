/** Controlador de reportes e indicadores. */
'use strict';

const reporteModel = require('../models/reporte.model');
const { exito } = require('../utils/respuesta');
const { obtenerPaginacion } = require('../utils/paginacion');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { generarExcel, generarPdf } = require('../services/exportacion.service');

const resumen = asyncHandler(async (_req, res) => {
  const datos = await reporteModel.resumenGeneral();
  return exito(res, { datos });
});

const porProfesional = asyncHandler(async (_req, res) => {
  const datos = await reporteModel.actividadesPorProfesional();
  return exito(res, { datos });
});

const porActividad = asyncHandler(async (_req, res) => {
  const datos = await reporteModel.participacionPorActividad();
  return exito(res, { datos });
});

const porFicha = asyncHandler(async (_req, res) => {
  const datos = await reporteModel.participacionPorFicha();
  return exito(res, { datos });
});

const horasPorAprendiz = asyncHandler(async (req, res) => {
  const { limite, desplazamiento } = obtenerPaginacion(req.query);
  const datos = await reporteModel.horasPorAprendiz({ limite, desplazamiento });
  return exito(res, { datos });
});

const consultas = {
  resumen: () => reporteModel.resumenGeneral(),
  profesionales: () => reporteModel.actividadesPorProfesional(),
  actividades: () => reporteModel.participacionPorActividad(),
  fichas: () => reporteModel.participacionPorFicha(),
  'horas-aprendices': (req) => {
    const { limite, desplazamiento } = obtenerPaginacion(req.query);
    return reporteModel.horasPorAprendiz({ limite, desplazamiento });
  },
};

const titulos = {
  resumen: 'Resumen general',
  profesionales: 'Actividades por profesional',
  actividades: 'Participación por actividad',
  fichas: 'Participación por ficha',
  'horas-aprendices': 'Horas por aprendiz',
};

const exportar = asyncHandler(async (req, res) => {
  const consulta = consultas[req.params.reporte];
  const formato = String(req.query.formato || 'pdf').toLowerCase();
  if (!consulta) throw ApiError.noEncontrado('El reporte solicitado no existe.');
  if (!['pdf', 'excel'].includes(formato)) {
    throw ApiError.solicitudIncorrecta('El formato debe ser pdf o excel.');
  }

  const resultado = await consulta(req);
  const filas = Array.isArray(resultado) ? resultado : [resultado];
  const titulo = titulos[req.params.reporte];

  if (formato === 'excel') {
    const archivo = await generarExcel({ titulo, filas });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${req.params.reporte}.xlsx"`);
    return res.send(archivo);
  }

  const archivo = await generarPdf({ titulo, filas });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.reporte}.pdf"`);
  return res.send(archivo);
});

module.exports = { resumen, porProfesional, porActividad, porFicha, horasPorAprendiz, exportar };
