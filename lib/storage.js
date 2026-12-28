const pool = require('../db/pool');
const { randomUUID } = require('node:crypto');

function record(row) {
  return { id: row.id, input: row.input, result: row.result, createdAt: row.created_at };
}

async function getHistory(limit = 20) {
  const { rows } = await pool.query(`SELECT id, input, result, created_at
    FROM calculator_history ORDER BY created_at DESC, id DESC LIMIT $1`, [limit]);
  return rows.map(record);
}

async function addHistory(input, result) {
  const { rows } = await pool.query(`INSERT INTO calculator_history (id, input, result)
    VALUES ($1, $2::jsonb, $3::jsonb) RETURNING *`,
  [randomUUID(), JSON.stringify(input), JSON.stringify(result)]);
  return record(rows[0]);
}

async function clearHistory() {
  await pool.query('DELETE FROM calculator_history');
}

module.exports = { getHistory, addHistory, clearHistory };
