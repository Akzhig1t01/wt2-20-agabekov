
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');

test('home page loads', async () => {
  const response = await request(app).get('/');
  assert.equal(response.status, 200);
  assert.match(response.text, /Attendance calculator/);
  assert.match(response.text, /attendance-form/);
});

test('club list is available as JSON', async () => {
  const response = await request(app).get('/api/clubs');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body.data));
  assert.ok(response.body.data.length >= 8);
  assert.ok(response.body.data.every((club) => Number.isInteger(club.maxMembers)));
});

test('club search returns matching results', async () => {
  const response = await request(app).get('/api/clubs?q=programming');
  assert.equal(response.status, 200);
  assert.ok(response.body.data.some((club) => club.name === 'Programming Club'));
});

test('invalid sort field returns 400', async () => {
  const response = await request(app).get('/api/clubs?sort=unknown');
  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'ValidationError');
});

test('unknown club returns JSON 404', async () => {
  const response = await request(app).get('/api/clubs/00000000-0000-4000-8000-000000000000');
  assert.equal(response.status, 404);
  assert.equal(response.body.error, 'NotFound');
});

test('attendance API returns a calculation', async () => {
  const response = await request(app).get(
    '/api/calculate?totalSessions=20&attendedSessions=16&excusedAbsences=2'
  );

  assert.equal(response.status, 200);
  assert.equal(response.body.result.status, 'eligible');
});

test('invalid club form data is shown with validation errors', async () => {
  const response = await request(app)
    .post('/clubs')
    .type('form')
    .send({
      name: '',
      category: 'Unknown',
      description: 'Short',
      meetingDay: 'Monday',
      room: 'A1',
      maxMembers: '0'
    });

  assert.equal(response.status, 400);
  assert.match(response.text, /Please check these fields/);
});

test('club names must be unique', async () => {
  const response = await request(app)
    .post('/clubs')
    .type('form')
    .send({
      name: 'Programming Club',
      category: 'Technology',
      description: 'A second club with the same name.',
      meetingDay: 'Monday',
      room: 'C1.2',
      maxMembers: '25'
    });

  assert.equal(response.status, 409);
  assert.match(response.text, /already exists/);
});

test('club CRUD works and user text is escaped', async () => {
  let clubId = null;

  try {
    const created = await request(app)
      .post('/clubs')
      .type('form')
      .send({
        name: '<script>alert(1)</script>',
        category: 'Technology',
        description: 'Test club <img src=x onerror=alert(1)>',
        meetingDay: 'Monday',
        room: 'A1',
        maxMembers: '25'
      });

    assert.equal(created.status, 303);

    const match = created.headers.location.match(/^\/clubs\/([^?]+)/);
    assert.ok(match);

    clubId = match[1];

    const details = await request(app).get(`/clubs/${clubId}`);

    assert.equal(details.status, 200);
    assert.ok(details.text.includes('&lt;script&gt;'));
    assert.ok(!details.text.includes('<script>alert(1)</script>'));
    assert.ok(!details.text.includes('<img src=x'));

    const updated = await request(app)
      .post(`/clubs/${clubId}`)
      .type('form')
      .send({
        name: 'Updated Test Club',
        category: 'Science',
        description: 'Updated description for the test club.',
        meetingDay: 'Tuesday',
        room: 'B2.1',
        maxMembers: '30'
      });

    assert.equal(updated.status, 303);

    const updatedDetails = await request(app).get(`/clubs/${clubId}`);

    assert.equal(updatedDetails.status, 200);
    assert.match(updatedDetails.text, /Updated Test Club/);
    assert.match(updatedDetails.text, /30/);

    const deleted = await request(app).post(`/clubs/${clubId}/delete`);

    assert.equal(deleted.status, 303);
    clubId = null;

  } finally {
    if (clubId) {
      const existing = await request(app).get(`/api/clubs/${clubId}`);

      if (existing.status === 200) {
        await request(app).post(`/clubs/${clubId}/delete`);
      }
    }
  }
});
