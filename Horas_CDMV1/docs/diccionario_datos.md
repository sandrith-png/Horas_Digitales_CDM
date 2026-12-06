# Diccionario de datos - Horas Digitales CDM

**Fuente:** `database/horas_bienestar_cdm.sql`  
**Base de datos:** `horas_bienestar_cdm`  
**Motor:** InnoDB / MySQL compatible  
**Ultima actualizacion:** 2026-09-22

Este documento describe el esquema vigente usado por el backend de Horas Digitales CDM. Los nombres y tipos corresponden al dump SQL actual.

## Convenciones

- **PK:** clave primaria.
- **FK:** clave foranea.
- **UQ:** valor unico.
- **NULL:** el campo permite valores nulos.
- `tinyint(1)`: se usa como indicador booleano; `1` significa activo/verdadero y `0` inactivo/falso.
- Las tablas usan `utf8mb4` y motor InnoDB.

## Resumen de tablas

| Tabla                     | Proposito                                                      |
| ------------------------- | -------------------------------------------------------------- |
| `usuario`                 | Cuentas internas, profesionales y administradores del sistema. |
| `rol`                     | Roles disponibles para autenticacion y autorizacion.           |
| `permiso`                 | Permisos funcionales del sistema.                              |
| `rol_permiso`             | Relacion muchos a muchos entre roles y permisos.               |
| `recuperacion_contrasena` | Codigos temporales para recuperar o configurar contrasenas.    |
| `aprendiz`                | Datos academicos y personales de los aprendices.               |
| `programa_formacion`      | Catalogo de programas de formacion.                            |
| `ficha`                   | Fichas asociadas a programas de formacion.                     |
| `actividad`               | Actividades de Bienestar creadas por un usuario responsable.   |
| `participacion`           | Registro de participacion de un aprendiz en una actividad.     |
| `registro_horas`          | Horas aprobadas derivadas de una participacion.                |
| `firma_digital`           | Firma asociada a una participacion.                            |
| `certificado`             | Certificados emitidos por cumplimiento de horas.               |

## `usuario`

Almacena las cuentas usadas para iniciar sesion. El rol determina los permisos y el acceso a los endpoints.

| Campo        | Tipo           | Nulo | Default         | Clave | Descripcion                                             |
| ------------ | -------------- | ---- | --------------- | ----- | ------------------------------------------------------- |
| `id_usuario` | `int(11)`      | No   | Auto incremento | PK    | Identificador del usuario.                              |
| `nombre`     | `varchar(100)` | No   | -               | -     | Nombre visible del usuario.                             |
| `documento`  | `varchar(20)`  | Si   | `NULL`          | UQ    | Documento de identidad.                                 |
| `cargo`      | `varchar(100)` | Si   | `NULL`          | -     | Cargo del usuario interno.                              |
| `correo`     | `varchar(100)` | Si   | `NULL`          | UQ    | Correo usado para autenticacion.                        |
| `contrasena` | `varchar(255)` | Si   | `NULL`          | -     | Contrasena almacenada por el servicio de autenticacion. |
| `id_rol`     | `int(11)`      | Si   | `NULL`          | FK    | Referencia a `rol.id_rol`.                              |

## `rol`

Catalogo de roles de acceso.

| Campo        | Tipo          | Nulo | Default         | Clave | Descripcion                                                      |
| ------------ | ------------- | ---- | --------------- | ----- | ---------------------------------------------------------------- |
| `id_rol`     | `int(11)`     | No   | Auto incremento | PK    | Identificador del rol.                                           |
| `nombre_rol` | `varchar(50)` | No   | -               | -     | Nombre del rol: Administrador, Profesional Bienestar o Aprendiz. |

## `permiso`

Catalogo de capacidades funcionales.

| Campo            | Tipo           | Nulo | Default         | Clave | Descripcion                   |
| ---------------- | -------------- | ---- | --------------- | ----- | ----------------------------- |
| `id_permiso`     | `int(11)`      | No   | Auto incremento | PK    | Identificador del permiso.    |
| `nombre_permiso` | `varchar(100)` | No   | -               | -     | Nombre del permiso funcional. |

## `rol_permiso`

Tabla puente para la asignacion de permisos a roles.

| Campo        | Tipo      | Nulo | Default | Clave  | Descripcion                        |
| ------------ | --------- | ---- | ------- | ------ | ---------------------------------- |
| `id_rol`     | `int(11)` | No   | -       | PK, FK | Referencia a `rol.id_rol`.         |
| `id_permiso` | `int(11)` | No   | -       | PK, FK | Referencia a `permiso.id_permiso`. |

La clave primaria compuesta evita repetir un permiso dentro del mismo rol.

## `recuperacion_contrasena`

Gestiona codigos hash temporales para recuperar la contrasena o configurarla por primera vez.

