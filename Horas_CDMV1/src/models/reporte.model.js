/** Consultas agregadas para el módulo de reportes y tableros. */
'use strict';

const { consultar } = require('../config/database');

async function resumenGeneral() {
  const filas = await consultar(`
      SELECT
        (SELECT COUNT(*) FROM certificado)                          AS certificadosGenerados,
        (SELECT COUNT(*) FROM actividad WHERE estado = 1)           AS actividadesRealizadas,
        (SELECT COALESCE(SUM(horas_aprobadas), 0) FROM registro_horas) AS horasRegistradas,
        (SELECT COUNT(*) FROM usuario WHERE estado = 1 AND id_rol = 2) AS profesionalesActivos,
        (SELECT COUNT(*) FROM aprendiz WHERE estado = 1)            AS aprendicesActivos`);
  return filas[0];
}

async function actividadesPorProfesional() {
  return consultar(`
    SELECT u.nombre AS profesional,
           COUNT(DISTINCT ac.id_actividad) AS actividades,
           COALESCE(SUM(ac.horas_otorgadas), 0) AS horas
      FROM usuario u
      LEFT JOIN actividad ac ON ac.id_usuario = u.id_usuario
     WHERE u.id_rol = 2
     GROUP BY u.id_usuario, u.nombre
     ORDER BY actividades DESC`);
}

async function participacionPorActividad() {
  return consultar(`
    SELECT ac.codigo_actividad AS codigo,
           ac.nombre           AS actividad,
           COUNT(pa.id_participacion) AS aprendices
      FROM actividad ac
      LEFT JOIN participacion pa ON pa.id_actividad = ac.id_actividad
     GROUP BY ac.id_actividad, ac.codigo_actividad, ac.nombre
     ORDER BY aprendices DESC`);
}

async function participacionPorFicha() {
  return consultar(`
    SELECT f.numero_ficha AS ficha,
           COUNT(DISTINCT pa.id_aprendiz) AS aprendices,
           COALESCE(SUM(rh.horas_aprobadas), 0) AS horas
      FROM ficha f
      LEFT JOIN aprendiz a       ON a.id_ficha = f.id_ficha
      LEFT JOIN participacion pa ON pa.id_aprendiz = a.id_aprendiz
      LEFT JOIN registro_horas rh ON rh.id_participacion = pa.id_participacion
     GROUP BY f.id_ficha, f.numero_ficha
     ORDER BY f.numero_ficha`);
}

async function horasPorAprendiz({ limite, desplazamiento }) {
  return consultar(`
    SELECT a.id_aprendiz AS id,
           a.documento   AS documento,
           CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
           f.numero_ficha AS ficha,
           COALESCE(SUM(rh.horas_aprobadas), 0) AS horas
      FROM aprendiz a
      LEFT JOIN ficha f          ON f.id_ficha = a.id_ficha
      LEFT JOIN participacion pa ON pa.id_aprendiz = a.id_aprendiz
      LEFT JOIN registro_horas rh ON rh.id_participacion = pa.id_participacion
     GROUP BY a.id_aprendiz, a.documento, a.nombres, a.apellidos, f.numero_ficha
     ORDER BY horas DESC
     LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`);
}

module.exports = {
  resumenGeneral,
  actividadesPorProfesional,
  participacionPorActividad,
  participacionPorFicha,
  horasPorAprendiz,
};
