/* ============================================================
   Horas Digitales CDM — Utilidades generales de interfaz
   ============================================================ */
(function () {
  function mostrarToast(mensaje, tipo) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = mensaje;
    toast.className = 'toast mostrar' + (tipo ? ' ' + tipo : '');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('mostrar');
    }, 3200);
  }

  function marcarError(campoEl, mensaje) {
    campoEl.classList.add('invalido');
    const errorEl = campoEl.querySelector('.error-msg');
    if (errorEl)
      errorEl.textContent = mensaje || errorEl.textContent || 'Este campo es obligatorio.';
  }

  function limpiarError(campoEl) {
    campoEl.classList.remove('invalido');
  }

  // Valida todos los .campo dentro de un formulario que tengan [required] en su input
  function validarFormulario(form) {
    let valido = true;
    form.querySelectorAll('.campo').forEach((campoEl) => {
      const input = campoEl.querySelector('input[required], select[required], textarea[required]');
      if (!input) return;
      limpiarError(campoEl);
      if (!input.value || !input.value.trim()) {
        marcarError(campoEl, 'Este campo es obligatorio.');
        valido = false;
        return;
      }
      if (input.type === 'email') {
        const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!patron.test(input.value)) {
          marcarError(campoEl, 'Ingresa un correo electrónico válido.');
          valido = false;
        }
      }
    });

    // Validación especial de confirmación de contraseña
    const clave = form.querySelector('input[data-rol="clave"]');
    const confirmar = form.querySelector('input[data-rol="confirmar-clave"]');
    if (clave && confirmar && clave.value && confirmar.value && clave.value !== confirmar.value) {
      const campoConfirmar = confirmar.closest('.campo');
      marcarError(campoConfirmar, 'Las contraseñas no coinciden.');
      valido = false;
    }

    return valido;
  }

  function alternarVisibilidadClave(boton) {
    const grupo = boton.closest('.input-grupo');
    const input = grupo.querySelector('input');
    if (!input) return;
    const mostrando = input.type === 'text';
    input.type = mostrando ? 'password' : 'text';
    boton.setAttribute('aria-label', mostrando ? 'Mostrar contraseña' : 'Ocultar contraseña');
  }

  function inicializarOjosClave() {
    document.querySelectorAll('.ver-clave').forEach((boton) => {
      boton.addEventListener('click', () => alternarVisibilidadClave(boton));
    });
  }

  function inicializarMenuPerfil() {
    document.querySelectorAll('.menu-perfil').forEach((menu) => {
      const boton = menu.querySelector('button');
      const dropdown = menu.querySelector('.dropdown');
      if (!boton || !dropdown) return;
      boton.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('abierto');
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('.dropdown.abierto').forEach((d) => d.classList.remove('abierto'));
    });
  }

  function inicializarMenuMovil() {
    const boton = document.querySelector('.menu-movil');
    const sidebar = document.querySelector('.sidebar');
    if (!boton || !sidebar) return;
    boton.addEventListener('click', () => sidebar.classList.toggle('abierta'));
  }

  function inicializarCierreSesion() {
    document
      .querySelectorAll('a[href$="index.html"], a[href$="../../index.html"]')
      .forEach((enlace) => {
        if (!enlace.textContent.toLowerCase().includes('cerrar')) return;
        enlace.addEventListener('click', () => {
          if (window.CDM && CDM.api && CDM.api.sesion) CDM.api.sesion.cerrar();
        });
      });
  }

  function inicializarModales() {
    document.querySelectorAll('[data-abrir-modal]').forEach((boton) => {
      boton.addEventListener('click', () => {
        const modal = document.getElementById(boton.dataset.abrirModal);
        if (modal) modal.classList.add('abierto');
      });
    });
    document.querySelectorAll('.modal-fondo').forEach((fondo) => {
      fondo.addEventListener('click', (e) => {
        if (e.target === fondo) fondo.classList.remove('abierto');
      });
      fondo.querySelectorAll('.cerrar-modal, [data-cerrar-modal]').forEach((boton) => {
        boton.addEventListener('click', () => fondo.classList.remove('abierto'));
      });
    });
  }

  function copiarTexto(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(texto)
        .then(() => mostrarToast('Código copiado al portapapeles', 'exito'));
    } else {
      mostrarToast('Código: ' + texto);
    }
  }

  function inicializarCopiarCodigo() {
    document.querySelectorAll('[data-copiar]').forEach((boton) => {
      boton.addEventListener('click', () => copiarTexto(boton.dataset.copiar));
    });
  }

  /**
   * Protege las vistas internas (aprendiz/profesional): si no hay sesión
   * activa, redirige de inmediato al inicio de sesión.
   */
  function protegerSesion() {
    const esVistaProtegida = document.querySelector('.app');
    if (!esVistaProtegida) return true;
    const activa = window.CDM && CDM.api && CDM.api.sesion && CDM.api.sesion.estaActiva();
    if (!activa) {
      window.location.href = '../auth/iniciar-sesion.html';
      return false;
    }
    return true;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!protegerSesion()) return;
    inicializarOjosClave();
    inicializarMenuPerfil();
    inicializarMenuMovil();
    inicializarCierreSesion();
    inicializarModales();
    inicializarCopiarCodigo();
  });

  window.HDCDM = window.HDCDM || {};
  window.HDCDM.ui = {
    mostrarToast,
    validarFormulario,
    marcarError,
    limpiarError,
    copiarTexto,
    protegerSesion,
  };
})();
