# Referencia de la API — CDM Regis

URL base: `http://localhost:3000/api`

Todas las respuestas comparten el mismo formato:

```json
{ "ok": true, "mensaje": "Operación exitosa.", "datos": null, "meta": {} }
```

Las rutas protegidas requieren la cabecera `Authorization: Bearer <token>`.
El token de acceso contiene únicamente el ID y el rol del usuario y expira a los 15 minutos.

---

## Autenticación — `/auth`

| Método | Ruta                           | Acceso      | Descripción                                                                            |
| ------ | ------------------------------ | ----------- | -------------------------------------------------------------------------------------- |
| POST   | `/auth/registro`               | Público     | Crea una cuenta; permite vincular un aprendiz existente si coincide correo y documento |
| POST   | `/auth/iniciar-sesion`         | Público     | Devuelve token, usuario y permisos                                                     |
| POST   | `/auth/establecer-contrasena`  | Público     | Define la contraseña inicial con el código enviado al crear un usuario interno         |
| POST   | `/auth/recuperar-contrasena`   | Público     | Solicita por correo un código de recuperación                                          |
| POST   | `/auth/confirmar-recuperacion` | Público     | Valida el código y establece una nueva contraseña                                      |
| GET    | `/auth/perfil`                 | Autenticado | Datos del usuario de la sesión                                                         |
| PATCH  | `/auth/contrasena`             | Autenticado | Cambia la contraseña                                                                   |
| GET    | `/auth/aprendices/:documento`  | Público     | Consulta básica de un aprendiz                                                         |

**POST `/auth/iniciar-sesion`**

```json
{ "correo": "admin@sena.edu.co", "contrasena": "123456" }
```

## Usuarios internos — `/usuarios`

| Método | Ruta            | Acceso        | Descripción                                                     |
| ------ | --------------- | ------------- | --------------------------------------------------------------- |
| GET    | `/usuarios`     | Administrador | Lista usuarios internos                                         |
| POST   | `/usuarios`     | Administrador | Crea un usuario y envía un código para configurar su contraseña |
| PUT    | `/usuarios/:id` | Administrador | Actualiza los datos del usuario                                 |
| DELETE | `/usuarios/:id` | Administrador | Elimina un usuario sin registros asociados                      |

---

## Aprendices — `/aprendices`

| Método | Ruta                     | Acceso                     | Descripción                                                          |
| ------ | ------------------------ | -------------------------- | -------------------------------------------------------------------- |
| GET    | `/aprendices`            | Administrador, Profesional | Listado paginado. Filtros: `busqueda`, `idFicha`, `pagina`, `limite` |
| GET    | `/aprendices/:id`        | Autenticado                | Detalle del aprendiz                                                 |
| GET    | `/aprendices/:id/horas`  | Autenticado                | Horas acumuladas, meta, porcentaje e historial                       |
| POST   | `/aprendices`            | Administrador, Profesional | Registra un aprendiz                                                 |
| PUT    | `/aprendices/:id`        | Administrador, Profesional | Actualiza datos                                                      |
| PATCH  | `/aprendices/:id/estado` | Administrador              | Activa o inactiva                                                    |

---

## Actividades — `/actividades`

| Método | Ruta                      | Acceso                     | Descripción                                                      |
| ------ | ------------------------- | -------------------------- | ---------------------------------------------------------------- |
| GET    | `/actividades`            | Autenticado                | Listado. Filtros: `busqueda`, `idUsuario`, `desde`, `hasta`      |
| GET    | `/actividades/:id`        | Autenticado                | Detalle                                                          |
| POST   | `/actividades`            | Administrador, Profesional | Crea actividad; el código `ACTnnn` se genera solo si no se envía |
| PUT    | `/actividades/:id`        | Administrador, Profesional | Actualiza (sólo el autor o el administrador)                     |
| PATCH  | `/actividades/:id/estado` | Administrador, Profesional | Habilita o deshabilita                                           |

```json
{
  "nombre": "Torneo de fútbol",
  "descripcion": "Actividad deportiva",
  "fecha": "2026-06-10",
  "horas": 8
}
```

---

## Participación — `/participaciones`

| Método | Ruta                          | Acceso                     | Descripción                                    |
| ------ | ----------------------------- | -------------------------- | ---------------------------------------------- |
| GET    | `/participaciones`            | Autenticado                | Listado. Filtros: `idAprendiz`, `idActividad`  |
| POST   | `/participaciones`            | Autenticado                | Registra asistencia y horas en una transacción |
| PATCH  | `/participaciones/:id/estado` | Administrador, Profesional | Corrige el estado y recalcula horas            |

```json
{ "documento": "1001234567", "codigoActividad": "ACT001", "estado": "Asistió", "firma": "..." }
```

Errores esperados: documento inexistente (404), actividad inválida o inactiva (404 / 403), participación duplicada (409).

---

## Certificados — `/certificados`

| Método | Ruta                                 | Acceso                                      | Descripción                                        |
| ------ | ------------------------------------ | ------------------------------------------- | -------------------------------------------------- |
| GET    | `/certificados`                      | Administrador, Profesional                  | Listado paginado                                   |
| GET    | `/certificados/aprendiz/:idAprendiz` | Autenticado                                 | Certificados del aprendiz                          |
| POST   | `/certificados`                      | Administrador, Profesional, Aprendiz        | Emite el certificado si se alcanzaron las 40 horas |
| GET    | `/certificados/:id/pdf`              | Administrador, Profesional, propio Aprendiz | Descarga el certificado en PDF                     |

---

## Reportes — `/reportes`

| Método | Ruta                                        | Descripción                                                                      |
| ------ | ------------------------------------------- | -------------------------------------------------------------------------------- |
| GET    | `/reportes/resumen`                         | Certificados, actividades, horas, profesionales registrados y aprendices activos |
| GET    | `/reportes/profesionales`                   | Actividades y horas por profesional                                              |
| GET    | `/reportes/actividades`                     | Participantes por actividad                                                      |
| GET    | `/reportes/fichas`                          | Participación y horas por ficha                                                  |
| GET    | `/reportes/horas-aprendices`                | Horas acumuladas por aprendiz                                                    |
| GET    | `/reportes/:reporte/exportar?formato=pdf`   | Exporta un reporte en PDF                                                        |
| GET    | `/reportes/:reporte/exportar?formato=excel` | Exporta un reporte en Excel                                                      |

Acceso: Administrador y Profesional Bienestar.

Valores de `:reporte`: `resumen`, `profesionales`, `actividades`, `fichas` y `horas-aprendices`.

---

## Catálogos — `/catalogos`

| Método | Ruta                   | Acceso        |
| ------ | ---------------------- | ------------- |
| GET    | `/catalogos/programas` | Público       |
| GET    | `/catalogos/fichas`    | Autenticado   |
| GET    | `/catalogos/roles`     | Administrador |
| GET    | `/catalogos/permisos`  | Administrador |

---

## Servicio

| Método | Ruta     | Descripción                    |
| ------ | -------- | ------------------------------ |
| GET    | `/salud` | Comprobación de disponibilidad |

---

## Códigos de estado

| Código    | Significado                                 |
| --------- | ------------------------------------------- |
| 200 / 201 | Operación exitosa / recurso creado          |
| 400       | Datos inválidos (ver `detalles`)            |
| 401       | Sin sesión o token expirado                 |
| 403       | Sin permisos para la acción                 |
| 404       | Recurso no encontrado                       |
| 409       | Conflicto (duplicado o registro en uso)     |
| 429       | Demasiadas peticiones                       |
| 500 / 503 | Error interno / base de datos no disponible |
