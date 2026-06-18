const intervalMs = 10_000; // check every 10s
let mqttClient, db;
let timer;

function evalCondition(metricValue, operator, threshold) {
  const v = Number(metricValue);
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

function start(_mqttClient, _db) {
  mqttClient = _mqttClient;
  db = _db;
  timer = setInterval(() => {
    try {
      const sensors = mqttClient.getLatestSensors();
      db.listRules((err, rules) => {
        if (err) return console.warn('rules read error', err);
        rules.forEach(rule => {
          const metricValue = sensors[rule.metric];
          if (metricValue === undefined) return;
          if (evalCondition(metricValue, rule.operator, rule.value)) {
            // action expected to be like: {"relay":"r1","state":"ON"}
            try {
              const action = JSON.parse(rule.action);
              mqttClient.publishActuator(action.relay, action.state);
            } catch (e) {
              console.warn('invalid rule action', e);
            }
          }
        });
      });
    } catch (e) {
      console.error('rules engine error', e);
    }
  }, intervalMs);
}

module.exports = { start };
