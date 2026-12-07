'use strict';

const { consultar } = require('../config/database');

async function invalidarAnteriores(idUsuario) {
  await consultar(
    'UPDATE recuperacion_contrasena SET usado = 1 WHERE id_usuario = ? AND usado = 0',
    [idUsuario]
  );
}

async function crear({ idUsuario, codigoHash, expiraEn }) {
  const resultado = await consultar(
    `INSERT INTO recuperacion_contrasena (id_usuario, codigo_hash, expira_en, usado)
     VALUES (?, ?, ?, 0)`,
    [idUsuario, codigoHash, expiraEn]
  );
  return resultado.insertId;
}

async function buscarVigente(idUsuario) {
  const filas = await consultar(
    `SELECT id_recuperacion AS id, codigo_hash AS codigoHash
       FROM recuperacion_contrasena
      WHERE id_usuario = ? AND usado = 0 AND expira_en > NOW()
      ORDER BY id_recuperacion DESC LIMIT 1`,
    [idUsuario]
  );
  return filas[0] || null;
}

async function consumir(id) {
  await consultar('UPDATE recuperacion_contrasena SET usado = 1 WHERE id_recuperacion = ?', [id]);
}

async function eliminar(id) {
  await consultar('DELETE FROM recuperacion_contrasena WHERE id_recuperacion = ?', [id]);
}

async function eliminarPorUsuario(idUsuario) {
  await consultar('DELETE FROM recuperacion_contrasena WHERE id_usuario = ?', [idUsuario]);
}

module.exports = { invalidarAnteriores, crear, buscarVigente, consumir, eliminar, eliminarPorUsuario };
