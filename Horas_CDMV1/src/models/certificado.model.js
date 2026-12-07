/** Modelo `certificado` — certificados de horas de bienestar emitidos. */
'use strict';

const { consultar } = require('../config/database');

const SELECT_BASE = `
  SELECT c.id_certificado  AS id,
         c.fecha_emision   AS fechaEmision,
         c.total_horas     AS totalHoras,
         c.estado          AS estado,
         a.id_aprendiz     AS idAprendiz,
         a.documento       AS documento,
         CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
         p.nombre_programa AS programa
    FROM certificado c
    JOIN aprendiz a                ON a.id_aprendiz = c.id_aprendiz
    LEFT JOIN ficha f              ON f.id_ficha = a.id_ficha
    LEFT JOIN programa_formacion p ON p.id_programa = f.id_programa`;

async function buscarPorId(id) {
  const filas = await consultar(`${SELECT_BASE} WHERE c.id_certificado = ? LIMIT 1`, [id]);
  return filas[0] || null;
}

async function listarPorAprendiz(idAprendiz) {
  return consultar(`${SELECT_BASE} WHERE c.id_aprendiz = ? ORDER BY c.fecha_emision DESC`, [
    idAprendiz,
  ]);
}

async function listar({ limite, desplazamiento }) {
  return consultar(
    `${SELECT_BASE} ORDER BY c.fecha_emision DESC
     LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`
  );
}

async function contar() {
  const filas = await consultar('SELECT COUNT(*) AS total FROM certificado');
  return filas[0].total;
}

async function crear({ idAprendiz, totalHoras, estado = 'Generado' }) {
  const resultado = await consultar(
    'INSERT INTO certificado (fecha_emision, total_horas, estado, id_aprendiz) VALUES (CURDATE(), ?, ?, ?)',
    [totalHoras, estado, idAprendiz]
  );
  return buscarPorId(resultado.insertId);
}

module.exports = { buscarPorId, listarPorAprendiz, listar, contar, crear };