| Campo             | Tipo           | Nulo | Default         | Clave | Descripcion                           |
| ----------------- | -------------- | ---- | --------------- | ----- | ------------------------------------- |
| `id_recuperacion` | `int(11)`      | No   | Auto incremento | PK    | Identificador de la solicitud.        |
| `id_usuario`      | `int(11)`      | No   | -               | FK    | Usuario que solicita la recuperacion. |
| `codigo_hash`     | `varchar(255)` | No   | -               | -     | Hash del codigo enviado.              |
| `expira_en`       | `datetime`     | No   | -               | -     | Fecha y hora de expiracion.           |
| `usado`           | `tinyint(1)`   | No   | `0`             | -     | Indica si el codigo ya fue utilizado. |

## `aprendiz`

Contiene la identidad y asociacion academica del aprendiz. Es independiente de `usuario`, aunque el registro de cuenta usa el mismo correo durante el registro.

| Campo         | Tipo           | Nulo | Default         | Clave | Descripcion                    |
| ------------- | -------------- | ---- | --------------- | ----- | ------------------------------ |
| `id_aprendiz` | `int(11)`      | No   | Auto incremento | PK    | Identificador del aprendiz.    |
| `documento`   | `varchar(20)`  | Si   | `NULL`          | UQ    | Documento del aprendiz.        |
| `nombres`     | `varchar(100)` | Si   | `NULL`          | -     | Nombres.                       |
| `apellidos`   | `varchar(100)` | Si   | `NULL`          | -     | Apellidos.                     |
| `correo`      | `varchar(100)` | Si   | `NULL`          | -     | Correo del aprendiz.           |
| `estado`      | `tinyint(1)`   | Si   | `1`             | -     | Estado del aprendiz.           |
| `id_ficha`    | `int(11)`      | Si   | `NULL`          | FK    | Referencia a `ficha.id_ficha`. |

## `programa_formacion`

Catalogo de programas de formacion.

| Campo             | Tipo           | Nulo | Default         | Clave | Descripcion                 |
| ----------------- | -------------- | ---- | --------------- | ----- | --------------------------- |
| `id_programa`     | `int(11)`      | No   | Auto incremento | PK    | Identificador del programa. |
| `nombre_programa` | `varchar(150)` | Si   | `NULL`          | -     | Nombre del programa.        |

## `ficha`

Agrupa aprendices dentro de un programa de formacion.

| Campo          | Tipo          | Nulo | Default         | Clave | Descripcion                                    |
| -------------- | ------------- | ---- | --------------- | ----- | ---------------------------------------------- |
| `id_ficha`     | `int(11)`     | No   | Auto incremento | PK    | Identificador de la ficha.                     |
| `numero_ficha` | `varchar(20)` | Si   | `NULL`          | -     | Numero institucional de la ficha.              |
| `id_programa`  | `int(11)`     | Si   | `NULL`          | FK    | Referencia a `programa_formacion.id_programa`. |

## `actividad`

Representa una actividad de Bienestar registrada por un usuario responsable.

| Campo               | Tipo           | Nulo | Default               | Clave | Descripcion                                             |
| ------------------- | -------------- | ---- | --------------------- | ----- | ------------------------------------------------------- |
| `id_actividad`      | `int(11)`      | No   | Auto incremento       | PK    | Identificador de la actividad.                          |
| `codigo_actividad`  | `varchar(20)`  | Si   | `NULL`                | UQ    | Codigo publico de la actividad.                         |
| `codigo_validacion` | `varchar(23)`  | Si   | `NULL`                | UQ    | Codigo usado para validar la participacion.             |
| `nombre`            | `varchar(100)` | Si   | `NULL`                | -     | Nombre de la actividad.                                 |
| `descripcion`       | `text`         | Si   | `NULL`                | -     | Descripcion de la actividad.                            |
| `fecha`             | `date`         | Si   | `NULL`                | -     | Fecha de realizacion.                                   |
| `horas_otorgadas`   | `int(11)`      | Si   | `NULL`                | -     | Horas que puede otorgar la actividad.                   |
| `estado`            | `tinyint(1)`   | Si   | `1`                   | -     | Indica si la actividad esta activa.                     |
| `creado_en`         | `timestamp`    | No   | `current_timestamp()` | -     | Fecha y hora de creacion.                               |
| `id_usuario`        | `int(11)`      | Si   | `NULL`                | FK    | Usuario responsable; referencia a `usuario.id_usuario`. |

El codigo de validacion pertenece directamente a `actividad`; no existe una tabla independiente de codigos.

## `participacion`

Registra la participacion de un aprendiz en una actividad.

| Campo                  | Tipo          | Nulo | Default         | Clave | Descripcion                            |
| ---------------------- | ------------- | ---- | --------------- | ----- | -------------------------------------- |
| `id_participacion`     | `int(11)`     | No   | Auto incremento | PK    | Identificador de la participacion.     |
| `id_aprendiz`          | `int(11)`     | Si   | `NULL`          | FK    | Referencia a `aprendiz.id_aprendiz`.   |
| `id_actividad`         | `int(11)`     | Si   | `NULL`          | FK    | Referencia a `actividad.id_actividad`. |
| `fecha_registro`       | `datetime`    | Si   | `NULL`          | -     | Fecha y hora del registro.             |
| `estado_participacion` | `varchar(50)` | Si   | `NULL`          | -     | Estado de asistencia o participacion.  |

