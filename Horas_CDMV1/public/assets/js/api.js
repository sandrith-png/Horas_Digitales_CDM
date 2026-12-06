/* ============================================================
   CDM Regis — Cliente de la API
   Centraliza las peticiones al backend: una sola URL base, un solo
   lugar donde se adjunta el token y un solo formato de error.
   ============================================================ */
(function () {
  'use strict';

  const BASE = '/api';
  const CLAVE_TOKEN = 'cdm_regis_token';
  const CLAVE_USUARIO = 'cdm_regis_usuario';

  const sesion = {
    obtenerToken: () => localStorage.getItem(CLAVE_TOKEN),
    guardar(token, usuario) {
      localStorage.setItem(CLAVE_TOKEN, token);
      localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    },
    obtenerUsuario() {
      try {
        return JSON.parse(localStorage.getItem(CLAVE_USUARIO) || 'null');
      } catch (_error) {
        return null;
      }
    },
    cerrar() {
      localStorage.removeItem(CLAVE_TOKEN);
      localStorage.removeItem(CLAVE_USUARIO);
    },
    estaActiva() {
      return Boolean(localStorage.getItem(CLAVE_TOKEN));
    },
  };

  /**
   * Realiza una petición a la API.
   * @param {string} ruta Ruta relativa, por ejemplo "/aprendices".
   * @param {{metodo?:string, cuerpo?:object, query?:object}} opciones
   * @returns {Promise<{datos:any, meta:any, mensaje:string}>}
   */
  async function peticion(ruta, opciones = {}) {
    const { metodo = 'GET', cuerpo, query } = opciones;

    const url = new URL(BASE + ruta, window.location.origin);
    if (query) {
      Object.entries(query).forEach(function ([clave, valor]) {
        if (valor !== undefined && valor !== null && valor !== '') {
          url.searchParams.set(clave, valor);
        }
      });
    }

    const cabeceras = { Accept: 'application/json' };
    if (cuerpo) cabeceras['Content-Type'] = 'application/json';

    const token = sesion.obtenerToken();
    if (token) cabeceras.Authorization = 'Bearer ' + token;

    const respuesta = await fetch(url, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });

    let datos = null;
    try {
      datos = await respuesta.json();
    } catch (_error) {
      datos = null;
    }

    if (!respuesta.ok) {
      // La sesión caducó: limpiamos y devolvemos al inicio de sesión.
      if (respuesta.status === 401 && sesion.estaActiva()) {
        sesion.cerrar();
        if (document.querySelector('.app')) {
          window.location.href = '../auth/iniciar-sesion.html';
        }
      }
      const error = new Error((datos && datos.mensaje) || 'No fue posible completar la operación.');
      error.estado = respuesta.status;
      error.detalles = (datos && datos.detalles) || [];
      throw error;
    }

    return datos;
  }

  const api = {
    sesion,
    peticion,
    get: (ruta, query) => peticion(ruta, { metodo: 'GET', query }),
    post: (ruta, cuerpo) => peticion(ruta, { metodo: 'POST', cuerpo }),
    put: (ruta, cuerpo) => peticion(ruta, { metodo: 'PUT', cuerpo }),
    patch: (ruta, cuerpo) => peticion(ruta, { metodo: 'PATCH', cuerpo }),
    del: (ruta) => peticion(ruta, { metodo: 'DELETE' }),

    // --- Atajos por módulo ---
    registrar: (datos) => api.post('/auth/registro', datos),
    iniciarSesion: (correo, contrasena) => api.post('/auth/iniciar-sesion', { correo, contrasena }),
    activarCuenta: (datos) => api.post('/auth/activar-cuenta', datos),
    solicitarRecuperacion: (correo) => api.post('/auth/recuperar-contrasena', { correo }),
    confirmarRecuperacion: (datos) => api.post('/auth/confirmar-recuperacion', datos),
    programas: () => api.get('/catalogos/programas'),
    roles: () => api.get('/catalogos/roles'),
    crearPrograma: (datos) => api.post('/catalogos/programas', datos),
    actualizarPrograma: (id, datos) => api.put(`/catalogos/programas/${id}`, datos),
    eliminarPrograma: (id) => api.del(`/catalogos/programas/${id}`),
    perfil: () => api.get('/auth/perfil'),
    usuarios: (query) => api.get('/usuarios', query),
    crearUsuario: (datos) => api.post('/usuarios', datos),
    actualizarUsuario: (id, datos) => api.put(`/usuarios/${id}`, datos),
    cambiarEstadoUsuario: (id, estado) => api.patch(`/usuarios/${id}/estado`, { estado }),
    eliminarUsuario: (id) => api.del(`/usuarios/${id}`),
    aprendices: (query) => api.get('/aprendices', query),
    aprendiz: (id) => api.get(`/aprendices/${id}`),
    crearAprendiz: (datos) => api.post('/aprendices', datos),
    actualizarAprendiz: (id, datos) => api.put(`/aprendices/${id}`, datos),
    cambiarEstadoAprendiz: (id, estado) => api.patch(`/aprendices/${id}/estado`, { estado }),
    horasAprendiz: (id) => api.get(`/aprendices/${id}/horas`),
    actividades: (query) => api.get('/actividades', query),
    siguientesCodigosActividad: () => api.get('/actividades/siguiente-codigo'),
    actividad: (id) => api.get(`/actividades/${id}`),
    crearActividad: (datos) => api.post('/actividades', datos),
    actualizarActividad: (id, datos) => api.put(`/actividades/${id}`, datos),
    cambiarEstadoActividad: (id, estado) => api.patch(`/actividades/${id}/estado`, { estado }),
    eliminarActividad: (id) => api.del(`/actividades/${id}`),
    registrarParticipacion: (datos) => api.post('/participaciones', datos),
    participaciones: (query) => api.get('/participaciones', query),
    cambiarEstadoParticipacion: (id, estado) =>
      api.patch(`/participaciones/${id}/estado`, { estado }),
    certificadosAprendiz: (id) => api.get(`/certificados/aprendiz/${id}`),
    certificados: (query) => api.get('/certificados', query),
    emitirCertificado: (idAprendiz) => api.post('/certificados', { idAprendiz }),
    reporteResumen: () => api.get('/reportes/resumen'),
    reportePorActividad: () => api.get('/reportes/actividades'),
    reportePorFicha: () => api.get('/reportes/fichas'),
    fichas: () => api.get('/catalogos/fichas'),
    crearFicha: (datos) => api.post('/catalogos/fichas', datos),
    actualizarFicha: (id, datos) => api.put(`/catalogos/fichas/${id}`, datos),
    eliminarFicha: (id) => api.del(`/catalogos/fichas/${id}`),
  };

  window.CDM = window.CDM || {};
  window.CDM.api = api;
})();
