/** Generación del PDF individual de un certificado. */
'use strict';

const PDFDocument = require('pdfkit');

function fechaLarga(fecha) {
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(fecha));
}

function generarCertificadoPdf({ certificado, aprendiz }) {
  return new Promise((resolve, reject) => {
    const documento = new PDFDocument({ size: 'LETTER', layout: 'landscape', margin: 48 });
    const partes = [];

    documento.on('data', (parte) => partes.push(parte));
    documento.on('end', () => resolve(Buffer.concat(partes)));
    documento.on('error', reject);

    const ancho = documento.page.width;
    const verde = '#38761d';
    const gris = '#5b6472';

    documento
      .lineWidth(2)
      .strokeColor('#6aa84f')
      .rect(24, 24, ancho - 48, documento.page.height - 48)
      .stroke();
    documento.lineWidth(0.75).rect(32, 32, ancho - 64, documento.page.height - 64).stroke();
    documento.fillColor(gris).fontSize(10).font('Helvetica');
    documento.text('SERVICIO NACIONAL DE APRENDIZAJE - SENA', 0, 70, { align: 'center' });
    documento.text('Centro de Diseño y Metrología - Programa de Bienestar al Aprendiz', {
      align: 'center',
    });
    documento.moveDown(2);
    documento
      .fillColor(verde)
      .font('Helvetica-Bold')
      .fontSize(28)
      .text('CERTIFICADO', { align: 'center' });
    documento
      .fillColor(gris)
      .font('Helvetica')
      .fontSize(13)
      .text('DE CUMPLIMIENTO DE HORAS DE BIENESTAR AL APRENDIZ', { align: 'center' });
    documento.moveDown(1.5);
    documento
      .fillColor('#1a2233')
      .fontSize(11)
      .text('El sistema Horas Digitales CDM hace constar que:', { align: 'center' });
    documento.moveDown(1);
    documento
      .fillColor(verde)
      .font('Helvetica-Bold')
      .fontSize(18)
      .text(`${aprendiz.nombres} ${aprendiz.apellidos}`.toUpperCase(), { align: 'center' });
    documento.moveDown(1);
    documento.fillColor('#1a2233').font('Helvetica').fontSize(11);
    documento.text(
      `Identificado(a) con CC n.° ${aprendiz.documento}, aprendiz del programa de formación`,
      { align: 'center' }
    );
    documento.text(`${aprendiz.programa || 'Sin programa asignado'} (ficha ${aprendiz.ficha || 'N/D'}).`, {
      align: 'center',
    });
    documento.moveDown(1);
    documento.text(
      `Cumplió satisfactoriamente con ${certificado.totalHoras} horas de bienestar al aprendiz.`,
      { align: 'center' }
    );
    documento.text(`Se expide el ${fechaLarga(certificado.fechaEmision)}.`, { align: 'center' });
    documento.moveDown(2);
    documento.text(`Código de certificado: ${certificado.id}`, { align: 'center' });
    documento.end();
  });
}

module.exports = { generarCertificadoPdf };