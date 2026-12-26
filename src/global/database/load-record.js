// 조회: SELECT
function loadRecord(db) {
  const meta = db.prepare('SELECT v FROM meta WHERE k=?');
  return {
    meta: (k) => {
      const r = meta.get(k);
      return r ? JSON.parse(r.v) : null;
    },
  };
}
module.exports = { loadRecord };
