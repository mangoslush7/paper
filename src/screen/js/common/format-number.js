// 퍼센트·가격·시간 표시
const pct = (v, d = 1) => (v * 100).toFixed(d) + '%',
  signed = (v) => (v > 0 ? '+' : '') + pct(v, 2),
  side = (d) => (d > 0 ? '롱' : '숏');
const pr = (p) =>
  p.toLocaleString(
    'en-US',
    p >= 1000
      ? { minimumFractionDigits: 1, maximumFractionDigits: 1 }
      : { minimumSignificantDigits: 5, maximumSignificantDigits: 5 },
  );
const hm = (t) => new Date(t).toTimeString().slice(0, 5);
const ago = (ms) => (ms < 3600e3 ? Math.max(0, Math.floor(ms / 60e3)) + '분' : Math.floor(ms / 3600e3) + '시간');
