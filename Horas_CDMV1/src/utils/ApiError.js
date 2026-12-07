/**
 * Error de aplicación con código HTTP.
 * Permite lanzar errores esperados desde cualquier capa y que el
 * middleware central los traduzca a una respuesta coherente.
 */
'use strict';

class ApiError extends Error {
  /**
   * @param {number} estado Código HTTP.
   * @param {string} mensaje Mensaje para el usuario final.
   * @param {Array} detalles Detalles opcionales (p. ej. errores de validación).
   */
  constructor(estado, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'ApiError';
    this.mensaje = mensaje;
    this.estado = estado;
    this.detalles = detalles;
    this.esOperacional = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static solicitudIncorrecta(mensaje = 'Solicitud incorrecta.', detalles) {
    return new ApiError(400, mensaje, detalles);
  }
  static noAutorizado(mensaje = 'Credenciales inválidas o sesión expirada.') {
    return new ApiError(401, mensaje);
  }
  static prohibido(mensaje = 'No tienes permisos para realizar esta acción.') {
    return new ApiError(403, mensaje);
  }
  static noEncontrado(mensaje = 'El recurso solicitado no existe.') {
    return new ApiError(404, mensaje);
  }
  static conflicto(mensaje = 'El recurso ya existe.') {
    return new ApiError(409, mensaje);
  }
}

module.exports = ApiError;
