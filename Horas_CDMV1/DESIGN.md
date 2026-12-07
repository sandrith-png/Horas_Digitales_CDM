# DESIGN.md — Sistema de diseño de CDM Regis

Guía de diseño de **CDM Regis**, la plataforma de Horas Digitales del SENA Centro de Diseño y Metrología.
Desarrollado por **Sandrith Gutiérrez** — _Trivales Develops_.

---

## 1. Identidad

| Elemento                   | Detalle                                                                     |
| -------------------------- | --------------------------------------------------------------------------- |
| Producto                   | CDM Regis — Horas Digitales CDM                                             |
| Entidad                    | SENA · Centro de Diseño y Metrología (regional distrital)                   |
| Desarrollo                 | Trivales Develops — _Soluciones de código que crecen con el futuro_         |
| Logotipo del producto      | `public/assets/img/cdm-regis.png` · versión vectorial: `logo-cdm-regis.svg` |
| Logotipo del desarrollador | `public/assets/img/trivales-develops.png`                                   |

**Uso del logotipo:** mantener un área de respeto equivalente a la altura de la letra "H" en todos los lados. No deformar, no recolorear, no aplicar sombras. Sobre fondos oscuros, usar la versión sobre tarjeta blanca (`.pie-logo`).

---

## 2. Color

La paleta completa vive en un único archivo: **`public/assets/css/colores.css`**.
Es la única fuente de verdad del color. **No se escriben valores hexadecimales fuera de ese archivo**: siempre se usa `var(--nombre)`.

### Paleta institucional

| Token            | Código    | Uso                                       |
| ---------------- | --------- | ----------------------------------------- |
| `--verde`        | `#39A900` | Verde CDM — color institucional principal |
| `--verde-claro`  | `#6ED600` | Acciones y barras de progreso             |
| `--verde-suave`  | `#EAF6E3` | Fondos de éxito / estado positivo         |
| `--verde-hover`  | `#2F8D00` | Interacción (hover / focus)               |
| `--morado`       | `#6B3AC2` | Color secundario                          |
| `--morado-claro` | `#F1ECFB` | Fondos secundarios                        |
| `--morado-hover` | `#582DA3` | Interacción                               |
| `--azul`         | `#3A6FF7` | Información y enlaces                     |
| `--turquesa`     | `#23AFAF` | Color de apoyo                            |
| `--rojo`         | `#D64545` | Errores y eliminación                     |
| `--rojo-suave`   | `#FCECEC` | Fondo de error                            |
| `--texto`        | `#26332A` | Texto principal                           |
| `--texto-suave`  | `#647067` | Descripciones y texto secundario          |
| `--borde`        | `#DDE5DF` | Separadores y bordes                      |
| `--fondo`        | `#F7F9F7` | Fondo general                             |
| `--blanco`       | `#FFFFFF` | Tarjetas                                  |

### Alias semánticos

Para que el significado no dependa del tono concreto, los componentes usan alias:
`--color-primario`, `--color-primario-hover`, `--color-secundario`, `--color-exito`, `--color-exito-fondo`, `--color-error`, `--color-error-fondo`, `--color-info`.

### Gradientes de marca

- `--gradiente-marca`: verde claro → turquesa → azul (encabezados y acentos).
- `--gradiente-primario`: verde claro → verde (botón principal).
- `--gradiente-secundario`: morado → azul (acentos secundarios).

### Accesibilidad del color

- El texto sobre fondo claro usa `--texto` (contraste ≥ 7:1 sobre `--blanco`).
- El verde `#39A900` **no** se usa como color de texto pequeño sobre blanco; se reserva para fondos, bordes, iconos y títulos grandes (≥ 24 px en negrita).
- El color nunca es el único portador de información: los estados llevan además texto o icono (badges `Registrado`, `No participó`, `Error en código`).

---

## 3. Tipografía

| Nivel      | Familia | Tamaño                                        | Peso |
| ---------- | ------- | --------------------------------------------- | ---- |
| `h1`       | Poppins | `clamp(1.9rem, 4vw, 2.7rem)`                  | 800  |
| `h2`       | Poppins | `clamp(1.6rem, 3vw, 2.1rem)`                  | 800  |
| `h3`       | Poppins | 1.15 – 1.25 rem                               | 700  |
| Cuerpo     | Poppins | 0.95 rem                                      | 400  |
| Secundario | Poppins | 0.85 rem                                      | 400  |
| Etiquetas  | Poppins | 0.78 rem, `letter-spacing: .08em`, mayúsculas | 700  |

Familia declarada en `--fuente`, con respaldo: `'Poppins', 'Segoe UI', system-ui, -apple-system, sans-serif`.
Altura de línea mínima de 1.6 en párrafos largos.

