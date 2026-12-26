// DB 열기와 테이블 만들기
const fs = require('node:fs'),
  path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

function createTable(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA busy_timeout=10000;
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT);`);
  return db;
}
module.exports = { createTable };
