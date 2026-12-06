'use strict';

const nodemailer = require('nodemailer');
const env = require('../config/env');

const transportador =
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      })
    : null;

async function enviarCodigoRecuperacion(correo, codigo) {
  if (!transportador) throw new Error('SMTP_NO_CONFIGURADO');

  await transportador.sendMail({
    from: env.SMTP_FROM,
    to: correo,
    subject: 'Código para recuperar tu contraseña | CDM Regis',
    text: `Tu código de recuperación es ${codigo}. Expira en ${env.PASSWORD_RESET_MINUTES} minutos.`,
    html: `<p>Tu código de recuperación es:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${codigo}</p><p>Expira en ${env.PASSWORD_RESET_MINUTES} minutos.</p>`,
  });
}

async function enviarCodigoActivacion(correo, codigo) {
  if (!transportador) throw new Error('SMTP_NO_CONFIGURADO');

  await transportador.sendMail({
    from: env.SMTP_FROM,
    to: correo,
    subject: 'Activa tu cuenta | CDM Regis',
    text: `Tu código de activación es ${codigo}. Expira en ${env.PASSWORD_RESET_MINUTES} minutos.`,
    html: `<p>Tu código de activación es:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${codigo}</p><p>Ingresa el código en <a href="${env.APP_URL}/views/auth/activar-cuenta.html">Activar cuenta</a>.</p><p>Expira en ${env.PASSWORD_RESET_MINUTES} minutos.</p>`,
  });
}

module.exports = { enviarCodigoRecuperacion, enviarCodigoActivacion };
