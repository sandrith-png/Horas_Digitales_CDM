/** Registro de eventos con marca de tiempo. Envoltorio fino sobre `console`. */
'use strict';

const marca = () => new Date().toISOString();

module.exports = {
  info: (...args) => console.log(`[${marca()}] INFO `, ...args),
  warn: (...args) => console.warn(`[${marca()}] WARN `, ...args),
  error: (...args) => console.error(`[${marca()}] ERROR`, ...args),
};
