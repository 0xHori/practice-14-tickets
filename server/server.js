import express from 'express';
import { pool } from './db.js';
import {
  isPositiveId,
  isTicketStatus,
  normalizeTicketTitle,
  parseRouteId,
} from './validation.js';

const app = express();
app.use(express.json());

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

app.get('/api/tickets', async (req, res) => {
  const { q = '', status = '' } = req.query;

  if (typeof q !== 'string' || [...q].length > 100 || q.includes('\0')) {
    return res.status(400).json({ error: 'invalid_query' });
  }

  if (status !== '' && !isTicketStatus(status)) {
    return res.status(400).json({ error: 'invalid_status' });
  }

  const { rows } = await pool.query(`
    SELECT t.id, t.title, t.status,
           c.id AS "categoryId", c.name AS "categoryName"
    FROM tickets AS t
    JOIN categories AS c ON c.id = t.category_id
    WHERE ($1 = '' OR strpos(lower(t.title), lower($1)) > 0)
      AND ($2 = '' OR t.status = $2)
    ORDER BY t.id
  `, [q.trim(), status]);

  return res.json({ items: rows });
});

app.get('/api/tickets/:id', async (req, res) => {
  const id = parseRouteId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'invalid_request' });
  }

  const { rows } = await pool.query(`
    SELECT t.id, t.title, t.status,
           c.id AS "categoryId", c.name AS "categoryName"
    FROM tickets AS t
    JOIN categories AS c ON c.id = t.category_id
    WHERE t.id = $1
  `, [id]);

  if (rows.length === 0) {
    return res.status(404).json({ error: 'ticket_not_found' });
  }

  return res.json(rows[0]);
});

app.post('/api/tickets', async (req, res) => {
  const title = normalizeTicketTitle(req.body?.title);
  const categoryId = req.body?.categoryId;

  if (title === null || !isPositiveId(categoryId)) {
    return res.status(400).json({ error: 'invalid_request' });
  }

  const { rows } = await pool.query(`
    WITH created AS (
      INSERT INTO tickets (title, category_id)
      SELECT $1, id
      FROM categories
      WHERE id = $2
      RETURNING id, title, status, category_id
    )
    SELECT t.id, t.title, t.status,
           c.id AS "categoryId", c.name AS "categoryName"
    FROM created AS t
    JOIN categories AS c ON c.id = t.category_id
  `, [title, categoryId]);

  if (rows.length === 0) {
    return res.status(400).json({ error: 'invalid_category' });
  }

  return res.status(201).json(rows[0]);
});

app.patch('/api/tickets/:id', async (req, res) => {
  const id = parseRouteId(req.params.id);
  const status = req.body?.status;

  if (id === null || !isTicketStatus(status)) {
    return res.status(400).json({ error: 'invalid_request' });
  }

  const { rows } = await pool.query(`
    WITH updated AS (
      UPDATE tickets
      SET status = $2
      WHERE id = $1
      RETURNING id, title, status, category_id
    )
    SELECT t.id, t.title, t.status,
           c.id AS "categoryId", c.name AS "categoryName"
    FROM updated AS t
    JOIN categories AS c ON c.id = t.category_id
  `, [id, status]);

  if (rows.length === 0) {
    return res.status(404).json({ error: 'ticket_not_found' });
  }

  return res.json(rows[0]);
});

app.delete('/api/tickets/:id', async (req, res) => {
  const id = parseRouteId(req.params.id);

  if (id === null) {
    return res.status(400).json({ error: 'invalid_request' });
  }

  const { rowCount } = await pool.query(
    'DELETE FROM tickets WHERE id = $1',
    [id],
  );

  if (rowCount === 0) {
    return res.status(404).json({ error: 'ticket_not_found' });
  }

  return res.status(204).end();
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
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'invalid_json' });
  }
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
