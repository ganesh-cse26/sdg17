const express = require('express');
const { readDb, writeDb, resetDb } = require('../../database/db');

const router = express.Router();

router.get('/state', (req, res) => {
  const db = readDb();
  res.json({
    problems: db.problems || [],
    directory: db.directory || [],
    actions: db.actions || [],
    inquiries: db.inquiries || [],
    usersCount: (db.users || []).length
  });
});

router.post('/contact', (req, res) => {
  const { name, phone, msg } = req.body || {};
  if (!name || !phone || !msg) {
    return res.status(400).json({ error: 'Name, phone, and message are required.' });
  }
  const db = readDb();
  const inquiry = {
    id: 'i_' + Date.now(),
    name: String(name).trim(),
    phone: String(phone).trim(),
    msg: String(msg).trim(),
    date: new Date().toISOString().slice(0, 10)
  };
  db.inquiries.unshift(inquiry);
  writeDb(db);
  res.status(201).json({ inquiry });
});

router.post('/reset', (req, res) => {
  const data = resetDb();
  res.json({ ok: true, problemsCount: data.problems.length });
});

module.exports = router;
