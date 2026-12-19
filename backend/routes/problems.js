const express = require('express');
const { readDb, writeDb } = require('../../database/db');
const { classifyProblemSdg } = require('../utils/sdgClassifier');

const router = express.Router();

router.get('/', (req, res) => {
  const db = readDb();
  const { sdg, q } = req.query;
  let list = db.problems || [];
  if (sdg && sdg !== 'all') {
    list = list.filter(p => String(p.sdg) === String(sdg));
  }
  if (q) {
    const query = String(q).toLowerCase();
    list = list.filter(p =>
      `${p.title} ${p.description} ${p.location} ${p.organizer}`.toLowerCase().includes(query)
    );
  }
  res.json({ problems: list, actions: db.actions || [] });
});

router.post('/classify', (req, res) => {
  const { text } = req.body || {};
  res.json({ matches: classifyProblemSdg(text) });
});

router.post('/', (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.description || !body.organizer || !body.location || !body.whatsapp) {
    return res.status(400).json({ error: 'Missing required problem fields.' });
  }
  let sdgNum = Number(body.sdg);
  if (!sdgNum || sdgNum < 1 || sdgNum > 16) {
    const detected = classifyProblemSdg(`${body.title} ${body.description}`);
    sdgNum = detected.length ? detected[0].num : 1;
  }

  const db = readDb();
  const problem = {
    id: 'p_' + Date.now(),
    title: String(body.title).trim(),
    sdg: sdgNum,
    support: String(body.support || 'Volunteers & Experts'),
    amountNeeded: Math.max(0, Number(body.amountNeeded || 0)),
    amountRaised: 0,
    organizer: String(body.organizer).trim(),
    ownerId: body.ownerId || 'guest',
    location: String(body.location).trim(),
    whatsapp: String(body.whatsapp).trim(),
    email: String(body.email || '').trim(),
    description: String(body.description).trim(),
    status: 'Open',
    adoptedBy: '',
    volunteers: [],
    date: new Date().toISOString().slice(0, 10)
  };
  db.problems.unshift(problem);
  writeDb(db);
  res.status(201).json({ problem });
});

router.post('/:id/support', (req, res) => {
  const db = readDb();
  const p = db.problems.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Problem not found.' });

  const { name, role, rupees, note } = req.body || {};
  const amt = Math.max(0, Number(rupees || 0));
  p.amountRaised = Number(p.amountRaised || 0) + amt;

  if (role === 'Volunteer' || role === 'Expert' || role === 'volunteer') {
    p.volunteers = p.volunteers || [];
    if (name && !p.volunteers.includes(name)) p.volunteers.push(name);
  }
  if (role === 'NGO' || role === 'ngo') {
    p.adoptedBy = name || p.adoptedBy;
  }
  if (p.amountNeeded > 0 && p.amountRaised >= p.amountNeeded) {
    p.status = 'Resolved';
  } else if (p.status === 'Open') {
    p.status = 'In Action';
  }

  const action = {
    id: 'a_' + Date.now(),
    problemId: p.id,
    problemTitle: p.title,
    by: name || 'Supporter',
    role: String(role || 'supporter').toLowerCase(),
    rupees: amt,
    note: String(note || 'Supported via Juntos Connect'),
    date: new Date().toISOString().slice(0, 10)
  };
  db.actions.unshift(action);
  writeDb(db);
  res.json({ problem: p, action });
});

router.patch('/:id/status', (req, res) => {
  const db = readDb();
  const p = db.problems.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Problem not found.' });
  if (req.body && req.body.status) p.status = req.body.status;
  if (req.body && req.body.adoptedBy !== undefined) p.adoptedBy = req.body.adoptedBy;
  writeDb(db);
  res.json({ problem: p });
});

module.exports = router;
