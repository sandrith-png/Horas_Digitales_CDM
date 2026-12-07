/** Exportadores reutilizables para tablas de reportes. */
'use strict';

const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

function normalizarFilas(filas) {
  return filas.length ? filas : [{}];
}

function obtenerColumnas(filas) {
  const columnas = [];
  for (const fila of filas) {
    for (const clave of Object.keys(fila)) {
      if (!columnas.includes(clave)) columnas.push(clave);
    }
  }
  return columnas;
}

async function generarExcel({ titulo, filas }) {
  const filasNormalizadas = normalizarFilas(filas);
  const columnas = obtenerColumnas(filasNormalizadas);
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet(titulo.slice(0, 31));
  hoja.addRow([titulo]);
  hoja.mergeCells(1, 1, 1, Math.max(columnas.length, 1));
  hoja.getRow(1).font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  hoja.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF38761D' } };
  hoja.addRow(columnas);
  hoja.getRow(2).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  hoja.getRow(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6AA84F' } };
  for (const fila of filasNormalizadas) hoja.addRow(columnas.map((clave) => fila[clave] ?? ''));
  hoja.columns.forEach((columna) => {
    columna.width = Math.min(
      Math.max(columna.header ? String(columna.header).length + 2 : 12, 12),
      42
    );
  });
  hoja.views = [{ state: 'frozen', ySplit: 2 }];
  return Buffer.from(await libro.xlsx.writeBuffer());
}

function generarPdf({ titulo, filas }) {
  return new Promise((resolve, reject) => {
    const documento = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 40 });
    const partes = [];
    const filasNormalizadas = normalizarFilas(filas);
    const columnas = obtenerColumnas(filasNormalizadas);
    documento.on('data', (parte) => partes.push(parte));
    documento.on('end', () => resolve(Buffer.concat(partes)));
    documento.on('error', reject);
    documento.font('Helvetica-Bold').fontSize(18).fillColor('#38761d').text(titulo);
    documento.moveDown(0.8);
    documento.font('Helvetica-Bold').fontSize(9).fillColor('#ffffff');
    documento.rect(documento.x, documento.y, documento.page.width - 80, 20).fill('#38761d');
    documento.fillColor('#ffffff').text(columnas.join(' | '), documento.x + 6, documento.y + 6, {
      width: documento.page.width - 92,
      lineBreak: false,
    });
    documento.moveDown(1.2);
    documento.font('Helvetica').fontSize(9).fillColor('#1a2233');
    for (const fila of filasNormalizadas) {
      const contenido = columnas.map((clave) => `${clave}: ${fila[clave] ?? ''}`).join(' | ');
      documento.text(contenido, { width: documento.page.width - 80 });
      documento.moveDown(0.35);
    }
    documento.end();
  });
}

module.exports = { generarExcel, generarPdf };