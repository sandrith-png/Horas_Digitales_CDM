# CDM Regis — Horas Digitales CDM

Plataforma web para la **gestión digital de las horas de Bienestar** de los aprendices del SENA · Centro de Diseño y Metrología.

> **Misión.** Facilitar la gestión digital, segura y eficiente de las horas de Bienestar, garantizando el registro, validación y seguimiento de la participación de los aprendices.
>
> **Visión.** Ser una solución digital de referencia en el CDM para la gestión de las horas de Bienestar, contribuyendo a procesos institucionales más organizados, transparentes y eficientes.

Desarrollado por **Sandrith Gutiérrez** de **Trivales Develops**
© 2026 SENA Centro de Diseño y Metrología. Todos los derechos reservados.

---

## Tecnologías

| Capa          | Herramienta                                                     |
| ------------- | --------------------------------------------------------------- |
| Servidor      | Node.js 18+ · Express 4                                         |
| Base de datos | MySQL / MariaDB (`mysql2`, consultas parametrizadas)            |
| Seguridad     | Helmet · CORS · express-rate-limit · bcryptjs · JSON Web Tokens |
| Validación    | express-validator                                               |
| Frontend      | HTML5 · CSS3 (variables nativas) · JavaScript sin dependencias  |
| Editor        | Visual Studio Code (configuración incluida en `.vscode/`)       |

---

## Estructura del proyecto

```
CDM_Regis/
├── server.js                  Arranque del servidor y apagado ordenado
├── package.json
├── .env.example               Plantilla de variables de entorno
├── DESIGN.md                  Sistema de diseño (color, tipografía, componentes)
│
├── src/                       Backend (arquitectura por capas)
│   ├── app.js                 Configuración de Express y middlewares
│   ├── config/                env.js · database.js (pool y transacciones)
│   ├── models/                Acceso a datos (SQL parametrizado)
│   ├── controllers/           Reglas de negocio y respuesta HTTP
│   ├── routes/                Definición de endpoints por módulo
│   ├── middlewares/           Autenticación, validación, errores, límites
│   ├── validators/            Reglas de express-validator
│   ├── services/              Token JWT y cifrado de contraseñas
│   └── utils/                 ApiError, respuesta, paginación, logger
│
├── public/                    Frontend estático servido por Express
│   ├── index.html             Página de inicio (landing)
│   ├── assets/
│   │   ├── css/               colores.css · base.css · publico.css · landing.css · app.css
│   │   ├── js/                api.js · validation.js · landing.js · ui.js · datos.js
│   │   └── img/               Logotipos e ilustraciones de bienestar
│   └── views/
│       ├── auth/              Iniciar sesión · Registrarse · Recuperar contraseña
│       ├── aprendiz/          Tablero · Registro de actividades · Certificado · Perfil
│       └── profesional/       Actividades · Aprendices · Fichas · Participación · Reportes
│
├── database/
│   └── horas_bienestar_cdm.sql   Esquema, migraciones y datos de prueba
│
└── docs/
    └── API.md                 Referencia de endpoints
```

**Separación de responsabilidades.** Una ruta no consulta la base de datos, un modelo no responde HTTP y un controlador no arma SQL. Cada capa se puede probar o cambiar sin tocar las demás.

---

## Puesta en marcha

### 1. Requisitos

- Node.js 18 o superior
- MySQL 8 o MariaDB 10.4+ (XAMPP / Laragon sirven)
- Visual Studio Code (recomendado)

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear la base de datos

Desde phpMyAdmin o la consola de MySQL:

```bash
mysql -u root -p < database/horas_bienestar_cdm.sql
```

En una base de datos existente, después de respaldarla, ejecuta una sola vez
`database/migrations/20261206_eliminar_estado_usuario.sql` para retirar la columna
obsoleta `usuario.estado`.

El volcado `horas_bienestar_cdm.sql` crea la base de datos, las tablas del modelo, los campos de usuarios internos, los códigos de validación de actividades, la recuperación de contraseñas, las llaves foráneas y los datos de prueba.

### 4. Configurar las variables de entorno

```bash
cp .env.example .env        # en Windows: copy .env.example .env
```

Edita `.env` con los datos de tu servidor MySQL, configura `SMTP_HOST`, `SMTP_PORT`,
`SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` y `SMTP_FROM` para el proveedor de correo,
y genera una clave JWT real:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 5. Ejecutar

```bash
npm run dev     # desarrollo, con recarga automática (nodemon)
npm start       # producción
```

Abre <http://localhost:3000>. La API responde en <http://localhost:3000/api/salud>.

### 6. Publicar con Railway y Netlify

Netlify publica el frontend estático y reenvía `/api/*` a una función proxy.
Railway ejecuta Express y MySQL; la base de Railway no comparte datos
automáticamente con la base local.

El proyecto está dentro de la carpeta `Horas_CDMV1` del repositorio. Configura
`/Horas_CDMV1` como **Root Directory** y
`/Horas_CDMV1/railway.json` como **Railway Config File** del servicio Railway.
En Netlify, configura `Horas_CDMV1` como **Base directory** para que ambas
plataformas encuentren sus archivos de configuración.

