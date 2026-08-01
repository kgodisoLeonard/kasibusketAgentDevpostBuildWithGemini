import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getSmtpConfig() {
  const host = process.env.SMTP_HOST || process.env.MAIL_HOST || '';
  const port = Number(process.env.SMTP_PORT || process.env.MAIL_PORT || 587);
  const user = process.env.SMTP_USER || process.env.MAIL_USER || '';
  const pass = process.env.SMTP_PASS || process.env.MAIL_PASS || '';
  const secure = (process.env.SMTP_SECURE || process.env.MAIL_SECURE || '').toLowerCase() === 'true' || port === 465;
  return { host, port, user, pass, secure };
}

function isPlaceholder(value) {
  return !value || /your-|example|change-me|placeholder/i.test(value);
}

function getFallbackDir() {
  return process.env.MAIL_FALLBACK_DIR || path.resolve(__dirname, 'data', 'invoices');
}

function writeFallbackMessage({ to, subject, html, from }) {
  const fallbackDir = getFallbackDir();
  if (!fs.existsSync(fallbackDir)) {
    fs.mkdirSync(fallbackDir, { recursive: true });
  }

  const fileName = `invoice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.eml`;
  const filePath = path.join(fallbackDir, fileName);
  const message = [
    `From: ${from || 'KasiBusket'}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    '',
    html
  ].join('\n');

  fs.writeFileSync(filePath, message, 'utf8');
  return filePath;
}

export function createTransporter() {
  const { host, port, user, pass, secure } = getSmtpConfig();

  if (!host || !user || !pass || isPlaceholder(host) || isPlaceholder(user) || isPlaceholder(pass)) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });
}

export async function sendInvoiceEmail({ to, subject, html, from }) {
  const transporter = createTransporter();
  const mailFrom = from || process.env.SMTP_FROM || process.env.MAIL_FROM || process.env.SMTP_USER || process.env.MAIL_USER || 'KasiBusket';

  if (!transporter) {
    const filePath = writeFallbackMessage({ to, subject, html, from: mailFrom });
    return {
      ok: true,
      mode: 'file',
      filePath,
      message: 'SMTP is not configured; invoice email was saved locally for review.'
    };
  }

  try {
    const info = await transporter.sendMail({
      from: mailFrom,
      to,
      subject,
      html
    });

    return {
      ok: true,
      mode: 'smtp',
      messageId: info.messageId,
      accepted: info.accepted || []
    };
  } catch (error) {
    const filePath = writeFallbackMessage({ to, subject, html, from: mailFrom });
    return {
      ok: true,
      mode: 'file',
      filePath,
      message: `SMTP delivery failed, so the invoice was saved locally: ${error.message}`
    };
  }
}
