/* ============================================================
   CDM Regis — Validación de formularios en el cliente
   Nota: la validación del navegador mejora la experiencia, pero
   NUNCA reemplaza la validación del servidor (express-validator).
   ============================================================ */
(function () {
  'use strict';

  const reglas = {
    correo: {
      patron: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
      mensaje: 'Ingresa un correo electrónico válido.',
    },
    documento: {
      patron: /^\d{5,20}$/,
      mensaje: 'El documento debe contener entre 5 y 20 dígitos.',
    },
    ficha: {
      patron: /^\d{6,10}$/,
      mensaje: 'El número de ficha debe contener entre 6 y 10 dígitos.',
    },
    codigoActividad: {
      patron: /^[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/i,
      mensaje: 'Ingresa el código de validación completo.',
    },
    contrasena: {
      patron: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
      mensaje: 'Usa al menos 8 caracteres, con al menos una letra y un número.',
    },
  };

  function contenedor(input) {
    return input.closest('.campo') || input.parentElement;
  }

  function marcar(input, mensaje) {
    const campo = contenedor(input);
    campo.classList.add('invalido');
    const error = campo.querySelector('.error-msg');
    if (error) error.textContent = mensaje;
    input.setAttribute('aria-invalid', 'true');
  }

  function limpiar(input) {
    const campo = contenedor(input);
    campo.classList.remove('invalido');
    input.removeAttribute('aria-invalid');
  }

  /**
   * Valida un input según `required`, su `type` y el atributo `data-regla`.
   * @returns {boolean} true si el valor es válido.
   */
  function validarCampo(input) {
    const valor = (input.value || '').trim();

    if (input.hasAttribute('required') && !valor) {
      marcar(input, 'Este campo es obligatorio.');
      return false;
    }
    if (!valor) {
      limpiar(input);
      return true;
    }

    const nombreRegla = input.dataset.regla || (input.type === 'email' ? 'correo' : null);
    const regla = nombreRegla ? reglas[nombreRegla] : null;

    if (regla && !regla.patron.test(valor)) {
      marcar(input, regla.mensaje);
      return false;
    }

    limpiar(input);
    return true;
  }

  /** Valida el formulario completo y devuelve si es válido. */
  function validarFormulario(form) {
    const campos = form.querySelectorAll('input, select, textarea');
    let valido = true;
    let primerError = null;

    campos.forEach(function (input) {
      if (input.type === 'hidden' || input.disabled) return;
      if (!validarCampo(input)) {
        valido = false;
        if (!primerError) primerError = input;
      }
    });

    const clave = form.querySelector('[data-rol="clave"]');
    const confirmar = form.querySelector('[data-rol="confirmar-clave"]');
    if (clave && confirmar && clave.value !== confirmar.value) {
      marcar(confirmar, 'Las contraseñas no coinciden.');
      valido = false;
      if (!primerError) primerError = confirmar;
    }

    if (primerError) primerError.focus();
    return valido;
  }

  /** Activa validación en vivo (al salir del campo) en todos los formularios. */
  function inicializar() {
    document.querySelectorAll('form').forEach(function (form) {
      form.setAttribute('novalidate', 'novalidate');
      form.querySelectorAll('input, select, textarea').forEach(function (input) {
        input.addEventListener('blur', function () {
          validarCampo(input);
        });
        input.addEventListener('input', function () {
          if (contenedor(input).classList.contains('invalido')) validarCampo(input);
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', inicializar);

  window.CDM = window.CDM || {};
  window.CDM.validacion = { reglas, validarCampo, validarFormulario, marcar, limpiar };
})();
