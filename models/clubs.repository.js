const pool = require('../db/pool');

const columns = `id, name, category, description, meeting_day AS "meetingDay",
  room, max_members AS "maxMembers", created_at AS "createdAt", updated_at AS "updatedAt"`;
const sortColumns = { name: 'name', maxMembers: 'max_members' };

async function findAll() {
  const { rows } = await pool.query(`SELECT ${columns} FROM clubs ORDER BY name`);
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(`SELECT ${columns} FROM clubs WHERE id = $1`, [id]);
  return rows[0] || null;
}

async function listPage({ q, category, sort, order, page, limit }) {
  const column = sortColumns[sort];
  if (!column || !['asc', 'desc'].includes(order)) throw Object.assign(new Error('Invalid sorting.'), { statusCode: 400 });
  const where = `WHERE ($1 = '' OR concat_ws(' ', name, description, category, room, meeting_day)
    ILIKE '%' || $1 || '%') AND ($2 = '' OR category = $2)`;
  const values = [q, category];
  const count = await pool.query(`SELECT count(*)::int AS total FROM clubs ${where}`, values);
  const { rows } = await pool.query(
    `SELECT ${columns} FROM clubs ${where} ORDER BY ${column} ${order}, id
     LIMIT $3 OFFSET $4`, [...values, limit, (page - 1) * limit]);
  return { data: rows, meta: { page, limit, total: count.rows[0].total } };
}

async function detail(id) {
  const { rows } = await pool.query(`
    SELECT c.id, c.name, c.category, c.description, c.meeting_day AS "meetingDay",
      c.room, c.max_members AS "maxMembers", c.created_at AS "createdAt",
      c.updated_at AS "updatedAt",
      COALESCE(jsonb_agg(jsonb_build_object('id', m.id, 'studentId', s.id,
        'studentName', s.full_name, 'studentNumber', s.student_number,
        'role', m.role, 'joinedAt', m.joined_at) ORDER BY m.joined_at, m.id)
        FILTER (WHERE m.id IS NOT NULL), '[]'::jsonb) AS memberships
    FROM clubs c LEFT JOIN memberships m ON m.club_id = c.id
    LEFT JOIN students s ON s.id = m.student_id
    WHERE c.id = $1 GROUP BY c.id`, [id]);
  return rows[0] || null;
}

async function create(c) {
  const { rows } = await pool.query(`INSERT INTO clubs
    (id, name, category, description, meeting_day, room, max_members, created_at, updated_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING ${columns}`,
  [c.id, c.name, c.category, c.description, c.meetingDay, c.room, c.maxMembers, c.createdAt, c.updatedAt]);
  return rows[0];
}

async function update(id, c) {
  const { rows } = await pool.query(`UPDATE clubs SET name=$2, category=$3, description=$4,
    meeting_day=$5, room=$6, max_members=$7, updated_at=now()
    WHERE id=$1 RETURNING ${columns}`, [id, c.name, c.category, c.description, c.meetingDay, c.room, c.maxMembers]);
  return rows[0] || null;
}

async function remove(id) {
  try {
    const { rows } = await pool.query(`DELETE FROM clubs WHERE id=$1 RETURNING ${columns}`, [id]);
    return rows[0] || null;
  } catch (error) {
    if (error.code === '23503') error.referencedDelete = true;
    throw error;
  }
}

module.exports = { findAll, findById, listPage, detail, create, update, remove };
