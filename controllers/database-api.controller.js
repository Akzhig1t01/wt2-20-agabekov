const clubs = require('../models/clubs.repository');
const memberships = require('../models/memberships.repository');
const { holidays } = require('../services/nager-date.client');
const categories = ['Technology', 'Science', 'Arts', 'Sports', 'Volunteering', 'Other'];

function bad(message) {
  return Object.assign(new Error(message), { statusCode: 400 });
}

function integer(value, fallback, max) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || Number(value) < 1 ||
      !Number.isSafeInteger(Number(value)) || Number(value) > max) throw bad('Invalid pagination.');
  return Number(value);
}

async function list(req, res) {
  const { q = '', category = '', sort = 'name', order = 'asc' } = req.query;
  if (typeof q !== 'string' || q.length > 100 || typeof category !== 'string' ||
      (category && !categories.includes(category)) || !['name', 'maxMembers'].includes(sort) ||
      !['asc', 'desc'].includes(order)) throw bad('Invalid list filters.');
  const page = integer(req.query.page, 1, 1000000);
  const limit = integer(req.query.limit, 20, 50);
  return res.json(await clubs.listPage({ q: q.trim(), category, sort, order, page, limit }));
}

async function detail(req, res) {
  const club = await clubs.detail(req.params.id);
  if (!club) throw Object.assign(new Error('Club not found.'), { statusCode: 404 });
  if (req.query.include !== undefined) {
    if (req.query.include !== 'external') throw bad('Invalid include value.');
    const today = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const offset = (days.indexOf(club.meetingDay) - today.getUTCDay() + 7) % 7;
    today.setUTCDate(today.getUTCDate() + offset);
    const date = today.toISOString().slice(0, 10);
    const calendar = await holidays(date.slice(0, 4));
    club.nextMeeting = { date, holiday: calendar.find(day => day.date === date) || null };
  }
  return res.json(club);
}

async function create(req, res) {
  const service = require('../services/clubs.service');
  const club = await service.create(req.body);
  return res.status(201).location(`/api/clubs/${club.id}`).json(club);
}

async function update(req, res) {
  const service = require('../services/clubs.service');
  const club = await service.update(req.params.id, req.body);
  return res.json(club);
}

async function remove(req, res) {
  await require('../services/clubs.service').remove(req.params.id);
  return res.status(204).end();
}

async function listMemberships(req, res) {
  const club = await clubs.detail(req.params.id);
  if (!club) throw Object.assign(new Error('Club not found.'), { statusCode: 404 });
  return res.json(club.memberships);
}

async function addMembership(req, res) {
  const row = await memberships.create(req.params.id, req.body.studentId, req.body.role);
  return res.status(201).json(row);
}

async function report(req, res) {
  return res.json(await memberships.report());
}

async function removeMembership(req, res) {
  await memberships.remove(req.params.id, req.params.membershipId);
  return res.status(204).end();
}

async function students(req, res) {
  return res.json(await memberships.students());
}

async function external(req, res) {
  return res.json(await holidays(req.query.year ?? String(new Date().getUTCFullYear())));
}

module.exports = { list, detail, create, update, remove, listMemberships, addMembership,
  removeMembership, students, report, external };
