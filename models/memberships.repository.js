const pool = require('../db/pool');

function failure(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

async function create(clubId, studentId, role) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const club = await client.query('SELECT max_members FROM clubs WHERE id=$1 FOR UPDATE', [clubId]);
    if (!club.rowCount) throw failure(404, 'Club not found.');
    const count = await client.query('SELECT count(*)::int AS total FROM memberships WHERE club_id=$1', [clubId]);
    if (count.rows[0].total >= club.rows[0].max_members) throw failure(409, 'Club is full.');
    const result = await client.query(`INSERT INTO memberships (club_id, student_id, role)
      VALUES ($1,$2,$3) RETURNING id, club_id AS "clubId", student_id AS "studentId", role, joined_at AS "joinedAt"`,
    [clubId, studentId, role]);
    await client.query('UPDATE clubs SET updated_at=now() WHERE id=$1', [clubId]);
    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function report() {
  const { rows } = await pool.query(`SELECT c.id, c.name, c.max_members AS "maxMembers",
    count(m.id)::int AS "memberCount",
    count(m.id) FILTER (WHERE m.role='lead')::int AS "leadCount"
    FROM clubs c LEFT JOIN memberships m ON m.club_id=c.id
    GROUP BY c.id ORDER BY "memberCount" DESC, c.name`);
  return rows;
}

async function remove(clubId, membershipId) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const club = await client.query('SELECT id FROM clubs WHERE id=$1 FOR UPDATE', [clubId]);
    if (!club.rowCount) throw failure(404, 'Club not found.');
    const removed = await client.query('DELETE FROM memberships WHERE club_id=$1 AND id=$2 RETURNING id',
      [clubId, membershipId]);
    if (!removed.rowCount) throw failure(404, 'Membership not found.');
    await client.query('UPDATE clubs SET updated_at=now() WHERE id=$1', [clubId]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function students() {
  const { rows } = await pool.query(`SELECT id, full_name AS "fullName", student_number AS "studentNumber"
    FROM students ORDER BY student_number`);
  return rows;
}

module.exports = { create, remove, report, students };