1. En Railway, crea un proyecto desde el repositorio y agrega un servicio MySQL.
   En el servicio de la aplicación, configura `DB_HOST`, `DB_PORT`, `DB_USER`,
   `DB_PASSWORD` y `DB_NAME` con las variables privadas del servicio MySQL.
2. Configura en la aplicación Railway `NODE_ENV=production`, `JWT_SECRET`,
   `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`,
   `SMTP_FROM` y `APP_URL=https://horas-digitales-cdm-459.netlify.app`.
   Railway asigna `PORT`; no lo fijes manualmente.
3. Inicializa la base MySQL de Railway con el esquema del proyecto y migra los
   datos locales que realmente deban quedar en producción. No importes datos de
   prueba ni contraseñas predeterminadas sin revisarlos y reemplazarlos.
4. Genera un dominio público para el servicio Express. Verifica que
   `https://<dominio-del-backend>/api/salud` responda correctamente.
5. En Netlify, agrega la variable de entorno `BACKEND_URL` con la URL raíz del
   servicio Railway, sin `/api` al final, y vuelve a publicar el sitio.
   La función proxy la utiliza en tiempo de ejecución; no guardes claves en el
   repositorio.
6. Comprueba `https://horas-digitales-cdm-459.netlify.app/api/salud` y luego
   prueba el inicio de sesión y la recuperación de contraseña.

La cuenta de correo y el perfil del aprendiz también deben existir en la base
de producción. El perfil que solo existe en XAMPP no se copia al crear Railway
MySQL. Mantén las contraseñas de Railway y SMTP en las variables privadas de
cada proveedor, nunca en `.env.example` ni en Git.

---

## Roles y permisos

| Rol                       | Puede                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| **Administrador**         | Todo: usuarios, actividades, aprendices y reportes                                         |
| **Profesional Bienestar** | Crear y gestionar actividades, registrar participación, emitir certificados y ver reportes |
| **Aprendiz**              | Consultar sus horas, registrar su participación y descargar su certificado                 |

La meta institucional está fijada en **40 horas** (`HORAS_META` en `src/controllers/aprendiz.controller.js`). El certificado sólo se emite cuando el aprendiz alcanza esa meta.

---

## Seguridad aplicada

- **Contraseñas cifradas** con bcrypt; el servicio detecta contraseñas heredadas en texto plano para facilitar la migración de los datos de prueba.
- **JWT** con sólo el ID y rol en el payload; expira en 15 minutos y viaja en `Authorization: Bearer`.
- **Recuperación de contraseña**: el código se envía por SMTP sólo cuando el correo existe; la respuesta es neutral para no revelar qué correos están registrados. Revisa la carpeta de spam; el servidor registra si SMTP aceptó el envío.
- **Contraseña inicial de usuarios internos**: al crear un profesional o administrador, se envía un código temporal para que configure su contraseña.
- **Vinculación de aprendices existentes**: el registro crea una cuenta de acceso cuando coinciden el correo y el documento del perfil previamente cargado; luego envía un código para definir la contraseña.
- **Consultas parametrizadas** en todos los modelos: sin concatenación de entradas del usuario.
- **Transacciones** en el registro de participación (participación + horas + firma se guardan juntos o no se guardan).
- **Cabeceras de seguridad** con Helmet y política de contenido restrictiva.
- **Límite de peticiones**: 300 cada 15 min en general y 10 cada 10 min en autenticación.
- **Mensajes genéricos** en el inicio de sesión: no se revela si el correo existe.
- El archivo `.env` está en `.gitignore`; nunca debe subirse al repositorio.

> ⚠️ Los usuarios del volcado traen la contraseña `123456` en texto plano. Antes de cualquier despliegue real, cámbialas con `PATCH /api/auth/contrasena`.

---

## Convenciones de código

- `'use strict'` en todos los archivos del backend; módulos CommonJS.
- Nomenclatura del dominio en español; `camelCase` para variables y funciones.
- Un archivo por responsabilidad: `<modulo>.model.js`, `<modulo>.controller.js`, `<modulo>.routes.js`.
- Controladores asíncronos envueltos en `asyncHandler`: sin `try/catch` repetido.
- Errores esperados con `ApiError`; el middleware central da formato a la respuesta.
- Formato con Prettier y revisión con ESLint:

```bash
npm run lint:fix
npm run format
```

---

## Formato de respuesta de la API

Éxito:

```json
{
  "ok": true,
  "mensaje": "Operación exitosa.",
  "datos": {},
  "meta": { "pagina": 1, "limite": 20, "total": 21, "totalPaginas": 2 }
}
```

Error:

```json
{
  "ok": false,
  "mensaje": "Los datos enviados no son válidos.",
  "detalles": [{ "campo": "correo", "mensaje": "Ingresa un correo electrónico válido." }]
}
```

La referencia completa de endpoints está en [`docs/API.md`](docs/API.md).

---

## Trabajo en Visual Studio Code

El repositorio incluye `.vscode/` con formato al guardar, corrección de ESLint y una configuración de depuración («CDM Regis: depurar servidor», tecla F5). Al abrir el proyecto, VS Code sugerirá las extensiones recomendadas: ESLint, Prettier, Path Intellisense, Thunder Client y SQLTools.
