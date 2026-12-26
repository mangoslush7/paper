// 요청 처리: 화면 파일과 데이터를 돌려줌
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path'),
  zlib = require('node:zlib');
const { state, feed, log } = require('../run-process.js');
const { authed, check, token, login } = require('./authenticate-user.js');
// ---- 응답 ----
const HEAD = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'cache-control': 'no-store',
  'content-security-policy':
    "default-src 'none'; img-src 'self' data:; font-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};
const send = (q, r, code, type, body, h = {}) => {
  let b = Buffer.from(body);
  const H = { ...HEAD, 'content-type': type, ...h };
  if (b.length > 1400 && /gzip/.test(q.headers['accept-encoding'] || '')) {
    b = zlib.gzipSync(b, { level: 4 });
    H['content-encoding'] = 'gzip';
  }
  r.writeHead(code, { ...H, 'content-length': b.length });
  r.end(b);
};
const json = (q, r, x, c = 200) => send(q, r, c, 'application/json; charset=utf-8', JSON.stringify(x));
const body = (q) =>
  new Promise((ok, no) => {
    let s = '';
    q.on('data', (d) => {
      s += d;
      if (s.length > 10000) {
        no(Error('too big'));
        q.destroy();
      }
    });
    q.on('end', () => ok(s));
    q.on('error', no);
  });
const PAGE = fs
  .readFileSync(path.join(__dirname, '..', '..', '..', 'index.html'), 'utf8')
  .replace('<script>', '<script>window.PAPER_REMOTE=1;</script>\n<script>');
// 홈 화면 아이콘 (로그인 없이 내려줌)
const ICON = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'apple-touch-icon.png'));
let bad = [];
const srv = http.createServer(async (q, r) => {
  try {
    const u = new URL(q.url, 'http://x'),
      p = u.pathname;
    if (p === '/health') {
      const ok = Date.now() - feed.ts < 900000;
      return send(q, r, ok ? 200 : 503, 'text/plain; charset=utf-8', ok ? 'ok' : feed.msg || '시세 없음');
    }
    if (p === '/apple-touch-icon.png') return send(q, r, 200, 'image/png', ICON);
    if (p === '/login') {
      if (q.method !== 'POST') return send(q, r, 200, 'text/html; charset=utf-8', login(''));
      bad = bad.filter((t) => Date.now() - t < 600000);
      if (bad.length >= 10)
        return send(
          q,
          r,
          429,
          'text/html; charset=utf-8',
          login('시도가 너무 많아요. 10분 뒤에 다시 해 주세요.'),
        );
      if (!check(new URLSearchParams(await body(q)).get('p') || '')) {
        bad.push(Date.now());
        return send(q, r, 401, 'text/html; charset=utf-8', login('비밀번호가 맞지 않아요.'));
      }
      r.writeHead(303, {
        ...HEAD,
        location: '/',
        'set-cookie': `paper=${token()}; Path=/; Max-Age=7776000; HttpOnly; SameSite=Strict${process.env.INSECURE ? '' : '; Secure'}`,
      });
      return r.end();
    }
    if (!authed(q)) {
      if (p.startsWith('/api/')) return json(q, r, { error: 'login' }, 401);
      r.writeHead(303, { ...HEAD, location: '/login' });
      return r.end();
    }
    if (q.method === 'GET') {
      if (p === '/') return send(q, r, 200, 'text/html; charset=utf-8', PAGE);
      if (p === '/api/state') return json(q, r, state());
    }
    json(q, r, { error: 'not found' }, 404);
  } catch (e) {
    log('요청 오류', e.message);
    if (!r.headersSent) json(q, r, { error: 'bad request' }, 400);
  }
});
module.exports = { srv };
