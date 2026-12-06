/** Modelo `actividad` — actividades de bienestar creadas por los profesionales. */
'use strict';

const { consultar } = require('../config/database');

const SELECT_BASE = `
  SELECT ac.id_actividad     AS id,
         ac.codigo_actividad AS codigo,
         ac.codigo_validacion AS codigoValidacion,
         ac.nombre           AS nombre,
         ac.descripcion      AS descripcion,
         ac.fecha            AS fecha,
         ac.horas_otorgadas  AS horas,
         ac.estado           AS estado,
         ac.creado_en        AS creadoEn,
         (TIMESTAMPDIFF(HOUR, ac.creado_en, NOW()) >= 8) AS codigoVencido,
         ac.id_usuario       AS idUsuario,
         u.nombre            AS profesional
    FROM actividad ac
    LEFT JOIN usuario u ON u.id_usuario = ac.id_usuario`;

async function buscarPorId(id) {
  const filas = await consultar(`${SELECT_BASE} WHERE ac.id_actividad = ? LIMIT 1`, [id]);
  return filas[0] || null;
}

async function buscarPorCodigo(codigo) {
  const filas = await consultar(`${SELECT_BASE} WHERE ac.codigo_actividad = ? LIMIT 1`, [codigo]);
  return filas[0] || null;
}

async function buscarPorCodigoValidacion(codigo) {
  const filas = await consultar(
    `${SELECT_BASE} WHERE ac.codigo_validacion = ? LIMIT 1`,
    [codigo]
  );
  return filas[0] || null;
}

async function listar({ busqueda, idUsuario, desde, hasta, limite, desplazamiento }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push('(ac.nombre LIKE ? OR ac.codigo_actividad LIKE ?)');
    valores.push(`%${busqueda}%`, `%${busqueda}%`);
  }
  if (idUsuario) {
    condiciones.push('ac.id_usuario = ?');
    valores.push(idUsuario);
  }
  if (desde) {
    condiciones.push('ac.fecha >= ?');
    valores.push(desde);
  }
  if (hasta) {
    condiciones.push('ac.fecha <= ?');
    valores.push(hasta);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return consultar(
    `${SELECT_BASE} ${where} ORDER BY ac.fecha DESC
     LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`,
    valores
  );
}

async function contar({ busqueda, idUsuario, desde, hasta }) {
  const condiciones = [];
  const valores = [];
  if (busqueda) {
    condiciones.push('(nombre LIKE ? OR codigo_actividad LIKE ?)');
    valores.push(`%${busqueda}%`, `%${busqueda}%`);
  }
  if (idUsuario) {
    condiciones.push('id_usuario = ?');
    valores.push(idUsuario);
  }
  if (desde) {
    condiciones.push('fecha >= ?');
    valores.push(desde);
  }
  if (hasta) {
    condiciones.push('fecha <= ?');
    valores.push(hasta);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const filas = await consultar(`SELECT COUNT(*) AS total FROM actividad ${where}`, valores);
  return filas[0].total;
}

async function crear({ codigo, codigoValidacion, nombre, descripcion, fecha, horas, idUsuario }) {
  const resultado = await consultar(
    `INSERT INTO actividad
       (codigo_actividad, codigo_validacion, nombre, descripcion, fecha, horas_otorgadas, estado, id_usuario)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
    [codigo, codigoValidacion, nombre, descripcion, fecha, horas, idUsuario]
  );
  return buscarPorId(resultado.insertId);
}

async function actualizar(id, { nombre, descripcion, fecha, horas }) {
  await consultar(
    `UPDATE actividad SET nombre = ?, descripcion = ?, fecha = ?, horas_otorgadas = ?
      WHERE id_actividad = ?`,
    [nombre, descripcion, fecha, horas, id]
  );
  return buscarPorId(id);
}

async function cambiarEstado(id, estado) {
  await consultar('UPDATE actividad SET estado = ? WHERE id_actividad = ?', [estado ? 1 : 0, id]);
  return buscarPorId(id);
}

async function eliminar(id) {
  await consultar('DELETE FROM actividad WHERE id_actividad = ?', [id]);
}

/** Último consecutivo usado en los códigos con formato ACTnnn. */
async function ultimoConsecutivo() {
  const filas = await consultar(
    `SELECT MAX(CAST(SUBSTRING(codigo_actividad, 4) AS UNSIGNED)) AS ultimo
       FROM actividad
      WHERE codigo_actividad REGEXP '^ACT[0-9]+$'`
  );
  return Number(filas[0].ultimo) || 0;
}

module.exports = {
  buscarPorId,
  buscarPorCodigo,
  buscarPorCodigoValidacion,
  listar,
  contar,
  crear,
  actualizar,
  cambiarEstado,
  eliminar,
  ultimoConsecutivo,
};
