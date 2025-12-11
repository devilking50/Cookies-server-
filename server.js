// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const store = require('./stopKeyStore');

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use('/', express.static(path.join(__dirname, '..', 'frontend')));

// API: get status
app.get('/api/status', (req, res) => {
  res.json(store.getStatus());
});

// API: generate a new stop key (for owner)
app.post('/api/generate', (req, res) => {
  store.reset();
  res.json({ ok: true, stopKey: store.key });
});

// API: view key file (simulate)
app.get('/api/keyfile', (req, res) => {
  res.json({ keyFile: { stopKey: store.key, createdAt: store.createdAt }});
});

// API: stop server (requires key)
app.post('/api/stop', (req, res) => {
  const { key } = req.body || {};
  if (!key) return res.status(400).json({ ok: false, message: 'key required' });
  const result = store.verifyAndStop(key);
  if (result.ok) {
    return res.json({ ok: true, message: 'Server stopped.' });
  } else {
    return res.status(403).json({ ok: false, message: result.message });
  }
});

// Simulate automation actions (increment counters)
app.post('/api/simulate/send', (req, res) => {
  store.increaseMessages(1);
  res.json({ ok: true });
});
app.post('/api/simulate/loop', (req, res) => {
  store.increaseLoops(1);
  res.json({ ok: true });
});

// fallback: serve index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
