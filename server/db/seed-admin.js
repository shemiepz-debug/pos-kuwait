'use strict';
// Usage: node db/seed-admin.js (defaults to shamiepz@gmail.com / 123456789 unless env vars override)
const bcrypt = require('bcryptjs');
const pool = require('./pool');
(async () => {
  const email = (process.env.SUPER_ADMIN_EMAIL || 'shamiepz@gmail.com').trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || '123456789';
  if (!email || password.length < 8) {
    console.error('SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (8+ chars) are required.');
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    'INSERT INTO super_admins (email, password_hash) VALUES ($1,$2) ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash',
    [email, hash]
  );
  console.log('Super admin ready:', email);
  await pool.end();
})().catch((e) => { console.error('Seeding failed:', e.message); process.exit(1); });
