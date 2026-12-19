const fs = require('fs');
const path = require('path');

const SEED_FILE = path.join(__dirname, 'seed.json');
const DATA_FILE = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(__dirname, 'data.json');

function ensureInitialized() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = fs.readFileSync(SEED_FILE, 'utf8');
    fs.writeFileSync(DATA_FILE, seed, 'utf8');
  }
}

function readDb() {
  ensureInitialized();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  return data;
}

function resetDb() {
  const seed = fs.readFileSync(SEED_FILE, 'utf8');
  fs.writeFileSync(DATA_FILE, seed, 'utf8');
  return JSON.parse(seed);
}

module.exports = { readDb, writeDb, resetDb, DATA_FILE };
