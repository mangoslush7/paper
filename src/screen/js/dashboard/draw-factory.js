// 대시보드 장면: 등대가 훑고, 슬러들이 종목을 나르는 얼음섬 공장
const { sym } = require('../../../domain/settings.js');
runScene('#factory', 176, (c, w, h, t) => {
  const sea = 108,
    floor = 142,
    mid = Math.round(w * 0.5),
    plans = last?.plans || [];
  drawSky(c, w, h, sea, t);
  // 등대 불빛
  const a = t * 0.9,
    top = sea - 72;
  c.fillStyle = '#fff6c855';
  c.beginPath();
  c.moveTo(mid + 5, top - 7);
  c.lineTo(mid + 5 + Math.cos(a) * 170, top - 7 + Math.sin(a) * 34 - 12);
  c.lineTo(mid + 5 + Math.cos(a) * 170, top - 7 + Math.sin(a) * 34 + 14);
  c.fill();
  drawIsland(c, mid, sea, 62, 72, t);
  c.fillStyle = INK;
  c.fillRect(mid + 1, top - 10, 9, 14);
  c.fillStyle = '#ffffff';
  c.fillRect(mid + 2, top - 4, 7, 7);
  c.fillStyle = BERRY;
  c.fillRect(mid + 2, top - 1, 7, 2);
  c.fillStyle = Math.sin(a) > -0.3 ? LEMON : '#fff3bd';
  c.fillRect(mid + 2, top - 9, 7, 4);
  drawFloor(c, w, floor);
  // 왼쪽: 검사 문, 오른쪽: 컵 진열대
  c.fillStyle = INK;
  c.fillRect(8, floor - 27, 24, 5);
  c.fillRect(8, floor - 24, 4, 24);
  c.fillRect(28, floor - 24, 4, 24);
  c.fillStyle = Math.floor(t * 4) % 2 ? LEMON : MINT;
  c.fillRect(17, floor - 26, 6, 3);
  c.fillStyle = INK;
  c.fillRect(w - 47, floor - 24, 47, 3);
  c.fillRect(w - 47, floor - 21, 3, 21);
  c.fillRect(w - 3, floor - 21, 3, 21);
  plans.slice(0, 3).forEach((p, i) => drawCup(c, w - 44 + i * 14, floor - 37, p.d));
  // 스캔 담당: 문 앞에서 폴짝
  drawMascot(c, 13, floor - 18 - (t % 1.6 < 0.3 ? 3 : 0), { flavor: 'blue', blink: t % 2.7 < 0.12 });
  // 운반 담당: 실제 시나리오 종목을 들고 왕복
  const P = 9,
    s = t % P,
    from = 36,
    to = w - 68,
    p = plans[Math.floor(t / P) % (plans.length || 1)];
  if (s < 4.6) {
    const x = from + ((to - from) * s) / 4.6,
      name = p ? sym(p.code) : ''; // 시나리오가 없을 때는 빈 얼음을 나름
    walkMascot(c, x, floor - 18, t, { flavor: 'mint' });
    drawCube(c, name, x + 7 - cubeWidth(c, name) / 2, floor - 33 - (Math.floor(t * 7) % 2));
  } else walkMascot(c, to - ((to - from) * (s - 4.6)) / 4.4, floor - 18, t, { flavor: 'mint', flip: true });
  // 확인 담당: 진열대 아래를 오가며 살핌
  const q = Math.sin(t * 0.7);
  walkMascot(c, w - 30 + q * 11, floor - 18, t, { flavor: 'berry', flip: Math.cos(t * 0.7) < 0 });
  // 최근에 끝난 결과가 떠오름
  const done = last?.done || [];
  if (done.length) {
    const e = done[Math.floor(t / 5) % Math.min(5, done.length)],
      k = (t % 5) / 2.6;
    if (k < 1) {
      const text = `${sym(e.code)} ${e.net > 0 ? '+' : ''}${(e.net * 100).toFixed(1)}%`,
        x = w - 6 - labelWidth(c, text),
        y = floor - 43 - k * 14;
      c.fillStyle = INK;
      c.fillRect(x - 3, Math.round(y) - 9, labelWidth(c, text) + 6, 12);
      drawLabel(c, text, x, y, e.net > 0 ? '#7ff0d8' : '#ffa9ba');
    }
  }
});
