/**
 * Modelo `usuario` — acceso a datos de usuarios internos (administrador y
 * profesionales de bienestar) y a sus roles/permisos.
 * Esta capa sólo habla SQL: no valida reglas de negocio ni responde HTTP.
 */
'use strict';

const { consultar } = require('../config/database');

const SELECT_BASE = `
  SELECT u.id_usuario   AS id,
         u.nombre       AS nombre,
         u.documento    AS documento,
         u.cargo        AS cargo,
         u.correo       AS correo,
         u.estado       AS estado,
         u.id_rol       AS idRol,
         r.nombre_rol   AS rol
    FROM usuario u
    LEFT JOIN rol r ON r.id_rol = u.id_rol`;

/**
 * Devuelve el usuario incluyendo la contraseña almacenada.
 * Uso exclusivo del proceso de autenticación: nunca expongas este resultado.
 */
async function buscarPorCorreoConClave(correo) {
  const filas = await consultar(
    `SELECT u.id_usuario  AS id,
            u.nombre      AS nombre,
            u.documento   AS documento,
            u.cargo       AS cargo,
            u.correo      AS correo,
            u.contrasena  AS contrasena,
            u.estado      AS estado,
            u.id_rol      AS idRol,
            r.nombre_rol  AS rol
       FROM usuario u
       LEFT JOIN rol r ON r.id_rol = u.id_rol
      WHERE u.correo = ?
      LIMIT 1`,
    [correo]
  );
  return filas[0] || null;
}

async function buscarPorId(id) {
  const filas = await consultar(`${SELECT_BASE} WHERE u.id_usuario = ? LIMIT 1`, [id]);
  return filas[0] || null;
}

async function listar({ limite, desplazamiento }) {
  return consultar(
    `${SELECT_BASE} ORDER BY u.nombre ASC LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`
  );
}

async function contar() {
  const filas = await consultar('SELECT COUNT(*) AS total FROM usuario');
  return filas[0].total;
}

async function crear({ nombre, documento, cargo, correo, contrasena, idRol }) {
  const resultado = await consultar(
    'INSERT INTO usuario (nombre, documento, cargo, correo, contrasena, estado, id_rol) VALUES (?, ?, ?, ?, ?, 1, ?)',
    [nombre, documento || null, cargo || null, correo, contrasena || null, idRol]
  );
  return buscarPorId(resultado.insertId);
}

async function actualizar(id, { nombre, documento, cargo, correo, idRol }) {
  await consultar(
    'UPDATE usuario SET nombre = ?, documento = ?, cargo = ?, correo = ?, id_rol = ? WHERE id_usuario = ?',
    [nombre, documento || null, cargo || null, correo, idRol, id]
  );
  return buscarPorId(id);
}

async function actualizarContrasena(id, contrasena) {
  await consultar('UPDATE usuario SET contrasena = ? WHERE id_usuario = ?', [contrasena, id]);
}

async function cambiarEstado(id, estado) {
  await consultar('UPDATE usuario SET estado = ? WHERE id_usuario = ?', [estado ? 1 : 0, id]);
  return buscarPorId(id);
}

async function eliminar(id) {
  await consultar('DELETE FROM usuario WHERE id_usuario = ?', [id]);
}

async function permisosDeRol(idRol) {
  const filas = await consultar(
    `SELECT p.nombre_permiso AS permiso
       FROM rol_permiso rp
       JOIN permiso p ON p.id_permiso = rp.id_permiso
      WHERE rp.id_rol = ?`,
    [idRol]
  );
  return filas.map((fila) => fila.permiso);
}

module.exports = {
  buscarPorCorreoConClave,
  buscarPorId,
  listar,
  contar,
  crear,
  actualizar,
  actualizarContrasena,
  cambiarEstado,
  eliminar,
  permisosDeRol,
};
