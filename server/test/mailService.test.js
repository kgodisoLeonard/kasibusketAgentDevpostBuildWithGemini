import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sendInvoiceEmail } from '../mailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fallbackDir = path.resolve(__dirname, '..', 'data', 'invoices');

function clearFallbackFiles() {
  if (!fs.existsSync(fallbackDir)) return;
  for (const entry of fs.readdirSync(fallbackDir)) {
    fs.unlinkSync(path.join(fallbackDir, entry));
  }
}

test('writes invoice email to a local file when SMTP is unavailable', async () => {
  clearFallbackFiles();

  process.env.SMTP_HOST = '';
  process.env.SMTP_PORT = '';
  process.env.SMTP_USER = '';
  process.env.SMTP_PASS = '';
  process.env.SMTP_SECURE = '';
  process.env.SMTP_FROM = '';

  const result = await sendInvoiceEmail({
    to: 'owner@example.com',
    subject: 'Invoice test',
    html: '<p>Invoice body</p>'
  });

  assert.equal(result.ok, true);
  assert.equal(result.mode, 'file');
  assert.match(result.filePath || '', /invoices[\\\/].*\.eml$/);
  assert.ok(fs.existsSync(result.filePath));
});
