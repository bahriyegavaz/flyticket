const { Pool } = require('pg');
require('dotenv').config();

const dbName = process.env.DB_NAME || 'flyticket';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
  database: dbName,
  user: process.env.DB_USER || 'flyuser',
  password: process.env.DB_PASSWORD || 'flypass123',
});

module.exports = pool;