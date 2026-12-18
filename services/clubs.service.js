const repository = require('../models/clubs.repository');
const { randomUUID } = require('node:crypto');

const categories = ['Technology', 'Science', 'Arts', 'Sports', 'Volunteering', 'Other'];
const sortFields = ['name', 'maxMembers'];

function makeError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function cleanData(data) {
  return {
    name: String(data.name || '').trim(),
    category: String(data.category || '').trim(),
    description: String(data.description || '').trim(),
    meetingDay: String(data.meetingDay || '').trim(),
    room: String(data.room || '').trim(),
    maxMembers: Number(data.maxMembers)
  };
}

async function list(options = {}) {
  const q = String(options.q || '').trim().toLowerCase();
  const category = String(options.category || '');
  const sort = String(options.sort === undefined ? 'name' : options.sort);
  const order = String(options.order === undefined ? 'asc' : options.order);

  if (q.length > 100) throw makeError('Search text is too long.', 400);
  if (category && !categories.includes(category)) throw makeError('Invalid category filter.', 400);
  if (!sortFields.includes(sort)) throw makeError('Invalid sort field.', 400);
  if (!['asc', 'desc'].includes(order)) throw makeError('Invalid sort order.', 400);

  const clubs = await repository.findAll();
  const filtered = clubs.filter((club) => {
    const text = [club.name, club.category, club.description, club.meetingDay, club.room].join(' ').toLowerCase();
    return (!q || text.includes(q)) && (!category || club.category === category);
  });

  filtered.sort((a, b) => {
    const first = a[sort];
    const second = b[sort];
    const comparison = typeof first === 'number'
      ? first - second
      : String(first).localeCompare(String(second));
    return order === 'asc' ? comparison : -comparison;
  });

  return filtered;
}

async function findById(id) {
  return repository.findById(id);
}

async function ensureUniqueName(name, exceptId) {
  const clubs = await repository.findAll();
  const exists = clubs.some((club) => club.id !== exceptId && club.name.toLowerCase() === name.toLowerCase());
  if (exists) throw makeError('A club with this name already exists.', 409);
}

async function create(input) {
  const data = cleanData(input);
  await ensureUniqueName(data.name);
  const now = new Date().toISOString();
  const club = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
  await repository.create(club);
  return club;
}

async function update(id, input) {
  const current = await repository.findById(id);
  if (!current) throw makeError('Club not found.', 404);
  const data = cleanData(input);
  await ensureUniqueName(data.name, id);
  const updated = { ...current, ...data, updatedAt: new Date().toISOString() };
  await repository.update(id, updated);
  return updated;
}

async function remove(id) {
  const removed = await repository.remove(id);
  if (!removed) throw makeError('Club not found.', 404);
  return removed;
}

module.exports = { list, findById, create, update, remove };
