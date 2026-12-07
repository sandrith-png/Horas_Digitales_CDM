/** Modelo de catálogos: programas de formación, fichas, roles y permisos. */
'use strict';

const { consultar } = require('../config/database');

async function listarProgramas() {
  return consultar(
    `SELECT id_programa AS id, nombre_programa AS nombre
       FROM programa_formacion ORDER BY nombre_programa`
  );
}

async function buscarProgramaPorId(id) {
  const filas = await consultar(
    'SELECT id_programa AS id, nombre_programa AS nombre FROM programa_formacion WHERE id_programa = ? LIMIT 1',
    [id]
  );
  return filas[0] || null;
}

async function crearPrograma(nombre) {
  const resultado = await consultar(
    'INSERT INTO programa_formacion (nombre_programa) VALUES (?)',
    [nombre]
  );
  return buscarProgramaPorId(resultado.insertId);
}

async function actualizarPrograma(id, nombre) {
  await consultar('UPDATE programa_formacion SET nombre_programa = ? WHERE id_programa = ?', [
    nombre,
    id,
  ]);
  return buscarProgramaPorId(id);
}

async function contarFichasPorPrograma(idPrograma) {
  const filas = await consultar('SELECT COUNT(*) AS total FROM ficha WHERE id_programa = ?', [
    idPrograma,
  ]);
  return Number(filas[0].total);
}

async function eliminarPrograma(id) {
  await consultar('DELETE FROM programa_formacion WHERE id_programa = ?', [id]);
}

async function listarFichas() {
  return consultar(
    `SELECT f.id_ficha      AS id,
            f.numero_ficha  AS numero,
            p.id_programa   AS idPrograma,
            p.nombre_programa AS programa,
            (SELECT COUNT(*) FROM aprendiz a WHERE a.id_ficha = f.id_ficha) AS aprendices
       FROM ficha f
       LEFT JOIN programa_formacion p ON p.id_programa = f.id_programa
      ORDER BY f.numero_ficha`
  );
}

async function buscarFichaPorId(id) {
  const filas = await consultar(
    `SELECT f.id_ficha AS id, f.numero_ficha AS numero,
            f.id_programa AS idPrograma, p.nombre_programa AS programa,
            (SELECT COUNT(*) FROM aprendiz a WHERE a.id_ficha = f.id_ficha) AS aprendices
       FROM ficha f
       LEFT JOIN programa_formacion p ON p.id_programa = f.id_programa
      WHERE f.id_ficha = ? LIMIT 1`,
    [id]
  );
  return filas[0] || null;
}

async function crearFicha(numero, idPrograma) {
  const resultado = await consultar(
    'INSERT INTO ficha (numero_ficha, id_programa) VALUES (?, ?)',
    [numero, idPrograma]
  );
  return buscarFichaPorId(resultado.insertId);
}

async function actualizarFicha(id, numero, idPrograma) {
  await consultar('UPDATE ficha SET numero_ficha = ?, id_programa = ? WHERE id_ficha = ?', [
    numero,
    idPrograma,
    id,
  ]);
  return buscarFichaPorId(id);
}

async function contarAprendicesPorFicha(idFicha) {
  const filas = await consultar('SELECT COUNT(*) AS total FROM aprendiz WHERE id_ficha = ?', [
    idFicha,
  ]);
  return Number(filas[0].total);
}

async function eliminarFicha(id) {
  await consultar('DELETE FROM ficha WHERE id_ficha = ?', [id]);
}

async function listarRoles() {
  return consultar('SELECT id_rol AS id, nombre_rol AS nombre FROM rol ORDER BY id_rol');
}

async function listarPermisos() {
  return consultar(
    'SELECT id_permiso AS id, nombre_permiso AS nombre FROM permiso ORDER BY id_permiso'
  );
}

module.exports = {
  listarProgramas,
  buscarProgramaPorId,
  crearPrograma,
  actualizarPrograma,
  contarFichasPorPrograma,
  eliminarPrograma,
  listarFichas,
  buscarFichaPorId,
  crearFicha,
  actualizarFicha,
  contarAprendicesPorFicha,
  eliminarFicha,
  listarRoles,
  listarPermisos,
};
