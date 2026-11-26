const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = process.env.DATABASE_FILE || path.join(__dirname, 'data', ...);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);

db.exec(`
CREATE TABLE IF NOT EXISTS records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 80),
  category TEXT NOT NULL CHECK (length(category) BETWEEN 2 AND 40),
  description TEXT NOT NULL CHECK (length(description) BETWEEN 5 AND 300),
  status TEXT NOT NULL CHECK (status IN ('Pending', 'In progress', 'Completed'))
);
`);

// Seed the database once with the Activity 6 sample records.
const count = db.prepare("SELECT COUNT(*) AS count FROM records").get().count;
if (Number(count) === 0) {
  const seed = [
    ['Campus Wi-Fi not connecting','Network','My laptop connects to the campus Wi-Fi but cannot access websites.','Pending'],
    ['VS Code will not open','Software','VS Code closes immediately after I try to launch it on the lab computer.','In progress'],
    ['Keyboard keys not working','Hardware','Several keys on the shared computer keyboard are not responding.','Pending'],
    ['Student portal password reset','Account','I need assistance resetting my student portal password.','Completed'],
    ['Printer cannot be detected','Hardware','The office printer is powered on but does not appear on the computer.','In progress'],
    ['Browser keeps crashing','Software','The browser closes when I open multiple pages for online study.','Pending'],
    ['Slow network connection','Network','Internet access in the computer lab is unusually slow during classes.','Completed'],
    ['Email account access issue','Account','My university email account shows an authentication error when signing in.','Pending']
  ];
  const stmt = db.prepare('INSERT INTO records (title, category, description, status) VALUES (?, ?, ?, ?)');
  for (const row of seed) stmt.run(...row);
}

function queryAll(sql, params = []) {
  return db.prepare(sql).all(...params);
}
function queryOne(sql, params = []) {
  return db.prepare(sql).get(...params);
}
function run(sql, params = []) {
  return db.prepare(sql).run(...params);
}

module.exports = { db, queryAll, queryOne, run };
