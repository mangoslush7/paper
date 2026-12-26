// 시나리오 장면: 통과한 얼음 상자가 믹서에 들어가 롱(민트)·숏(딸기) 컵으로 나옴
// 지금 살아 있는 실제 시나리오를 차례로 보여줌
const { sym } = require('../../../domain/settings.js');
runScene('#mixer', 112, (c, w, h, t) => {
  // 아직 시나리오가 없으면 빈 얼음을 갈아 기본 맛 컵을 만듦
  const real = last?.plans || [],
    plans = real.length ? real : [{ code: '', d: 0 }],
    belt = 70,
    mix = Math.round(w * 0.42),
    P = 4,
    s = t % P,
    on = s > 1.3 && s < 2.6;
  drawSky(c, w, h, 80, t);
  drawIsland(c, 26, 80, 40, 44, t);
  drawFloor(c, w, h - 9);
  // 벨트 다리
  c.fillStyle = INK;
  for (let i = 10; i < w; i += 44) c.fillRect(i, belt + 6, 3, h - 15 - belt);
  drawBelt(c, 0, belt, w, t);
  const n = Math.floor(t / P);
  const p = plans[n % plans.length],
    name = sym(p.code),
    cw = cubeWidth(c, name);
  // 들어가는 상자: 벨트를 타고 와서 믹서 위로 폴짝
  if (s < 1.5) {
    const k = s / 1.5,
      x = -30 + (mix + 30) * k,
      jump = k > 0.6 ? Math.sin(((k - 0.6) / 0.4) * Math.PI * 0.8) * 42 : 0;
    drawCube(c, name, x - cw / 2, belt - 14 - jump);
  }
  // 나온 컵들: 오른쪽으로 이동
  for (let j = 0; j < 4; j++) {
    const m = n - j;
    if (m < 0) continue;
    const q = plans[m % plans.length],
      x = mix + 12 + (t - m * P - 2.6) * 22;
    if (x < mix + 12 || x > w + 20) continue;
    drawCup(c, x, belt - 13, q.d);
    const label = sym(q.code);
    drawLabel(c, label, x + 5 - labelWidth(c, label) / 2, belt - 19, INK);
  }
  // 믹서
  const shake = on ? Math.round(Math.sin(t * 40)) : 0,
    x = mix - 13 + shake;
  c.fillStyle = INK;
  c.fillRect(x - 2, belt - 38, 30, 4);
  c.fillRect(x, belt - 34, 26, 34);
  c.fillStyle = '#e4f5ff';
  c.fillRect(x + 2, belt - 33, 22, 19);
  const r = seeded(on ? Math.floor(t * 14) : 3);
  for (let i = 0; i < 70; i++) {
    c.fillStyle = ICE[1 + Math.floor(r() * 4)];
    c.fillRect(x + 2 + Math.floor(r() * 21), belt - 15 - Math.floor(r() * (on ? 17 : 9)), 2, 2);
  }
  c.fillStyle = on ? LEMON : ICE[3];
  c.fillRect(x + 5, belt - 9, 5, 5);
  c.fillStyle = on ? BERRY : ICE[3];
  c.fillRect(x + 15, belt - 9, 5, 5);
  // 담당: 믹서를 돌리다가 컵을 따라가며 확인
  const m = s < 2.6 ? mix + 20 : mix + 20 + (s < 3.4 ? (s - 2.6) * 50 : (4 - s) * 66);
  walkMascot(c, m, h - 27, t, { flavor: 'mint', flip: s > 3.4 });
});
