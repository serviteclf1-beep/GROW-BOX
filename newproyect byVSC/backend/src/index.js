const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mqttClient = require('./mqttClient');
const db = require('./db');
const rulesEngine = require('./rulesEngine');
const scheduler = require('./scheduler');
const alertsEngine = require('./alertsEngine');
const sensorsApi = require('./api/sensors');
const actuatorsApi = require('./api/actuators');
const rulesApi = require('./api/rules');
const schedulesApi = require('./api/schedules');
const alertsApi = require('./api/alerts');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/sensors', sensorsApi);
app.use('/api/actuators', actuatorsApi);
app.use('/api/rules', rulesApi);
app.use('/api/schedules', schedulesApi);
app.use('/api/alerts', alertsApi);

const PORT = process.env.PORT || 4000;

async function start() {
  await db.init();
  mqttClient.start();
  rulesEngine.start(mqttClient, db);
  scheduler.start(mqttClient, db);
  alertsEngine.start(mqttClient, db);

  app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start backend', err);
  process.exit(1);
});
