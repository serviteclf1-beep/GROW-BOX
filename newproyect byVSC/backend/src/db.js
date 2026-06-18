const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_FILE = process.env.SQLITE_FILE || path.join(__dirname, '..', 'data', 'app.db');

function init() {
  return new Promise((resolve, reject) => {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const db = new sqlite3.Database(DB_FILE, (err) => {
      if (err) return reject(err);
      db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS rules (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, metric TEXT, operator TEXT, value REAL, action TEXT)`);
        db.run(`CREATE TABLE IF NOT EXISTS schedules (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, cron TEXT, action TEXT)`);
        db.run(`CREATE TABLE IF NOT EXISTS alerts (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, metric TEXT, operator TEXT, value REAL)`);
        db.close();
        resolve();
      });
    });
  });
}

function openDb() {
  return new sqlite3.Database(DB_FILE);
}

function addRule(rule, cb) {
  const db = openDb();
  db.run(`INSERT INTO rules (name, metric, operator, value, action) VALUES (?,?,?,?,?)`, [rule.name, rule.metric, rule.operator, rule.value, rule.action], function (err) {
    cb(err, this && this.lastID);
    db.close();
  });
}

function listRules(cb) {
  const db = openDb();
  db.all(`SELECT * FROM rules`, [], (err, rows) => {
    cb(err, rows);
    db.close();
  });
}

function deleteRule(id, cb) {
  const db = openDb();
  db.run(`DELETE FROM rules WHERE id = ?`, [id], function (err) {
    cb(err);
    db.close();
  });
}

function addSchedule(schedule, cb) {
  const db = openDb();
  db.run(`INSERT INTO schedules (name, cron, action) VALUES (?,?,?)`, [schedule.name, schedule.cron, schedule.action], function (err) {
    cb(err, this && this.lastID);
    db.close();
  });
}

function listSchedules(cb) {
  const db = openDb();
  db.all(`SELECT * FROM schedules`, [], (err, rows) => {
    cb(err, rows);
    db.close();
  });
}

function deleteSchedule(id, cb) {
  const db = openDb();
  db.run(`DELETE FROM schedules WHERE id = ?`, [id], function (err) {
    cb(err);
    db.close();
  });
}

function addAlert(alert, cb) {
  const db = openDb();
  db.run(`INSERT INTO alerts (name, metric, operator, value) VALUES (?,?,?,?)`, [alert.name, alert.metric, alert.operator, alert.value], function (err) {
    cb(err, this && this.lastID);
    db.close();
  });
}

function listAlerts(cb) {
  const db = openDb();
  db.all(`SELECT * FROM alerts`, [], (err, rows) => {
    cb(err, rows);
    db.close();
  });
}

function deleteAlert(id, cb) {
  const db = openDb();
  db.run(`DELETE FROM alerts WHERE id = ?`, [id], function (err) {
    cb(err);
    db.close();
  });
}

module.exports = {
  init,
  addRule,
  listRules,
  deleteRule,
  addSchedule,
  listSchedules,
  deleteSchedule,
  addAlert,
  listAlerts,
  deleteAlert,
};
