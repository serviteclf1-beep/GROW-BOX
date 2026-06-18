const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  db.listRules((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { name, metric, operator, value, action } = req.body;
  if (!name || !metric || !operator || value === undefined || !action) {
    return res.status(400).json({ error: 'name, metric, operator, value and action are required' });
  }
  db.addRule({ name, metric, operator, value, action }, (err, id) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id, name, metric, operator, value, action });
  });
});

router.delete('/:id', (req, res) => {
  db.deleteRule(Number(req.params.id), (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(204).end();
  });
});

module.exports = router;
