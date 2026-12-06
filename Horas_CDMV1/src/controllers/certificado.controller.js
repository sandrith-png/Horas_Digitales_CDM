/** Controlador de certificados de horas de bienestar. */
'use strict';

const certificadoModel = require('../models/certificado.model');
const aprendizModel = require('../models/aprendiz.model');
const { HORAS_META } = require('./aprendiz.controller');
const { exito, creado } = require('../utils/respuesta');
const { obtenerPaginacion, construirMeta } = require('../utils/paginacion');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { generarCertificadoPdf } = require('../services/certificadoPdf.service');

const listar = asyncHandler(async (req, res) => {
  const { pagina, limite, desplazamiento } = obtenerPaginacion(req.query);
  const [datos, total] = await Promise.all([
    certificadoModel.listar({ limite, desplazamiento }),
    certificadoModel.contar(),
  ]);
  return exito(res, { datos, meta: construirMeta({ pagina, limite, total }) });
});

const listarPorAprendiz = asyncHandler(async (req, res) => {
  if (req.usuario.rol === 'Aprendiz') {
    const propio = await aprendizModel.buscarPorCorreo(req.usuario.correo);
    if (!propio || Number(propio.id) !== Number(req.params.idAprendiz)) {
      throw ApiError.prohibido('Solo puedes consultar tus propios certificados.');
    }
  }
  const datos = await certificadoModel.listarPorAprendiz(req.params.idAprendiz);
  return exito(res, { datos });
});

/** Emite el certificado sólo si el aprendiz alcanzó la meta de horas. */
const emitir = asyncHandler(async (req, res) => {
  const { idAprendiz } = req.body;

  const aprendiz = await aprendizModel.buscarPorId(idAprendiz);
  if (!aprendiz) throw ApiError.noEncontrado('El aprendiz no existe.');

  // Un aprendiz sólo puede emitir su propio certificado, nunca el de otro.
  if (req.usuario.rol === 'Aprendiz') {
    const propio = await aprendizModel.buscarPorCorreo(req.usuario.correo);
    if (!propio || Number(propio.id) !== Number(idAprendiz)) {
      throw ApiError.prohibido('Solo puedes emitir tu propio certificado.');
    }
  }

  const horas = await aprendizModel.totalHoras(idAprendiz);
  if (horas < HORAS_META) {
    throw ApiError.solicitudIncorrecta(
      `El aprendiz acumula ${horas} de ${HORAS_META} horas requeridas.`
    );
  }

  const existentes = await certificadoModel.listarPorAprendiz(idAprendiz);
  if (existentes.length) {
    return exito(res, { datos: existentes[0], mensaje: 'El certificado ya había sido emitido.' });
  }

  const certificado = await certificadoModel.crear({ idAprendiz, totalHoras: horas });
  return creado(res, certificado, 'Certificado emitido correctamente.');
});

const descargarPdf = asyncHandler(async (req, res) => {
  const certificado = await certificadoModel.buscarPorId(req.params.id);
  if (!certificado) throw ApiError.noEncontrado('El certificado no existe.');

  const aprendiz = await aprendizModel.buscarPorId(certificado.idAprendiz);
  if (!aprendiz) throw ApiError.noEncontrado('El aprendiz asociado no existe.');

  if (req.usuario.rol === 'Aprendiz') {
    const propio = await aprendizModel.buscarPorCorreo(req.usuario.correo);
    if (!propio || Number(propio.id) !== Number(certificado.idAprendiz)) {
      throw ApiError.prohibido('Solo puedes descargar tus propios certificados.');
    }
  }

  const pdf = await generarCertificadoPdf({ certificado, aprendiz });
  const nombre = `Certificado_Horas_Bienestar_${aprendiz.documento}.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
  return res.send(pdf);
});

module.exports = { listar, listarPorAprendiz, emitir, descargarPdf };
