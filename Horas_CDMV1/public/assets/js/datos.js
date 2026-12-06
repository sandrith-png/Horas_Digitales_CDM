/* ============================================================
   Horas Digitales CDM — Datos simulados
   Toda la información vive en localStorage para simular un backend.
   ============================================================ */
(function () {
  const CLAVE = 'hdcdm_datos_v1';

  const semillaInicial = {
    aprendizActual: {
      nombres: 'Aprendiz de prueba',
      apellidos: 'Ejemplo',
      tipoDocumento: 'Cédula de Ciudadanía',
      numeroDocumento: '9000000001',
      programa: 'Análisis y desarrollo de software',
      ficha: '3230984',
      correo: 'aprendiz@example.com',
      fechaInicioFicha: '25/07/2025',
      fechaFinFicha: '27/10/2027',
      horasAcumuladas: 18,
      horasMeta: 40,
    },
    profesionalActual: {
      nombres: '',
      apellidos: '',
      rol: '',
      tipoDocumento: '',
      numeroDocumento: '',
      areaCargo: '',
      correo: '',
    },
    actividades: [
      {
        codigo: 'ACT001',
        nombre: 'Torneo de fútbol',
        descripcion: 'Actividad deportiva',
        fecha: '2026-06-10',
        horas: 8,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Psicóloga',
      },
      {
        codigo: 'ACT002',
        nombre: 'Proyecto de Vida',
        descripcion: 'Orientación psicológica',
        fecha: '2026-02-10',
        horas: 4,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Trabajador Social',
      },
      {
        codigo: 'ACT003',
        nombre: 'Salud Mental',
        descripcion: 'Prevención emocional',
        fecha: '2026-03-12',
        horas: 4,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Psicóloga',
      },
      {
        codigo: 'ACT004',
        nombre: 'Inteligencia Emocional',
        descripcion: 'Bienestar emocional',
        fecha: '2026-04-18',
        horas: 4,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Psicóloga',
      },
      {
        codigo: 'ACT005',
        nombre: 'Prevención del Suicidio',
        descripcion: 'Sensibilización',
        fecha: '2026-08-10',
        horas: 4,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Trabajador Social',
      },
      {
        codigo: 'ACT006',
        nombre: 'Jornada de Vacunación',
        descripcion: 'Promoción de salud',
        fecha: '2026-02-20',
        horas: 4,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Psicóloga',
      },
      {
        codigo: 'ACT007',
        nombre: 'Salud Sexual',
        descripcion: 'Prevención y autocuidado',
        fecha: '2026-03-20',
        horas: 4,
        profesional: 'Profesional de prueba',
        rolProfesional: 'Psicóloga',
      },
    ],

    historialAprendiz: [
      { actividad: 'Torneo de fútbol', codigo: 'ACT001', fecha: '2026-06-10', horas: 8 },
      { actividad: 'Salud Mental', codigo: 'ACT003', fecha: '2026-03-12', horas: 4 },
      { actividad: 'Inteligencia Emocional', codigo: 'ACT004', fecha: '2026-04-18', horas: 4 },
      { actividad: 'Salud Sexual', codigo: 'ACT007', fecha: '2026-03-20', horas: 2 },
    ],

    codigosActivos: [
      { codigo: 'A1C1-TI13-S1R4-B83B', creado: '24/05/2026 - 10:30 a.m.', activo: true },
      { codigo: 'B2D4-KL65-MN78-Q90P', creado: '24/05/2026 - 09:15 a.m.', activo: true },
      { codigo: 'C3E5-OP12-QR34-S56T', creado: '23/05/2026 - 04:45 p.m.', activo: true },
    ],

    aprendices: [
      {
        nombre: 'Valentina Martinez',
        tipoDoc: 'CC',
        numDoc: '1.112.223.334',
        programa: 'Análisis y Desarrollo de Software',
        fechaRegistro: '15/08/2025',
        estado: 'ACTIVO',
      },
      {
        nombre: 'Ana María López',
        tipoDoc: 'CC',
        numDoc: '9.000.000.001',
        programa: 'Análisis y Desarrollo de Software',
        fechaRegistro: '27/09/2025',
        estado: 'ACTIVO',
      },
      {
        nombre: 'Juan Camilo Pérez',
        tipoDoc: 'CC',
        numDoc: '1.098.765.432',
        programa: 'Desarrollo de componentes mecánicos',
        fechaRegistro: '05/02/2026',
        estado: 'ACTIVO',
      },
      {
        nombre: 'Maria Fernanda Ruiz',
        tipoDoc: 'CC',
        numDoc: '1.234.567.890',
        programa: 'Desarrollo de componentes mecánicos',
        fechaRegistro: '22/03/2026',
        estado: 'ACTIVO',
      },
    ],

    programas: [
      'Análisis y Desarrollo de Software',
      'Control de seguridad digital',
      'Programación de software',
      'Aseguramiento metrológico industrial',
      'Desarrollo y adaptación de órtesis y prótesis',
      'Desarrollo de componentes mecánicos',
      'Diseño e integración de automatismo mecatrónico',
    ],

    fichas: [
      {
        numero: '3230984',
        programa: 'Análisis y desarrollo de software',
        inicio: '25/08/2025'.replace('08', '07'),
        fin: '27/10/2027',
        estado: 'Activa',
      },
      {
        numero: '3230985',
        programa: 'Control de seguridad digital',
        inicio: '01/08/2025',
        fin: '02/11/2027',
        estado: 'Activa',
      },
      {
        numero: '3230986',
        programa: 'Programación de software',
        inicio: '08/08/2025',
        fin: '09/11/2027',
        estado: 'Activa',
      },
      {
        numero: '3230987',
        programa: 'Aseguramiento metrológico industrial',
        inicio: '15/08/2025',
        fin: '16/11/2027',
        estado: 'Activa',
      },
      {
        numero: '3230988',
        programa: 'DESARROLLO Y ADAPTACIÓN DE ORTESIS Y PROTESIS',
        inicio: '22/08/2025',
        fin: '23/11/2027',
        estado: 'Activa',
      },
      {
        numero: '3230989',
        programa: 'Desarrollo de componentes mecánicos',
        inicio: '29/08/2025',
        fin: '30/11/2027',
        estado: 'Activa',
      },
      {
        numero: '3230990',
        programa: 'DISEÑO E INTEGRACIÓN DE AUTOMATISMOS MECATRONICOS',
        inicio: '05/09/2025',
        fin: '06/12/2027',
        estado: 'Activa',
      },
      {
        numero: '3230991',
        programa: 'Marketing Digital',
        inicio: '12/09/2025',
        fin: '13/12/2027',
        estado: 'Activa',
      },
      {
        numero: '3230992',
        programa: 'Gestión Empresarial',
        inicio: '19/09/2025',
        fin: '20/12/2027',
        estado: 'Activa',
      },
      {
        numero: '3230993',
        programa: 'Producción Audiovisual',
        inicio: '26/09/2025',
        fin: '27/12/2027',
        estado: 'Activa',
      },
    ],

    // Participación por actividad/ficha (registro de actividades del profesional)
    participacionActividad: [
      { actividad: 'Orientación al cliente', aprendices: 25 },
      { actividad: 'Trabajo en equipo', aprendices: 32 },
      { actividad: 'Comunicación efectiva', aprendices: 18 },
      { actividad: 'Seguridad y salud en el trabajo', aprendices: 27 },
      { actividad: 'Ética y valores', aprendices: 21 },
    ],
    participacionFicha: [
      { ficha: '3230984', aprendices: 26 },
      { ficha: '3230985', aprendices: 24 },
      { ficha: '3230986', aprendices: 26 },
      { ficha: '3230987', aprendices: 22 },
      { ficha: '3230988', aprendices: 23 },
    ],

    registrosParticipacion: [
      {
        aprendiz: 'Ana María López',
        numDoc: '9.000.000.001',
        ficha: '3230984',
        horas: 2,
        estado: 'Registrado',
      },
      {
        aprendiz: 'Juan Camilo Pérez',
        numDoc: '1.098.765.432',
        ficha: '3230984',
        horas: 2,
        estado: 'Registrado',
      },
      {
        aprendiz: 'Maria Fernanda Ruiz',
        numDoc: '1.234.567.890',
        ficha: '3230984',
        horas: 0,
        estado: 'No participó',
      },
      {
        aprendiz: 'Carlos Andrés Gómez',
        numDoc: '1.345.678.901',
        ficha: '3230984',
        horas: 2,
        estado: 'Registrado',
      },
      {
        aprendiz: 'Valentina Martinez',
        numDoc: '1.456.789.012',
        ficha: '3230984',
        horas: 0,
        estado: 'Error en código',
      },
    ],

    reportes: {
      certificadosGenerados: 15,
      actividadesRealizadas: 48,
      horasRegistradas: 236,
      profesionalesActivos: 8,
      certificados: [
        {
          aprendiz: 'Ana María López',
          programa: 'Análisis y desarrollo de software',
          fecha: '15/05/2026',
        },
        {
          aprendiz: 'Juan Camilo Pérez',
          programa: 'Programación de software',
          fecha: '18/05/2026',
        },
        {
          aprendiz: 'María Fernanda Ruiz',
          programa: 'Control de seguridad digital',
          fecha: '20/05/2026',
        },
        {
          aprendiz: 'Carlos Andrés Gómez',
          programa: 'Diseño e integración de automatismos mecatrónicos',
          fecha: '22/05/2026',
        },
        {
          aprendiz: 'Valentina Martinez',
          programa: 'Desarrollo de componentes mecánicos',
          fecha: '25/05/2026',
        },
      ],
      estadisticasActividades: [
        { nombre: 'Actividad deportiva', valor: 10, color: '#39A900' },
        { nombre: 'Orientación psicológica', valor: 8, color: '#3A6FF7' },
        { nombre: 'Prevención emocional', valor: 7, color: '#23C8C8' },
        { nombre: 'Bienestar emocional', valor: 6, color: '#6B3AC2' },
        { nombre: 'Promoción de salud', valor: 6, color: '#F2A33C' },
        { nombre: 'Prevención y autocuidado', valor: 5, color: '#E0473E' },
        { nombre: 'Otras actividades', valor: 6, color: '#c8c8c8' },
      ],
      actividadesPorProfesional: [
        { profesional: 'Profesional de prueba', actividades: 12, horas: 56 },
        { profesional: 'Profesional de prueba', actividades: 10, horas: 48 },
        { profesional: 'Profesional de prueba', actividades: 9, horas: 44 },
        { profesional: 'Profesional de prueba', actividades: 6, horas: 30 },
        { profesional: 'Profesional de prueba', actividades: 5, horas: 24 },
        { profesional: 'Profesional de prueba', actividades: 4, horas: 20 },
        { profesional: 'Profesional de prueba', actividades: 2, horas: 8 },
        { profesional: 'Profesional de prueba', actividades: 0, horas: 0 },
      ],
    },
  };

  function obtenerDatos() {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) {
      try {
        return JSON.parse(guardado);
      } catch (e) {
        /* sigue a semilla */
      }
    }
    localStorage.setItem(CLAVE, JSON.stringify(semillaInicial));
    return JSON.parse(JSON.stringify(semillaInicial));
  }

  function guardarDatos(datos) {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  }

  function reiniciarDatos() {
    localStorage.setItem(CLAVE, JSON.stringify(semillaInicial));
  }

  window.HDCDM = window.HDCDM || {};
  window.HDCDM.datos = { obtenerDatos, guardarDatos, reiniciarDatos };
})();
