// 서버: 화면과 로그인, 바이낸스 공개 시세 연결. 주문 기능과 거래소 API 키는 없음
const PASS = process.env.PAPER_PASSWORD;
if (!PASS || PASS.length < 8) {
  console.error('PAPER_PASSWORD(8자 이상)가 필요해요');
  process.exit(1);
}
const PORT = +(process.env.PORT || 8080);
const { stop, log } = require('../run-process.js');
const { srv } = require('./route-request.js');
srv.requestTimeout = 15000;
srv.listen(PORT, '127.0.0.1', () => log('서버 시작 :' + PORT));
const bye = () => {
  try {
    stop();
  } catch {}
  process.exit(0);
};
process.on('SIGTERM', bye);
process.on('SIGINT', bye);
