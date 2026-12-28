const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { randomUUID } = require('node:crypto');
const app = require('../app');
const pool = require('../db/pool');

test('database API supports pagination, validation, detail and reports', async () => {
  const list = await request(app).get('/api/clubs?category=Technology&sort=maxMembers&order=desc&page=1&limit=1');
  assert.equal(list.status, 200);
  assert.equal(list.body.data.length, 1);
  assert.ok(list.body.meta.total >= 2);
  const detail = await request(app).get(`/api/clubs/${list.body.data[0].id}`);
  assert.equal(detail.status, 200);
  assert.ok(Array.isArray(detail.body.memberships));
  assert.equal((await request(app).get('/api/clubs/not-a-uuid')).status, 400);
  assert.equal((await request(app).get('/api/clubs?limit=51')).status, 400);
  assert.equal((await request(app).get('/api/reports/club-memberships')).status, 200);
  assert.equal((await request(app).get('/api/external/nager-date?year=bad')).status, 400);
});

test('CRUD and membership transaction enforce uniqueness and references', async () => {
  const club = { name: `Test Club ${randomUUID()}`.slice(0, 60), category: 'Science',
    description: 'A temporary club for integration tests.', meetingDay: 'Monday', room: 'T1', maxMembers: 2 };
  let id;
  try {
    const created = await request(app).post('/api/clubs').send(club);
    assert.equal(created.status, 201);
    id = created.body.id;
    assert.equal(created.headers.location, `/api/clubs/${id}`);
    assert.equal((await request(app).post('/api/clubs').send(club)).status, 409);
    const student = (await pool.query('SELECT id FROM students ORDER BY student_number LIMIT 1')).rows[0];
    const membership = { studentId: student.id, role: 'member' };
    assert.equal((await request(app).post(`/api/clubs/${id}/memberships`).send(membership)).status, 201);
    assert.equal((await request(app).post(`/api/clubs/${id}/memberships`).send(membership)).status, 409);
    assert.equal((await request(app).delete(`/api/clubs/${id}`)).status, 409);
    assert.equal((await request(app).put(`/api/clubs/${id}`).send({ ...club, room: 'T2' })).status, 200);
    const members = await request(app).get(`/api/clubs/${id}/memberships`);
    assert.equal(members.body.length, 1);
  } finally {
    if (id) {
      await pool.query('DELETE FROM memberships WHERE club_id=$1', [id]);
      await pool.query('DELETE FROM clubs WHERE id=$1', [id]);
    }
  }
});

test.after(async () => pool.end());
