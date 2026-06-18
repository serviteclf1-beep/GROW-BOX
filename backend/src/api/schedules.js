const express = require('express');
const router = express.Router();
const db = require('../db');
const scheduler = require('../scheduler');

router.get('/', (req, res) => {
  db.listSchedules((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { name, cron, action } = req.body;
  if (!name || !cron || !action) {
    return res.status(400).json({ error: 'name, cron and action are required' });
  }
  db.addSchedule({ name, cron, action }, (err, id) => {
    if (err) return res.status(500).json({ error: err.message });
    scheduler.registerJob({ id, name, cron, action });
    res.status(201).json({ id, name, cron, action });
  });
});

router.delete('/:id', (req, res) => {
  db.deleteSchedule(Number(req.params.id), (err) => {
    if (err) return res.status(500).json({ error: err.message });
    scheduler.cancelJob(Number(req.params.id));
    res.status(204).end();
  });
});

module.exports = router;