El modelo aplica una validacion de participacion duplicada por aprendiz y actividad.

## `registro_horas`

Almacena las horas aprobadas asociadas a una participacion.

| Campo              | Tipo       | Nulo | Default         | Clave  | Descripcion                                    |
| ------------------ | ---------- | ---- | --------------- | ------ | ---------------------------------------------- |
| `id_registro`      | `int(11)`  | No   | Auto incremento | PK     | Identificador del registro de horas.           |
| `horas_aprobadas`  | `int(11)`  | Si   | `NULL`          | -      | Cantidad de horas aprobadas.                   |
| `fecha_registro`   | `datetime` | Si   | `NULL`          | -      | Fecha y hora del registro.                     |
| `id_participacion` | `int(11)`  | Si   | `NULL`          | UQ, FK | Referencia a `participacion.id_participacion`. |

La restriccion unica permite un registro de horas por participacion.

## `firma_digital`

Almacena la firma relacionada con una participacion.

| Campo              | Tipo       | Nulo | Default         | Clave  | Descripcion                    |
| ------------------ | ---------- | ---- | --------------- | ------ | ------------------------------ |
| `id_firma`         | `int(11)`  | No   | Auto incremento | PK     | Identificador de la firma.     |
| `firma`            | `text`     | Si   | `NULL`          | -      | Contenido de la firma digital. |
| `fecha_firma`      | `datetime` | Si   | `NULL`          | -      | Fecha y hora de la firma.      |
| `id_participacion` | `int(11)`  | Si   | `NULL`          | UQ, FK | Participacion firmada.         |

## `certificado`

Registra la emision de certificados cuando el aprendiz alcanza la meta de horas configurada por el backend, actualmente 40 horas.

| Campo            | Tipo          | Nulo | Default         | Clave | Descripcion                                                |
| ---------------- | ------------- | ---- | --------------- | ----- | ---------------------------------------------------------- |
| `id_certificado` | `int(11)`     | No   | Auto incremento | PK    | Identificador del certificado.                             |
| `fecha_emision`  | `date`        | Si   | `NULL`          | -     | Fecha de emision.                                          |
| `total_horas`    | `int(11)`     | Si   | `NULL`          | -     | Total de horas acreditadas.                                |
| `estado`         | `varchar(50)` | Si   | `NULL`          | -     | Estado del certificado, por ejemplo `Generado`.            |
| `id_aprendiz`    | `int(11)`     | Si   | `NULL`          | FK    | Aprendiz certificado; referencia a `aprendiz.id_aprendiz`. |

El PDF se genera bajo demanda mediante el servicio de certificados; la tabla no almacena una ruta de archivo.

## Relaciones

| Tabla origen              | Campo              | Tabla destino        | Cardinalidad | Regla                                                    |
| ------------------------- | ------------------ | -------------------- | ------------ | -------------------------------------------------------- |
| `usuario`                 | `id_rol`           | `rol`                | N:1          | Un usuario puede tener un rol.                           |
| `actividad`               | `id_usuario`       | `usuario`            | N:1          | Un usuario puede registrar varias actividades.           |
| `recuperacion_contrasena` | `id_usuario`       | `usuario`            | N:1          | Un usuario puede tener varias solicitudes.               |
| `rol_permiso`             | `id_rol`           | `rol`                | N:1          | Un rol puede tener varios permisos.                      |
| `rol_permiso`             | `id_permiso`       | `permiso`            | N:1          | Un permiso puede estar en varios roles.                  |
| `ficha`                   | `id_programa`      | `programa_formacion` | N:1          | Un programa puede tener varias fichas.                   |
| `aprendiz`                | `id_ficha`         | `ficha`              | N:1          | Una ficha puede agrupar varios aprendices.               |
| `participacion`           | `id_aprendiz`      | `aprendiz`           | N:1          | Un aprendiz puede tener varias participaciones.          |
| `participacion`           | `id_actividad`     | `actividad`          | N:1          | Una actividad puede tener varios participantes.          |
| `registro_horas`          | `id_participacion` | `participacion`      | 1:1          | Una participacion puede tener un registro de horas.      |
| `firma_digital`           | `id_participacion` | `participacion`      | 1:1          | Una participacion puede tener una firma.                 |
| `certificado`             | `id_aprendiz`      | `aprendiz`           | N:1          | Un aprendiz puede tener varios certificados registrados. |

## Reglas funcionales relacionadas

- La meta para emitir un certificado esta definida como `HORAS_META = 40` en `src/controllers/aprendiz.controller.js`.
- Los reportes calculan horas desde `registro_horas.horas_aprobadas` y las relacionan con `participacion`.
- Las actividades inactivas se controlan mediante `actividad.estado`.
- Los aprendices se habilitan o deshabilitan mediante `aprendiz.estado`.
- La recuperacion de contrasena usa `codigo_hash`, `expira_en` y `usado`; el codigo sin procesar no se almacena en la base de datos.
- El esquema no tiene una tabla de tipos de documento ni una tabla separada para codigos de validacion.
