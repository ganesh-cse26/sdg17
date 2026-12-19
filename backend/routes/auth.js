const express = require('express');
const { readDb, writeDb } = require('../../database/db');
const { hashPassword, verifyPassword } = require('../utils/authHash');

const router = express.Router();
const VALID_ROLES = new Set(['public', 'volunteer', 'donor', 'organization', 'ngo']);

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    role: u.role,
    email: u.email,
    phone: u.phone,
    city: u.city
  };
}

router.post('/register', (req, res) => {
  const { name, role, email, phone, city, password } = req.body || {};
  if (!name || !email || !phone || !city || !password) {
    return res.status(400).json({ error: 'All registration fields are required.' });
  }
  if (!VALID_ROLES.has(role)) {
    return res.status(400).json({ error: 'Invalid role selected.' });
  }
  const db = readDb();
  const cleanEmail = String(email).trim().toLowerCase();
  if (db.users.some(u => u.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'Email already registered. Please sign in.' });
  }
  const newUser = {
    id: 'u_' + Date.now(),
    name: String(name).trim(),
    role,
    email: cleanEmail,
    phone: String(phone).trim(),
    city: String(city).trim(),
    pass: hashPassword(password)
  };
  db.users.unshift(newUser);
  writeDb(db);
  return res.status(201).json({ user: sanitizeUser(newUser) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const db = readDb();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const user = db.users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user || !verifyPassword(password, user.pass)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  return res.json({ user: sanitizeUser(user) });
});

router.get('/demo/:role', (req, res) => {
  const role = req.params.role;
  const db = readDb();
  const user = db.users.find(u => u.role === role) || db.users[0];
  return res.json({ user: sanitizeUser(user) });
});

module.exports = router;
