const mqtt = require('mqtt');

const MQTT_URL = process.env.MQTT_URL || 'mqtt://localhost:1883';

let client;
let latestSensors = {};
let actuatorsState = { r1: 'OFF', r2: 'OFF', r3: 'OFF', r4: 'OFF' };

function start() {
  client = mqtt.connect(MQTT_URL);
  client.on('connect', () => {
    console.log('Connected to MQTT', MQTT_URL);
    client.subscribe('grow/sensors', { qos: 0 });
    client.subscribe('grow/actuators/state', { qos: 0 });
  });

  client.on('message', (topic, message) => {
    try {
      const payload = JSON.parse(message.toString());
      if (topic === 'grow/sensors') {
        latestSensors = Object.assign({}, latestSensors, payload);
      } else if (topic === 'grow/actuators/state') {
        actuatorsState = Object.assign({}, actuatorsState, payload);
      }
    } catch (e) {
      console.warn('Invalid MQTT payload', e);
    }
  });
}

function getLatestSensors() {
  return latestSensors;
}

function getActuatorsState() {
  return actuatorsState;
}

function publishActuator(relay, state) {
  const payload = JSON.stringify({ relay, state });
  if (client && client.connected) {
    client.publish('grow/actuators/set', payload);
    // optimistic update
    actuatorsState[relay] = state;
  } else {
    console.warn('MQTT client not connected');
  }
}

module.exports = {
  start,
  getLatestSensors,
  getActuatorsState,
  publishActuator,
};
