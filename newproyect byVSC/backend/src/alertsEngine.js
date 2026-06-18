const axios = require('axios');

const throttleMs = 60_000;
const lastSent = new Map();

function evalCondition(value, operator, threshold) {
  const v = Number(value);
  const t = Number(threshold);
  switch (operator) {
    case '<': return v < t;
    case '>': return v > t;
    case '<=': return v <= t;
    case '>=': return v >= t;
    case '==': return v == t;
    default: return false;
  }
}

async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.warn('Telegram not configured; skipping alert send');
    return;
  }
  try {
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId,
      text,
    });
  } catch (e) {
    console.warn('Telegram alert send failed', e.message || e);
  }
}

function start(mqttClient, db) {
  setInterval(() => {
    const sensors = mqttClient.getLatestSensors();
    db.listAlerts((err, alerts) => {
      if (err || !alerts) return;
      alerts.forEach(alert => {
        const value = sensors[alert.metric];
        if (value === undefined) return;
        if (evalCondition(value, alert.operator, alert.value)) {
          const key = `${alert.id}-${alert.metric}`;
          const now = Date.now();
          if (lastSent.get(key) && now - lastSent.get(key) < throttleMs) return;
          lastSent.set(key, now);
          const text = `Alert ${alert.name}: ${alert.metric} ${alert.operator} ${alert.value} -> current ${value}`;
          sendTelegram(text);
        }
      });
    });
  }, 10_000);
}

module.exports = { start };
