// 비밀번호 로그인
const crypto = require('node:crypto');
const { load, save } = require('../run-process.js');
const PASS = process.env.PAPER_PASSWORD;
const KEY =
  load.meta('secret') ||
  (() => {
    const k = crypto.randomBytes(32).toString('hex');
    save.meta('secret', k);
    return k;
  })();
const mac = (x) =>
    crypto
      .createHmac('sha256', KEY + PASS)
      .update(x)
      .digest('hex'),
  same = (a, b) => {
    const h = (x) => crypto.createHash('sha256').update(String(x)).digest();
    return crypto.timingSafeEqual(h(a), h(b));
  };
const authed = (q) => {
  const m = /(?:^|; )paper=(\d+)\.([0-9a-f]{64})/.exec(q.headers.cookie || '');
  return !!m && +m[1] > Date.now() && same(m[2], mac(m[1]));
};
const login = (m) =>
  `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="apple-mobile-web-app-title" content="퀀트슬러시"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>퀀트슬러시</title><style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#070708;color:#f4f4f2;font:16px -apple-system,"Apple SD Gothic Neo",sans-serif}form{width:min(340px,88vw);display:grid;gap:14px;text-align:center}h1{font-size:21px;margin:0}h1 b{color:#f7d64a}input,button{font:inherit;width:100%;min-height:48px;border-radius:8px;border:1px solid #2a2a2e;background:#0e0e10;color:inherit;padding:0 14px}button{border-color:#f7d64a;color:#f7d64a;font-weight:700}p{margin:0;color:#ff8a70;font-size:14px}</style></head><body><form method="post" action="/login"><h1>퀀트 <b>슬러시</b></h1><input type="password" name="p" placeholder="비밀번호" aria-label="비밀번호" autocomplete="current-password" required autofocus>${m ? `<p>${m}</p>` : ''}<button>로그인</button></form></body></html>`;
const check = (p) => same(p, PASS);
const token = () => {
  const x = String(Date.now() + 90 * 864e5);
  return `${x}.${mac(x)}`;
};
module.exports = { authed, check, token, login };
