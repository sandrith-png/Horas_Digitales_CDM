/**
 * CDM Regis — Punto de entrada del servidor.
 *
 * Responsabilidad única: levantar el servidor HTTP, verificar la conexión
 * a la base de datos y gestionar el apagado ordenado.
 * Toda la configuración de Express vive en `src/app.js`.
 */
'use strict';

const app = require('./src/app');
const env = require('./src/config/env');
const { verificarConexion, cerrarPool } = require('./src/config/database');
const logger = require('./src/utils/logger');

async function iniciar() {
  await verificarConexion();

  const servidor = app.listen(env.PORT, () => {
    logger.info(`CDM Regis escuchando en http://localhost:${env.PORT} [${env.NODE_ENV}]`);
  });

  const apagar = async (senal) => {
    logger.warn(`Señal ${senal} recibida. Cerrando servidor...`);
    servidor.close(async () => {
      await cerrarPool();
      logger.info('Servidor cerrado correctamente.');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  ['SIGINT', 'SIGTERM'].forEach((senal) => process.on(senal, () => apagar(senal)));
}

process.on('unhandledRejection', (error) => {
  logger.error('Promesa rechazada sin manejar:', error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Excepción no capturada:', error);
  process.exit(1);
});

iniciar().catch((error) => {
  logger.error('No fue posible iniciar el servidor:', error);
  process.exit(1);
});
