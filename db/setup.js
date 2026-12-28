const fs = require('node:fs/promises');
const path = require('node:path');
const pool = require('./pool');

async function setup() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const file of ['schema.sql', 'seed.sql']) {
      await client.query(await fs.readFile(path.join(__dirname, file), 'utf8'));
    }
    await client.query('COMMIT');
    console.log('Database schema and seed are ready.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

setup().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => pool.end());
