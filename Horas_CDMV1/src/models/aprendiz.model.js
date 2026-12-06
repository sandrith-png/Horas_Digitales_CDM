/** Modelo `aprendiz` — datos del aprendiz junto con su ficha y programa. */
'use strict';

const { consultar, transaccion } = require('../config/database');

const SELECT_BASE = `
  SELECT a.id_aprendiz        AS id,
         a.documento          AS documento,
         a.nombres            AS nombres,
         a.apellidos          AS apellidos,
         a.correo             AS correo,
         a.estado             AS estado,
         f.id_ficha           AS idFicha,
         f.numero_ficha       AS ficha,
         p.id_programa        AS idPrograma,
         p.nombre_programa    AS programa
    FROM aprendiz a
    LEFT JOIN ficha f              ON f.id_ficha = a.id_ficha
    LEFT JOIN programa_formacion p ON p.id_programa = f.id_programa`;

async function buscarPorId(id) {
  const filas = await consultar(`${SELECT_BASE} WHERE a.id_aprendiz = ? LIMIT 1`, [id]);
  return filas[0] || null;
}

async function buscarPorDocumento(documento) {
  const filas = await consultar(`${SELECT_BASE} WHERE a.documento = ? LIMIT 1`, [documento]);
  return filas[0] || null;
}

async function buscarPorCorreo(correo) {
  const filas = await consultar(`${SELECT_BASE} WHERE a.correo = ? LIMIT 1`, [correo]);
  return filas[0] || null;
}

async function registrarCuenta({
  documento,
  nombres,
  apellidos,
  correo,
  contrasena,
  idFicha,
  numeroFicha,
  idPrograma,
}) {
  return transaccion(async (conexion) => {
    const [aprendicesPorDocumento] = await conexion.execute(
      `SELECT id_aprendiz AS id, documento, nombres, apellidos, correo
         FROM aprendiz WHERE documento = ? LIMIT 1`,
      [documento]
    );
    const [aprendicesPorCorreo] = await conexion.execute(
      `SELECT id_aprendiz AS id, documento, nombres, apellidos, correo
         FROM aprendiz WHERE LOWER(TRIM(correo)) = LOWER(TRIM(?)) LIMIT 1`,
      [correo]
    );
    const aprendizPorDocumento = aprendicesPorDocumento[0];
    const aprendizPorCorreo = aprendicesPorCorreo[0];

    if (aprendizPorDocumento || aprendizPorCorreo) {
      if (
        !aprendizPorDocumento ||
        !aprendizPorCorreo ||
        Number(aprendizPorDocumento.id) !== Number(aprendizPorCorreo.id)
      ) {
        const error = new Error('El documento y el correo no coinciden con el mismo perfil.');
        error.code = 'ER_DUP_ENTRY';
        throw error;
      }

      const [usuarioExistente] = await conexion.execute(
        'SELECT id_usuario FROM usuario WHERE LOWER(TRIM(correo)) = LOWER(TRIM(?)) LIMIT 1',
        [correo]
      );
      if (usuarioExistente[0]) {
        const error = new Error('Ya existe una cuenta con ese correo.');
        error.code = 'ER_DUP_ENTRY';
        throw error;
      }

      const [roles] = await conexion.execute(
        "SELECT id_rol FROM rol WHERE nombre_rol = 'Aprendiz' LIMIT 1"
      );
      if (!roles[0]) throw new Error('El rol Aprendiz no está configurado.');

      const [usuario] = await conexion.execute(
        `INSERT INTO usuario (nombre, correo, contrasena, id_rol)
         VALUES (?, ?, NULL, ?)`,
        [
          `${aprendizPorDocumento.nombres} ${aprendizPorDocumento.apellidos}`.trim(),
          correo,
          roles[0].id_rol,
        ]
      );

      return {
        idAprendiz: aprendizPorDocumento.id,
        idUsuario: usuario.insertId,
        correo,
        requiereContrasenaInicial: true,
      };
    }

    const [usuarioExistente] = await conexion.execute(
      'SELECT id_usuario FROM usuario WHERE LOWER(TRIM(correo)) = LOWER(TRIM(?)) LIMIT 1',
      [correo]
    );
    if (usuarioExistente[0]) {
      const error = new Error('El correo ya está registrado.');
      error.code = 'ER_DUP_ENTRY';
      throw error;
    }

    let fichaId = idFicha;
    if (!fichaId && numeroFicha) {
      const [fichasPorNumero] = await conexion.execute(
        'SELECT id_ficha FROM ficha WHERE numero_ficha = ? LIMIT 1',
        [numeroFicha]
      );
      if (fichasPorNumero[0]) {
        fichaId = fichasPorNumero[0].id_ficha;
      } else if (idPrograma) {
        const [programas] = await conexion.execute(
          'SELECT id_programa FROM programa_formacion WHERE id_programa = ? LIMIT 1',
          [idPrograma]
        );
        if (!programas[0]) {
          const error = new Error('El programa indicado no existe.');
          error.code = 'ER_NO_REFERENCED_ROW_2';
          throw error;
        }

        const [fichaNueva] = await conexion.execute(
          'INSERT INTO ficha (numero_ficha, id_programa) VALUES (?, ?)',
          [numeroFicha, idPrograma]
        );
        fichaId = fichaNueva.insertId;
      } else {
        const error = new Error('La ficha indicada no existe.');
        error.code = 'ER_NO_REFERENCED_ROW_2';
        throw error;
      }
    }

    const [roles] = await conexion.execute(
      "SELECT id_rol FROM rol WHERE nombre_rol = 'Aprendiz' LIMIT 1"
    );
    if (!roles[0]) throw new Error('El rol Aprendiz no está configurado.');

    if (fichaId) {
      const [fichas] = await conexion.execute(
        'SELECT id_ficha FROM ficha WHERE id_ficha = ? LIMIT 1',
        [fichaId]
      );
      if (!fichas[0]) {
        const error = new Error('La ficha indicada no existe.');
        error.code = 'ER_NO_REFERENCED_ROW_2';
        throw error;
      }
    }

    const [aprendizResult] = await conexion.execute(
      `INSERT INTO aprendiz (documento, nombres, apellidos, correo, estado, id_ficha)
       VALUES (?, ?, ?, ?, 1, ?)`,
      [documento, nombres, apellidos, correo, fichaId || null]
    );
    const [usuario] = await conexion.execute(
      `INSERT INTO usuario (nombre, correo, contrasena, id_rol)
       VALUES (?, ?, ?, ?)`,
      [`${nombres} ${apellidos}`, correo, contrasena, roles[0].id_rol]
    );
    return {
      idAprendiz: aprendizResult.insertId,
      idUsuario: usuario.insertId,
      correo,
      requiereContrasenaInicial: false,
    };
  });
}

