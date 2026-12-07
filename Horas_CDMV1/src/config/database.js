/**
 * Pool de conexiones MySQL/MariaDB.
 *
 * Buenas prácticas aplicadas:
 *  - Un único pool reutilizado en toda la aplicación.
 *  - Consultas siempre parametrizadas (`?`) para evitar inyección SQL.
 *  - Helper `transaccion()` para operaciones que deben ser atómicas.
 */
'use strict';

const mysql = require('mysql2/promise');
const env = require('./env');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  queueLimit: 0,
  charset: 'utf8mb4_general_ci',
  dateStrings: true,
  timezone: 'Z',
});

/**
 * Ejecuta una consulta parametrizada.
 * @param {string} sql Consulta con marcadores `?`.
 * @param {Array} parametros Valores a enlazar.
 * @returns {Promise<Array>} Filas resultantes.
 */
async function consultar(sql, parametros = []) {
  const [filas] = await pool.execute(sql, parametros);
  return filas;
}

/**
 * Ejecuta varias operaciones dentro de una transacción.
 * Si el callback lanza, se hace ROLLBACK automáticamente.
 * @param {(conexion: import('mysql2/promise').PoolConnection) => Promise<any>} callback
 */
async function transaccion(callback) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await callback(conexion);
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

async function verificarConexion() {
  try {
    const conexion = await pool.getConnection();
    await conexion.ping();
    conexion.release();
    logger.info(`Conexión establecida con la base de datos "${env.DB_NAME}".`);
  } catch (error) {
    logger.error('No fue posible conectar con la base de datos.', error.message);
    throw error;
  }
}

async function cerrarPool() {
  await pool.end();
}

module.exports = { pool, consultar, transaccion, verificarConexion, cerrarPool };
