'use strict';
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const pool = require('./db/pool');
const { runMigrations } = require('./db/migrate');
const { requestIdMiddleware, sendError } = require('./middleware/request-id');

const app = express();
app.use(requestIdMiddleware);
app.use(cors());
app.use(express.json({ limit: '15mb' }));

const PUBLIC_SERVER_URL = process.env.PUBLIC_SERVER_URL || 'https://pos-software-production-2ea4918b.up.railway.app';
const DEFAULT_SA_EMAIL = (process.env.SUPER_ADMIN_EMAIL || 'shamiepz@gmail.com').trim().toLowerCase();
const DEFAULT_SA_PASSWORD = process.env.SUPER_ADMIN_PASSWORD || '123456789';

let dbReady = false;
let dbError = null;

async function bootstrapDatabase() {
  try {
    await runMigrations();
    const hash = await bcrypt.hash(DEFAULT_SA_PASSWORD, 12);
    await pool.query(
      'INSERT INTO super_admins (email, password_hash) VALUES ($1,$2) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash',
      [DEFAULT_SA_EMAIL, hash]
    );
    dbReady = true;
    dbError = null;
    console.log('Database ready (legacy + multi-tenant RLS) & Super Admin seeded:', DEFAULT_SA_EMAIL);
  } catch (err) {
    dbReady = false;
    dbError = err.message || String(err);
    console.error('Database bootstrap warning:', dbError);
  }
}

app.get('/health', (req, res) => res.json({
  ok: true,
  serverUrl: PUBLIC_SERVER_URL,
  multiTenantV2: true,
  dbReady,
  dbError,
  requestId: req.requestId
}));

app.get('/api/client-config', (req, res) => res.json({
  ok: true,
  serverUrl: PUBLIC_SERVER_URL,
  multiTenantV2: true,
  suspended: false,
  forceUpdate: false
}));

// Legacy v1 single-store JSONB sync routes (100% backward compatible)
app.use('/api/shops', require('./routes/shops'));
app.use('/api/admin', require('./routes/admin'));

// Multi-Tenant / Multi-Branch v2 API routes (PostgreSQL RLS + RBAC + Outbox/Delta Sync)
app.use('/api/v2/auth', require('./routes/v2/auth'));
app.use('/api/v2/super-admin', require('./routes/v2/super-admin'));
app.use('/api/v2', require('./routes/v2/tenant-admin'));
app.use('/api/v2/sync', require('./routes/v2/sync'));

// Serves the Super Admin Panel at /admin and the Unified POS + Super Admin Web App at /
app.use('/admin', express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'app.html')));

app.use((err, req, res, next) => {
  console.error(`[${req.requestId || '-'}]`, err);
  sendError(res, 500, 'Server error.', 'INTERNAL_ERROR');
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  app.listen(port, '0.0.0.0', () => {
    console.log('POS Tracker server listening on 0.0.0.0:' + port);
    bootstrapDatabase();
  });
}

module.exports = { app, bootstrapDatabase };