/**
 * Lista aprendices con filtros opcionales.
 * @param {{busqueda?:string, idFicha?:number, limite:number, desplazamiento:number}} opciones
 */
async function listar({ busqueda, idFicha, limite, desplazamiento }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push('(a.documento LIKE ? OR a.nombres LIKE ? OR a.apellidos LIKE ?)');
    const patron = `%${busqueda}%`;
    valores.push(patron, patron, patron);
  }
  if (idFicha) {
    condiciones.push('a.id_ficha = ?');
    valores.push(idFicha);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return consultar(
    `${SELECT_BASE} ${where} ORDER BY a.apellidos, a.nombres
     LIMIT ${Number(limite)} OFFSET ${Number(desplazamiento)}`,
    valores
  );
}

async function contar({ busqueda, idFicha }) {
  const condiciones = [];
  const valores = [];
  if (busqueda) {
    condiciones.push('(documento LIKE ? OR nombres LIKE ? OR apellidos LIKE ?)');
    const patron = `%${busqueda}%`;
    valores.push(patron, patron, patron);
  }
  if (idFicha) {
    condiciones.push('id_ficha = ?');
    valores.push(idFicha);
  }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const filas = await consultar(`SELECT COUNT(*) AS total FROM aprendiz ${where}`, valores);
  return filas[0].total;
}

async function crear({ documento, nombres, apellidos, correo, idFicha }) {
  const resultado = await consultar(
    `INSERT INTO aprendiz (documento, nombres, apellidos, correo, estado, id_ficha)
     VALUES (?, ?, ?, ?, 1, ?)`,
    [documento, nombres, apellidos, correo, idFicha]
  );
  return buscarPorId(resultado.insertId);
}

async function actualizar(id, { documento, nombres, apellidos, correo, idFicha }) {
  await consultar(
    `UPDATE aprendiz SET documento = ?, nombres = ?, apellidos = ?, correo = ?, id_ficha = ?
      WHERE id_aprendiz = ?`,
    [documento, nombres, apellidos, correo, idFicha, id]
  );
  return buscarPorId(id);
}

async function cambiarEstado(id, estado) {
  await consultar('UPDATE aprendiz SET estado = ? WHERE id_aprendiz = ?', [estado ? 1 : 0, id]);
  return buscarPorId(id);
}

/** Total de horas aprobadas acumuladas por el aprendiz. */
async function totalHoras(idAprendiz) {
  const filas = await consultar(
    `SELECT COALESCE(SUM(rh.horas_aprobadas), 0) AS horas
       FROM registro_horas rh
       JOIN participacion pa ON pa.id_participacion = rh.id_participacion
      WHERE pa.id_aprendiz = ?`,
    [idAprendiz]
  );
  return Number(filas[0].horas);
}

module.exports = {
  buscarPorId,
  buscarPorDocumento,
  buscarPorCorreo,
  registrarCuenta,
  listar,
  contar,
  crear,
  actualizar,
  cambiarEstado,
  totalHoras,
};
