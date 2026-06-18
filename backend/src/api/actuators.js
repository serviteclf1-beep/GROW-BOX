const express = require('express');
const router = express.Router();
const mqttClient = require('../mqttClient');

router.get('/state', (req, res) => {
  res.json(mqttClient.getActuatorsState());
});

router.post('/set', (req, res) => {
  const { relay, state } = req.body;
  if (!relay || !state) return res.status(400).json({ error: 'relay and state required' });
  mqttClient.publishActuator(relay, state);
  res.json({ relay, state, status: 'sent' });
});

module.exports = router;