---

## 4. Espaciado, radios y elevación

- **Escala de espaciado:** 4 · 8 · 12 · 18 · 26 · 36 · 56 · 72 px.
- **Radios:** `--radio-sm` 8 px (campos), `--radio` 14 px (botones y paneles), `--radio-lg` 24 px (tarjetas y secciones destacadas).
- **Elevación:** `--sombra-suave` (reposo), `--sombra` (tarjetas y modales), `--sombra-elevada` (hover).

---

## 5. Componentes

| Componente           | Clase                          | Notas                                              |
| -------------------- | ------------------------------ | -------------------------------------------------- |
| Botón principal      | `.btn .btn-primario`           | Gradiente primario, texto blanco                   |
| Botón secundario     | `.btn .btn-secundario`         | Contorno morado sobre blanco                       |
| Botón de texto       | `.btn .btn-texto`              | Enlaces de acción, subrayado                       |
| Campo de formulario  | `.campo` + `.input-grupo`      | Icono, `:focus-within` verde, mensaje `.error-msg` |
| Estado de error      | `.campo.invalido`              | Borde rojo y mensaje visible                       |
| Aviso flotante       | `.toast` (`.exito` / `.error`) | Aparece abajo a la derecha, 3.2 s                  |
| Etiqueta de estado   | `.badge`                       | Variantes activo, registrado, error, no participó  |
| Tarjeta de área      | `.tarjeta-area`                | Imagen 190 px + cuerpo, hover elevado              |
| Tarjeta de propósito | `.tarjeta-proposito`           | Borde superior verde (misión) / morado (visión)    |

---

## 6. Estructura de la página de inicio

1. **Barra de navegación** fija, con logotipo CDM Regis y accesos a Iniciar sesión / Registrarse.
2. **Hero** con la propuesta de valor y las dos acciones principales.
3. **Áreas de Bienestar del CDM**: Recreación, Arte, Cultura y Deporte (cuatro tarjetas con ilustración).
4. **Propósito**: misión y visión del sistema.
5. **Pie de página**: marca, accesos, créditos de desarrollo y aviso de derechos.

Las ilustraciones de las cuatro áreas son SVG propios (`recreacion.svg`, `arte.svg`, `cultura.svg`, `deporte.svg`), sin dependencias externas ni derechos de terceros. Se pueden reemplazar por fotografías reales del centro conservando la relación 800 × 520 y el nombre de archivo.

---

## 7. Accesibilidad (objetivo WCAG 2.1 AA)

- Enlace **«Saltar al contenido principal»** en todas las vistas.
- Todas las imágenes con `alt` descriptivo; las decorativas con `aria-hidden="true"`.
- Foco siempre visible: `:focus-visible` con contorno azul de 3 px.
- Formularios con `label` asociado, `aria-invalid` en error y mensajes de error enlazados al campo.
- Navegación por teclado completa; el menú móvil reporta `aria-expanded`.
- Se respeta `prefers-reduced-motion`: sin desplazamiento suave ni transformaciones en hover.
- Jerarquía de encabezados sin saltos (`h1` → `h2` → `h3`).

---

## 8. Diseño adaptable

| Punto de corte | Comportamiento                                               |
| -------------- | ------------------------------------------------------------ |
| ≥ 1024 px      | Rejilla de 4 columnas en áreas de bienestar                  |
| 720 – 1023 px  | Rejilla de 2 columnas, formularios en una columna            |
| ≤ 860 px       | Menú de navegación colapsado en botón hamburguesa            |
| ≤ 480 px       | Tarjetas de autenticación a ancho completo, padding reducido |

Las rejillas usan `repeat(auto-fit, minmax(...))`, de modo que se adaptan sin necesidad de más puntos de corte.

---

## 9. Idioma y tono

- Interfaz completamente en **español**, tratando al usuario de **tú**.
- Mensajes de error concretos y orientados a la acción («Ingresa un correo electrónico válido»), nunca culpabilizadores.
- Nomenclatura del código también en español (`aprendiz`, `participacion`, `horasAcumuladas`), coherente con el dominio institucional.

---

## 10. Archivos de estilo

| Archivo       | Contenido                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------- |
| `colores.css` | Variables de color, gradientes, sombras, radios y tipografía. **Cargar siempre primero.** |
| `base.css`    | Reset, botones, formularios, toast, badges, utilidades                                    |
| `publico.css` | Página de inicio y tarjetas de autenticación                                              |
| `landing.css` | Secciones, tarjetas y pie de la página de inicio                                          |
| `app.css`     | Paneles internos: barra lateral, tablas, modales, tableros                                |

Orden de carga obligatorio: `colores.css` → `base.css` → (`publico.css` | `app.css`) → `landing.css`.
