import pg from 'pg';

if (!process.env.DATABASE_URL) {
  throw new Error('В файле .env не задана переменная DATABASE_URL');
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 3000,
});

pool.on('error', (error) => {
  console.error('Ошибка фонового соединения PostgreSQL:', error.code);
});
