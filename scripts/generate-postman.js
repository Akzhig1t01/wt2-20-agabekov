const fs = require('node:fs/promises');
const path = require('node:path');

const club = {
  name: '{{testClubName}}', category: 'Science', description: 'A club created by the Postman collection.',
  meetingDay: 'Monday', room: 'T1', maxMembers: 5
};
const requests = [];
function add(name, method, url, status, shape, body, extra = [], before = []) {
  const tests = [
    `pm.test("Status ${status}", () => pm.response.to.have.status(${status}));`,
    `pm.test("Response shape", () => { ${shape} });`, ...extra
  ];
  const request = { method, url: `{{baseUrl}}${url}` };
  if (body) {
    request.header = [{ key: 'Content-Type', value: 'application/json' }];
    request.body = { mode: 'raw', raw: JSON.stringify(body, null, 2), options: { raw: { language: 'json' } } };
  }
  const event = [{ listen: 'test', script: { type: 'text/javascript', exec: tests } }];
  if (before.length) event.push({ listen: 'prerequest', script: { type: 'text/javascript', exec: before } });
  requests.push({ name, request, event });
}
const obj = 'pm.expect(pm.response.json()).to.be.an("object");';
const arr = 'pm.expect(pm.response.json()).to.be.an("array");';
const empty = 'pm.expect(pm.response.text()).to.equal("");';
add('List clubs', 'GET', '/api/clubs?limit=10', 200,
  'pm.expect(pm.response.json().data).to.be.an("array"); pm.expect(pm.response.json().meta).to.have.property("total");');
add('Create club', 'POST', '/api/clubs', 201, 'pm.expect(pm.response.json()).to.have.property("id");', club,
  ['pm.collectionVariables.set("clubId", pm.response.json().id);'],
  ['pm.collectionVariables.set("testClubName", "Postman Club " + Date.now());']);
add('Club details', 'GET', '/api/clubs/{{clubId}}', 200,
  'pm.expect(pm.response.json().memberships).to.be.an("array");');
add('Update club', 'PUT', '/api/clubs/{{clubId}}', 200, obj, { ...club, room: 'T2' });
add('Students', 'GET', '/api/students', 200, arr, null,
  ['pm.collectionVariables.set("studentId", pm.response.json()[0].id);']);
add('Add membership', 'POST', '/api/clubs/{{clubId}}/memberships', 201,
  'pm.expect(pm.response.json()).to.have.property("id");', { studentId: '{{studentId}}', role: 'member' },
  ['pm.collectionVariables.set("membershipId", pm.response.json().id);']);
add('Memberships', 'GET', '/api/clubs/{{clubId}}/memberships', 200, arr);
add('Report', 'GET', '/api/reports/club-memberships', 200, arr);
add('Holiday calendar', 'GET', '/api/external/nager-date?year=2026', 200, arr);
add('Enriched club', 'GET', '/api/clubs/{{clubId}}?include=external', 200,
  'pm.expect(pm.response.json().nextMeeting).to.have.property("date");');
add('400 invalid body', 'POST', '/api/clubs', 400, obj, { name: '' });
add('400 invalid UUID', 'GET', '/api/clubs/not-a-uuid', 400, obj);
add('404 missing club', 'GET', '/api/clubs/00000000-0000-4000-8000-000000000000', 404, obj);
add('409 duplicate club', 'POST', '/api/clubs', 409, obj, club);
add('409 duplicate membership', 'POST', '/api/clubs/{{clubId}}/memberships', 409, obj,
  { studentId: '{{studentId}}', role: 'member' });
add('409 delete referenced club', 'DELETE', '/api/clubs/{{clubId}}', 409, obj);
add('Remove membership', 'DELETE', '/api/clubs/{{clubId}}/memberships/{{membershipId}}', 204, empty);
add('Delete club', 'DELETE', '/api/clubs/{{clubId}}', 204, empty);
add('502 upstream unavailable', 'GET', '/api/external/nager-date?year=2026', 502, obj, null, [],
  ['if (pm.environment.get("upstreamFailureMode") !== "true") pm.execution.skipRequest();']);

const collection = {
  info: { name: 'Variant 20 - Student Clubs A3', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  item: requests
};
const environment = {
  name: 'Student Clubs local', values: [
    { key: 'baseUrl', value: 'http://localhost:3000', enabled: true },
    { key: 'upstreamFailureMode', value: 'false', enabled: true },
    { key: 'badUpstreamUrl', value: 'http://127.0.0.1:1', enabled: true }
  ]
};
async function main() {
  const directory = path.join(__dirname, '..', 'postman');
  await fs.mkdir(directory, { recursive: true });
  for (const [name, data] of [['variant20.postman_collection.json', collection],
    ['local.postman_environment.json', environment]]) {
    await fs.writeFile(path.join(directory, name), JSON.stringify(data, null, 2) + '\n');
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
