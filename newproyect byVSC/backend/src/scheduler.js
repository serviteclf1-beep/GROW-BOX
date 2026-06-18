const schedule = require('node-schedule');
let mqttClient, db;
const jobs = new Map();

function registerJob(scheduleItem) {
  cancelJob(scheduleItem.id);
  try {
    const job = schedule.scheduleJob(scheduleItem.cron, () => {
      try {
        const action = JSON.parse(scheduleItem.action);
        mqttClient.publishActuator(action.relay, action.state);
      } catch (e) {
        console.warn('invalid schedule action', e);
      }
    });
    if (job) jobs.set(scheduleItem.id, job);
  } catch (e) {
    console.warn('invalid cron', scheduleItem.cron, e);
  }
}

function cancelJob(id) {
  const existing = jobs.get(id);
  if (existing) {
    existing.cancel();
    jobs.delete(id);
  }
}

function start(_mqttClient, _db) {
  mqttClient = _mqttClient;
  db = _db;
  db.listSchedules((err, schedules) => {
    if (err) return console.warn('schedules load error', err);
    schedules.forEach(registerJob);
  });
}

module.exports = { start, registerJob, cancelJob };
