const express = require('express');
const router = express.Router();
const mqttClient = require('../mqttClient');
const axios = require('axios');

router.get('/latest', (req, res) => {
  res.json(mqttClient.getLatestSensors());
});

// Proxy to InfluxDB - expects query params: metric, from, to
router.get('/history', async (req, res) => {
  const { metric, from, to } = req.query;
  if (!metric) return res.status(400).json({ error: 'metric required' });
  const INFLUX_URL = process.env.INFLUX_URL;
  const INFLUX_TOKEN = process.env.INFLUX_TOKEN;
  const INFLUX_ORG = process.env.INFLUX_ORG;
  const INFLUX_BUCKET = process.env.INFLUX_BUCKET;

  if (!INFLUX_URL || !INFLUX_TOKEN) {
    return res.status(500).json({ error: 'InfluxDB not configured' });
  }

  const flux = `from(bucket:\"${INFLUX_BUCKET}\") |> range(start: ${from || '-1h'}, stop: ${to || 'now()'}) |> filter(fn: (r) => r._field == \"${metric}\")`;

  try {
    const r = await axios.post(`${INFLUX_URL}/api/v2/query?org=${INFLUX_ORG}`, flux, {
      headers: {
        'Authorization': `Token ${INFLUX_TOKEN}`,
        'Content-Type': 'application/vnd.flux'
      }
    });
    res.send(r.data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
