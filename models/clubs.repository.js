const fs = require('node:fs/promises');
const path = require('node:path');

const filePath = path.join(__dirname, '..', 'data', 'clubs.json');

async function readFile() {
  const content = await fs.readFile(filePath, 'utf8');
  const clubs = JSON.parse(content);
  if (!Array.isArray(clubs)) throw new Error('Club data must be a JSON array.');
  return clubs;
}

async function writeFile(clubs) {
  const tempPath = `${filePath}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(clubs, null, 2), 'utf8');
  await fs.rename(tempPath, filePath);
}

async function findAll() {
  return readFile();
}

async function findById(id) {
  const clubs = await readFile();
  return clubs.find((club) => club.id === id) || null;
}

async function create(club) {
  const clubs = await readFile();
  clubs.push(club);
  await writeFile(clubs);
  return club;
}

async function update(id, updatedClub) {
  const clubs = await readFile();
  const index = clubs.findIndex((club) => club.id === id);
  if (index === -1) return null;
  clubs[index] = updatedClub;
  await writeFile(clubs);
  return updatedClub;
}

async function remove(id) {
  const clubs = await readFile();
  const index = clubs.findIndex((club) => club.id === id);
  if (index === -1) return null;
  const [removed] = clubs.splice(index, 1);
  await writeFile(clubs);
  return removed;
}

module.exports = { findAll, findById, create, update, remove };
