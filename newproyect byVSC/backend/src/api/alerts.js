const express = require('express');
const axios = require('axios');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  db.listAlerts((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { name, metric, operator, value } = req.body;
  if (!name || !metric || !operator || value === undefined) {
    return res.status(400).json({ error: 'name, metric, operator and value are required' });
  }
  db.addAlert({ name, metric, operator, value }, (err, id) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id, name, metric, operator, value });
  });
});

router.delete('/:id', (req, res) => {
  db.deleteAlert(Number(req.params.id), (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(204).end();
  });
});

router.post('/test', async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const text = req.body && req.body.text ? req.body.text : 'GrowBox alert test message';

  if (!token || !chatId) {
    return res.status(500).json({ error: 'Telegram not configured' });
  }

  try {
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId,
      text,
    });
    res.status(200).json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Telegram send failed' });
  }
});

module.exports = router;
