import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import payfastRouter from './payfast.js';
import stripeRouter from './stripe.js';
import paystackRouter from './paystack.js';
import ordersRouter from './orders.js';
import Database from 'better-sqlite3';
import pg from 'pg';
import { buildInvoicePayload, generateInvoiceHtml } from './invoiceService.js';
import { sendInvoiceEmail } from './mailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const app = express();
const port = process.env.PORT || 4000;
const authRequired = process.env.AUTH_REQUIRED !== 'false';
const jwtSecret = process.env.JWT_SECRET || 'development-secret-change-me';
const jwtTtl = process.env.JWT_TTL || '7d';
const geminiApiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '';
const geminiModel = process.env.GEMINI_MODEL || process.env.VITE_GEMINI_MODEL || 'gemini-2.0-flash';
const huaweiApiToken = process.env.HUAWEI_API_TOKEN || process.env.VITE_HUAWEI_API_TOKEN || '';
const huaweiApiBaseUrl = process.env.HUAWEI_API_BASE_URL || process.env.VITE_HUAWEI_API_BASE_URL || 'https://api-ap-southeast-1.modelarts-maas.com/openai/v1';
const huaweiApiModel = process.env.HUAWEI_API_MODEL || process.env.VITE_HUAWEI_API_MODEL || 'glm-5';
const huaweiFallbackModel = process.env.HUAWEI_API_FALLBACK_MODEL || process.env.VITE_HUAWEI_API_FALLBACK_MODEL || 'deepseek-v4-flash';

const dataDir = path.resolve(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.resolve(dataDir, 'kasibusket.db');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const usePostgres = Boolean(process.env.DATABASE_URL);
let db;
let dbType = 'sqlite';

if (usePostgres) {
  const { Pool } = pg;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = pool;
  dbType = 'postgres';
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
} else {
  db = new Database(dbPath);
  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

// --------------------------------------------------
// Orders table – stores payment information
// --------------------------------------------------
if (usePostgres) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id),
      amount TEXT NOT NULL,
      item_name TEXT NOT NULL,
      item_description TEXT,
      paid BOOLEAN DEFAULT FALSE,
      payment_gateway TEXT,
      gateway_payment_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
} else {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      amount TEXT NOT NULL,
      item_name TEXT NOT NULL,
      item_description TEXT,
      paid INTEGER DEFAULT 0,
      payment_gateway TEXT,
      gateway_payment_id TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

const hashPassword = (password) => bcrypt.hashSync(password, 12);
const comparePassword = (password, hash) => bcrypt.compareSync(password, hash);
const signToken = (user) => jwt.sign({ sub: user.id, username: user.username, role: user.role }, jwtSecret, { expiresIn: jwtTtl });
const verifyToken = (token) => jwt.verify(token, jwtSecret);
const sanitizeUser = (user) => ({ id: user.id, username: user.username, role: user.role, created_at: user.created_at });

const getUserByUsername = (username) => {
  if (usePostgres) {
    return db.query('SELECT id, username, role, password_hash, created_at FROM users WHERE username = $1', [username]).then((result) => result.rows[0] || null);
  }
  return db.prepare('SELECT id, username, role, password_hash, created_at FROM users WHERE username = ?').get(username);
};

const getUserById = (id) => {
  if (usePostgres) {
    return db.query('SELECT id, username, role, created_at FROM users WHERE id = $1', [id]).then((result) => result.rows[0] || null);
  }
  return db.prepare('SELECT id, username, role, created_at FROM users WHERE id = ?').get(id);
};

const registerUser = (username, passwordHash, role = 'user') => {
  if (usePostgres) {
    return db.query('INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role, created_at', [username, passwordHash, role]).then((result) => result.rows[0]);
  }
  const result = db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)').run(username, passwordHash, role);
  return db.prepare('SELECT id, username, role, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
};

const authenticate = (req, res, next) => {
  if (!authRequired) {
    return next();
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) {
    return res.status(401).json({ error: 'Authentication token is required.' });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

const callGemini = async (messages) => {
  if (!geminiApiKey) {
    return null;
  }

  const prompt = Array.isArray(messages)
    ? messages.map((message) => `${message.role}: ${message.content}`).join('\n')
    : String(messages || '');

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Gemini request failed');
  }

  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join('') || '';
  return text;
};

const callHuawei = async (messages, modelOverride) => {
  const token = huaweiApiToken;
  const baseUrl = huaweiApiBaseUrl;

  if (!token) {
    return null;
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'api-key': token,
      'x-api-key': token
    },
    body: JSON.stringify({
      model: modelOverride || huaweiApiModel || huaweiFallbackModel,
      messages,
      temperature: 0.3,
      max_tokens: 400
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Upstream Huawei request failed');
  }

  return data?.choices?.[0]?.message?.content || '';
};

app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: '2mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);
// Register payment routers
app.use('/api/payfast', payfastRouter);
app.use('/api/stripe', stripeRouter);
app.use('/api/paystack', paystackRouter);
app.use('/api/orders', ordersRouter);
// PayFast payment routes
app.use('/api/payfast', payfastRouter);

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'KasiBusket backend', timestamp: new Date().toISOString(), authRequired });
});

