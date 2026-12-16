// 3-ISHTIROKCHI: BACKEND - bazani avtomatik yaratish va boshlang'ich ma'lumotlarni kiritish
// Ishga tushirish:  npm run setup
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const dbName = process.env.DB_NAME || 'kutubxona';
const base = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
};

async function main() {
  // 1. Baza yo'q bo'lsa, yaratamiz
  const admin = new Client({ ...base, database: 'postgres' });
  await admin.connect();
  const found = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (found.rows.length === 0) {
    await admin.query('CREATE DATABASE "' + dbName + '"');
    console.log('Baza yaratildi: ' + dbName);
  } else {
    console.log('Baza mavjud: ' + dbName);
  }
  await admin.end();

  // 2. Jadvallar va boshlang'ich ma'lumotlar
  const db = new Client({ ...base, database: dbName });
  await db.connect();
  for (const file of ['schema.sql', 'seed.sql']) {
    const sql = fs.readFileSync(path.join(__dirname, '../database', file), 'utf8').replace(/^\uFEFF/, '');
    await db.query(sql);
    console.log('Bajarildi: ' + file);
  }

  const c = await db.query(
    `SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM books) AS books,
            (SELECT COUNT(*) FROM online_books) AS online, (SELECT COUNT(*) FROM reviews) AS reviews`
  );
  console.log('Tayyor! Bazada:', c.rows[0]);
  await db.end();
}

main().catch((err) => {
  console.error('\nXATO:', err);
  if (/password/i.test(err.message)) console.error("Maslahat: backend/.env ichidagi DB_PASSWORD ni tekshiring.");
  if (/ECONNREFUSED/.test(err.message)) console.error("Maslahat: PostgreSQL ishlayaptimi? (Services -> postgresql)");
  process.exit(1);
});
