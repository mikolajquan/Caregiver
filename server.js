// server.js
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { v4: uuidv4 } = require('uuid');
const { caregivers, clients } = require('./src/data/seed');
const { matchCaregiversForClient }  = require('./src/utils/matcher');

const app  = express();
const PORT = process.env.PORT || 3000;

let caregiversDB = [...caregivers];
let clientsDB    = [...clients];
let matchesDB    = [];

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Caregivers
app.get('/api/caregivers',     (_, res) => res.json({ success: true, data: caregiversDB }));
app.get('/api/caregivers/:id', (req, res) => {
  const d = caregiversDB.find(c => c.id === req.params.id);
  d ? res.json({ success: true, data: d }) : res.status(404).json({ success: false });
});
app.post('/api/caregivers', (req, res) => {
  const d = { id: uuidv4(), role: 'caregiver', rating: 5.0, hue: '200', initials: req.body.name?.slice(0,2).toUpperCase() || 'CG', ...req.body };
  caregiversDB.push(d);
  res.status(201).json({ success: true, data: d });
});

// Clients
app.get('/api/clients',     (_, res) => res.json({ success: true, data: clientsDB }));
app.get('/api/clients/:id', (req, res) => {
  const d = clientsDB.find(c => c.id === req.params.id);
  d ? res.json({ success: true, data: d }) : res.status(404).json({ success: false });
});
app.post('/api/clients', (req, res) => {
  const d = { id: uuidv4(), role: 'client', initials: req.body.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'CL', ...req.body };
  clientsDB.push(d);
  res.status(201).json({ success: true, data: d });
});

// Match
app.get('/api/match/client/:id', (req, res) => {
  const client = clientsDB.find(c => c.id === req.params.id);
  if (!client) return res.status(404).json({ success: false });
  res.json({ success: true, client, matches: matchCaregiversForClient(client, caregiversDB) });
});
app.post('/api/match/confirm', (req, res) => {
  const { clientId, caregiverId } = req.body;
  const client    = clientsDB.find(c => c.id === clientId);
  const caregiver = caregiversDB.find(c => c.id === caregiverId);
  if (!client || !caregiver) return res.status(404).json({ success: false, message: 'Not found' });
  if (matchesDB.find(m => m.clientId === clientId && m.caregiverId === caregiverId))
    return res.status(409).json({ success: false, message: 'Already matched' });
  const m = { id: uuidv4(), clientId, caregiverId, status: 'pending', createdAt: new Date().toISOString() };
  matchesDB.push(m);
  res.status(201).json({ success: true, data: m });
});
app.get('/api/matches', (_, res) => {
  res.json({ success: true, data: matchesDB.map(m => ({
    ...m,
    client:    clientsDB.find(c => c.id === m.clientId),
    caregiver: caregiversDB.find(c => c.id === m.caregiverId)
  }))});
});
app.patch('/api/matches/:id', (req, res) => {
  const m = matchesDB.find(m => m.id === req.params.id);
  if (!m) return res.status(404).json({ success: false });
  m.status = req.body.status || m.status;
  res.json({ success: true, data: m });
});

// Stats
app.get('/api/stats', (_, res) => res.json({ success: true, data: {
  totalCaregivers: caregiversDB.length,
  totalClients:    clientsDB.length,
  totalMatches:    matchesDB.length,
  confirmedMatches: matchesDB.filter(m => m.status === 'confirmed').length
}}));

app.get('*', (_, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`\n✦  CareConnect  →  http://localhost:${PORT}\n`));
module.exports = app;