app.post('/api/auth/register', async (req, res) => {
  const username = (req.body?.username || '').trim().toLowerCase();
  const password = (req.body?.password || '').trim();

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const existing = usePostgres
    ? (await db.query('SELECT id FROM users WHERE username = $1', [username])).rows[0]
    : db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.status(409).json({ error: 'That username is already taken.' });
  }

  const passwordHash = hashPassword(password);
  const user = await registerUser(username, passwordHash, 'user');
  const token = signToken(user);

  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const username = (req.body?.username || '').trim().toLowerCase();
  const password = (req.body?.password || '').trim();

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = await getUserByUsername(username);
  if (!user || !comparePassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = signToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/ai/chat', authenticate, async (req, res) => {
  try {
    const messages = req.body?.messages || [{ role: 'user', content: 'Hello from KasiBusket' }];
    const model = req.body?.model || huaweiApiModel || 'glm-5';

    let content = '';
    let provider = 'huawei';
    try {
      if (geminiApiKey) {
        content = await callGemini(messages);
        provider = 'gemini';
      } else {
        content = await callHuawei(messages, model);
        provider = 'huawei';
      }
    } catch (error) {
      const fallbackMessage = `The live Huawei endpoint is currently unavailable. The configured credentials were rejected with: ${error.message}`;
      return res.json({
        provider: 'huawei-fallback',
        model: model,
        choices: [{ message: { role: 'assistant', content: fallbackMessage } }],
        fallback: true,
        details: error.message
      });
    }

    if (!content) {
      return res.status(502).json({ error: 'No AI provider responded successfully.' });
    }

    res.json({
      provider,
      model: geminiApiKey ? geminiModel : model,
      choices: [{ message: { role: 'assistant', content } }]
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
});

app.get('/api/config', (_req, res) => {
  res.json({
    geminiConfigured: Boolean(geminiApiKey),
    huaweiConfigured: Boolean(huaweiApiToken),
    authRequired,
    databasePath: dbPath,
    databaseType: dbType
  });
});

app.post('/api/invoice/generate', (req, res) => {
  try {
    const payload = buildInvoicePayload({
      order: req.body?.order || {},
      owner: req.body?.owner || {},
      shop: req.body?.shop || {}
    });

    res.json({
      invoiceNumber: payload.invoiceNumber,
      html: generateInvoiceHtml(payload),
      payload
    });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to generate invoice.' });
  }
});

app.post('/api/invoice/email', async (req, res) => {
  try {
    const { recipientEmail, order, owner, shop } = req.body || {};
    if (!recipientEmail) {
      return res.status(400).json({ error: 'Recipient email is required.' });
    }

    const payload = buildInvoicePayload({ order, owner, shop });
    const html = generateInvoiceHtml(payload);
    const subject = `Invoice ${payload.invoiceNumber}`;
    const result = await sendInvoiceEmail({
      to: recipientEmail,
      subject,
      html,
      from: owner?.email ? `KasiBusket <${owner.email}>` : undefined
    });

    res.json({
      ok: true,
      message: `Invoice ${payload.invoiceNumber} sent to ${recipientEmail}`,
      subject,
      recipientEmail,
      delivery: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to send invoice email.' });
  }
});

app.use(express.static(path.join(__dirname, '..', 'dist')));
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`KasiBusket backend is running on http://localhost:${port}`);
  console.log(`Auth is ${authRequired ? 'enabled' : 'disabled'} and the database is using ${dbType}`);
});

// Export DB and flag for other modules
export { db, usePostgres };
