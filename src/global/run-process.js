// 24시간 실행: 5분마다 바이낸스 시세가 들어오는지 확인. 매매 단계는 아직 없음
const path = require('node:path');
const { TIME } = require('../domain/settings.js');
const { wait } = require('./binance/fetch-json.js');
const { fetchQuote } = require('./binance/fetch-price.js');
const { createTable } = require('./database/create-table.js');
const { saveRecord } = require('./database/save-record.js');
const { loadRecord } = require('./database/load-record.js');
const DIR = process.env.PAPER_DATA || path.join(__dirname, '..', '..', 'data');
const db = createTable(path.join(DIR, 'paper.db')),
  save = saveRecord(db),
  load = loadRecord(db);
const log = (...a) => console.log(new Date().toISOString(), ...a);
const REST = process.env.BINANCE_REST || 'https://fapi.binance.com/fapi/v1';
const feed = { ts: 0, msg: '준비 중' }; // 마지막으로 시세를 받은 시각과 안내 문구

async function runProcess() {
  for (;;) {
    try {
      await fetchQuote(REST);
      feed.ts = Date.now();
      feed.msg = '';
    } catch (e) {
      feed.msg = '시세를 못 받아 다시 시도 중';
      log('오류', e.stack);
    }
    await wait(TIME.five);
  }
}
runProcess();
const state = () => ({ now: Date.now(), ...feed });
const stop = () => db.close();
module.exports = { state, stop, load, save, log, feed };
