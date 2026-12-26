// 저장: INSERT, UPDATE
function saveRecord(db) {
  const meta = db.prepare('INSERT OR REPLACE INTO meta VALUES(?,?)');
  return { meta: (k, v) => meta.run(k, JSON.stringify(v)) };
}
module.exports = { saveRecord };
