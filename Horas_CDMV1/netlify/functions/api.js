'use strict';

const PREFIJOS_API = ['/api', '/.netlify/functions/api'];
const CABECERAS_SOLICITUD = ['accept', 'content-type', 'authorization'];
const CABECERAS_RESPUESTA = [
  'cache-control',
  'content-disposition',
  'content-type',
  'etag',
  'last-modified',
  'retry-after',
];

function responderJson(estado, mensaje) {
  return {
    statusCode: estado,
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ ok: false, mensaje }),
  };
}

function obtenerRutaApi(event) {
  let pathname = event.path || '';

  if (event.rawUrl) {
    try {
      pathname = new URL(event.rawUrl).pathname;
    } catch (_error) {
      return null;
    }
  }

  const prefijo = PREFIJOS_API.find((ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`));
  return prefijo ? pathname.slice(prefijo.length) || '/' : null;
}

function obtenerQuery(event) {
  if (typeof event.rawQuery === 'string') return event.rawQuery;

  if (event.rawUrl) {
    try {
      return new URL(event.rawUrl).search.slice(1);
    } catch (_error) {
      return '';
    }
  }

  return new URLSearchParams(event.queryStringParameters || {}).toString();
}

exports.handler = async function (event) {
  const backendUrl = (process.env.BACKEND_URL || '').replace(/\/+$/, '');
  if (!backendUrl) {
    return responderJson(503, 'El backend no está configurado en Netlify.');
  }

  const rutaApi = obtenerRutaApi(event);
  if (!rutaApi) return responderJson(404, 'Ruta de API no encontrada.');

  const url = new URL(`${backendUrl}/api${rutaApi}`);
  const query = obtenerQuery(event);
  if (query) url.search = query;

  const cabeceras = {};
  const cabecerasEvento = event.headers || {};
  CABECERAS_SOLICITUD.forEach((nombre) => {
    const clave = Object.keys(cabecerasEvento).find(
      (existente) => existente.toLowerCase() === nombre
    );
    if (clave) cabeceras[nombre] = cabecerasEvento[clave];
  });

  const metodo = (event.httpMethod || 'GET').toUpperCase();
  const opciones = { method: metodo, headers: cabeceras, signal: AbortSignal.timeout(25000) };
  if (metodo !== 'GET' && metodo !== 'HEAD' && event.body) {
    opciones.body = Buffer.from(event.body, event.isBase64Encoded ? 'base64' : 'utf8');
  }

  try {
    const respuesta = await fetch(url, opciones);
    const cuerpo = Buffer.from(await respuesta.arrayBuffer());
    const cabecerasRespuesta = {};

    CABECERAS_RESPUESTA.forEach((nombre) => {
      const valor = respuesta.headers.get(nombre);
      if (valor) cabecerasRespuesta[nombre] = valor;
    });

    return {
      statusCode: respuesta.status,
      headers: cabecerasRespuesta,
      body: cuerpo.toString('base64'),
      isBase64Encoded: true,
    };
  } catch (error) {
    console.error('Falló la comunicación de Netlify con el backend:', error.message);
    return responderJson(502, 'No fue posible conectar con el backend.');
  }
};
