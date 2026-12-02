import express from 'express';
import { pool } from './db.js';

const app = express();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/categories', async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT id, name
    FROM categories
    ORDER BY id
  `);

  res.json(rows);
});

app.get('/api/tickets', async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT t.id, t.title, t.status,
           c.id AS "categoryId", c.name AS "categoryName"
    FROM tickets AS t
    JOIN categories AS c ON c.id = t.category_id
    ORDER BY t.id
  `);

  res.json({ items: rows });
});

const databaseUnavailableCodes = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  '57P01',
  '57P02',
  '57P03',
]);

app.use((error, _req, res, _next) => {
  console.error('Ошибка API:', error.code ?? error.name);

  if (
    databaseUnavailableCodes.has(error.code) ||
    error.code?.startsWith('08') ||
    error.message === 'timeout exceeded when trying to connect'
  ) {
    return res.status(503).json({ error: 'database_unavailable' });
  }

  return res.status(500).json({ error: 'internal_error' });
});

app.listen(3000, '127.0.0.1', () => {
  console.log('Express запущен на http://127.0.0.1:3000');
});
