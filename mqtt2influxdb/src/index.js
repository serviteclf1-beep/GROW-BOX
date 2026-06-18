const mqtt = require('mqtt');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

const MQTT_URL = process.env.MQTT_URL || 'mqtt://localhost:1883';
const INFLUX_URL = process.env.INFLUX_URL || 'http://localhost:8886';
const INFLUX_TOKEN = process.env.INFLUX_TOKEN || 'my-influxdb-token';
const INFLUX_ORG = process.env.INFLUX_ORG || 'Chalon32';
const INFLUX_BUCKET = process.env.INFLUX_BUCKET || 'growdb';

console.log('MQTT_URL:', MQTT_URL);
console.log('INFLUX_URL:', INFLUX_URL);
console.log('INFLUX_ORG:', INFLUX_ORG);
console.log('INFLUX_BUCKET:', INFLUX_BUCKET);

const client = mqtt.connect(MQTT_URL);
const influx = new InfluxDB({ url: INFLUX_URL, token: INFLUX_TOKEN });
const writeApi = influx.getWriteApi(INFLUX_ORG, INFLUX_BUCKET);

client.on('connect', () => {
  console.log('mqtt2influxdb connected to', MQTT_URL);
  client.subscribe('grow/sensors', (err) => {
    if (err) {
      console.error('Error al suscribirse a grow/sensors:', err);
    } else {
      console.log('Suscripto a grow/sensors');
    }
  });
});

client.on('error', (err) => {
  console.error('MQTT error:', err.message);
});

client.on('reconnect', () => {
  console.log('MQTT reconnecting...');
});

client.on('offline', () => {
  console.log('MQTT offline');
});

client.on('message', async (topic, message) => {
  try {
    const payload = JSON.parse(message.toString());
    const timestamp = new Date();

    console.log('Mensaje recibido en', topic, payload);

    for (const key of Object.keys(payload)) {
      const value = Number(payload[key]);

      if (Number.isNaN(value)) {
        console.warn(`Valor inválido para ${key}:`, payload[key]);
        continue;
      }

      const p = new Point(key)
        .floatField('value', value)
        .timestamp(timestamp);

      writeApi.writePoint(p);
    }

    await writeApi.flush();
    console.log('Puntos escritos en Influx OK');
  } catch (e) {
    console.error('mqtt2influxdb error procesando mensaje:', e);
  }
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});

async function shutdown(signal) {
  console.log(`${signal} recibido, cerrando mqtt2influxdb...`);
  try {
    client.end(true);
    await writeApi.close();
    process.exit(0);
  } catch (err) {
    console.error('Error al cerrar mqtt2influxdb:', err);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
