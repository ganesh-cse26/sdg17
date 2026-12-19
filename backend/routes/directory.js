const express = require('express');
const { readDb, writeDb } = require('../../database/db');

const router = express.Router();

router.get('/', (req, res) => {
  const db = readDb();
  const { role } = req.query;
  let list = db.directory || [];
  if (role) {
    list = list.filter(x => x.role.toLowerCase() === String(role).toLowerCase());
  }
  res.json({ directory: list });
});

router.post('/', (req, res) => {
  const body = req.body || {};
  if (!body.role || !body.name || !body.skill || !body.city || !body.whatsapp) {
    return res.status(400).json({ error: 'Missing required directory profile fields.' });
  }
  const db = readDb();
  const entry = {
    id: 'd_' + Date.now(),
    role: String(body.role).trim(),
    name: String(body.name).trim(),
    sdg: Math.min(16, Math.max(1, Number(body.sdg || 1))),
    skill: String(body.skill).trim(),
    city: String(body.city).trim(),
    whatsapp: String(body.whatsapp).trim(),
    phone: String(body.phone || body.whatsapp).trim(),
    web: String(body.web || '').trim()
  };
  db.directory.unshift(entry);
  writeDb(db);
  res.status(201).json({ entry });
});

module.exports = router;
