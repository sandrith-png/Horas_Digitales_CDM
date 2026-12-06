/**
 * Modelo `participacion` — registro de asistencia del aprendiz a una actividad.
 * El alta de una participación es atómica: participación + horas + firma digital.
 */
'use strict';

const { consultar, transaccion } = require('../config/database');

const SELECT_BASE = `
  SELECT pa.id_participacion    AS id,
         pa.fecha_registro      AS fechaRegistro,
         pa.estado_participacion AS estado,
         a.id_aprendiz          AS idAprendiz,
         a.documento            AS documento,
         CONCAT(a.nombres, ' ', a.apellidos) AS aprendiz,
         f.numero_ficha         AS ficha,
         ac.id_actividad        AS idActividad,
         ac.codigo_actividad    AS codigoActividad,
         ac.nombre              AS actividad,
         COALESCE(rh.horas_aprobadas, 0) AS horas,
         fd.fecha_firma         AS fechaFirma
    FROM participacion pa
    JOIN aprendiz a        ON a.id_aprendiz  = pa.id_aprendiz
    LEFT JOIN ficha f      ON f.id_ficha     = a.id_ficha
    JOIN actividad ac      ON ac.id_actividad = pa.id_actividad
    LEFT JOIN registro_horas rh ON rh.id_participacion = pa.id_participacion
    LEFT JOIN firma_digital fd  ON fd.id_participacion = pa.id_participacion`;

async function buscarPorId(id) {
  const filas = await consultar(`${SELECT_BASE} WHERE pa.id_participacion = ? LIMIT 1`, [id]);
  return filas[0] || null;
}

async function existe(idAprendiz, idActividad) {
  const filas = await consultar(
    'SELECT id_participacion AS id FROM participacion WHERE id_aprendiz = ? AND id_actividad = ? LIMIT 1',
    [idAprendiz, idActividad]
  );
  return filas[0] || null;
}

async function listar({ idAprendiz, idActividad, limite, desplazamiento }) {
  const condiciones = [];
  const valores = [];
  if (idAprendiz) {
    condiciones.push('pa.id_aprendiz = ?');
    valores.push(idAprendiz);
  }
  if (idActividad) {
    condiciones.push('pa.id_actividad = ?');
    valores.push(idActividad);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return consultar(
    `${SELECT_BASE} ${where} ORDER BY pa.fecha_registro DESC
     LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`,
    valores
  );
}

async function contar({ idAprendiz, idActividad }) {
  const condiciones = [];
  const valores = [];
  if (idAprendiz) {
    condiciones.push('id_aprendiz = ?');
    valores.push(idAprendiz);
  }
  if (idActividad) {
    condiciones.push('id_actividad = ?');
    valores.push(idActividad);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const filas = await consultar(`SELECT COUNT(*) AS total FROM participacion ${where}`, valores);
  return filas[0].total;
}

/**
 * Registra la participación, las horas aprobadas y la firma digital en una
 * sola transacción. Si algo falla, no queda ningún registro parcial.
 */
async function registrar({ idAprendiz, idActividad, horas, estado, firma }) {
  return transaccion(async (conexion) => {
    const [participacion] = await conexion.execute(
      `INSERT INTO participacion (id_aprendiz, id_actividad, fecha_registro, estado_participacion)
       VALUES (?, ?, NOW(), ?)`,
      [idAprendiz, idActividad, estado]
    );
    const idParticipacion = participacion.insertId;

    await conexion.execute(
      `INSERT INTO registro_horas (horas_aprobadas, fecha_registro, id_participacion)
       VALUES (?, NOW(), ?)`,
      [horas, idParticipacion]
    );

    if (firma) {
      await conexion.execute(
        'INSERT INTO firma_digital (firma, fecha_firma, id_participacion) VALUES (?, NOW(), ?)',
        [firma, idParticipacion]
      );
    }

    return idParticipacion;
  });
}

async function actualizarEstado(id, { estado, horas }) {
  return transaccion(async (conexion) => {
    await conexion.execute(
      'UPDATE participacion SET estado_participacion = ? WHERE id_participacion = ?',
      [estado, id]
    );
    await conexion.execute(
      'UPDATE registro_horas SET horas_aprobadas = ?, fecha_registro = NOW() WHERE id_participacion = ?',
      [horas, id]
    );
    return id;
  });
}

module.exports = { buscarPorId, existe, listar, contar, registrar, actualizarEstado };
