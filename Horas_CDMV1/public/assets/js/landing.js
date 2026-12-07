/* ============================================================
   CDM Regis — Interacciones de la página de inicio
   ============================================================ */
(function () {
  'use strict';

  /** Menú responsive de la barra de navegación. */
  function inicializarMenu() {
    const boton = document.querySelector('.nav-toggle');
    const menu = document.getElementById('menu-principal');
    if (!boton || !menu) return;

    boton.addEventListener('click', function () {
      const abierto = menu.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', String(abierto));
      boton.setAttribute(
        'aria-label',
        abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
      );
    });

    menu.querySelectorAll('a').forEach(function (enlace) {
      enlace.addEventListener('click', function () {
        menu.classList.remove('abierto');
        boton.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /** Desplazamiento suave para los enlaces internos (#seccion). */
  function inicializarDesplazamiento() {
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
      enlace.addEventListener('click', function (evento) {
        const destino = document.querySelector(enlace.getAttribute('href'));
        if (!destino) return;
        evento.preventDefault();
        destino.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
        destino.setAttribute('tabindex', '-1');
        destino.focus({ preventScroll: true });
      });
    });
  }

  /** Marca el enlace de navegación de la sección visible. */
  function inicializarSeccionActiva() {
    const secciones = document.querySelectorAll('main section[id]');
    const enlaces = document.querySelectorAll('#menu-principal a[href^="#"]');
    if (!secciones.length || !('IntersectionObserver' in window)) return;

    const observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          enlaces.forEach(function (enlace) {
            enlace.classList.toggle(
              'activo',
              enlace.getAttribute('href') === '#' + entrada.target.id
            );
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    secciones.forEach(function (seccion) {
      observador.observe(seccion);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    inicializarMenu();
    inicializarDesplazamiento();
    inicializarSeccionActiva();
  });
})();
