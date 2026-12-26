// 스캐너 장면: 종목이 벨트를 타고 검사 문을 지나감. 통과는 오른쪽으로, 탈락은 바다로
// 방금 끝난 실제 검사 결과를 차례로 다시 보여줌
const { sym } = require('../../../domain/settings.js');
runScene('#belt', 112, (c, w, h, t) => {
  // 아직 결과가 없으면 빈 얼음이 지나감
  const real = last?.rows || [],
    rows = real.length ? real : [{ code: '', ok: true }],
    belt = 72,
    gate = Math.round(w * 0.36),
    P = 2.6,
    v = 26,
    now = Math.floor(t / P);
  drawSky(c, w, h, 80, t);
  drawIsland(c, w - 34, 80, 34, 40, t);
  drawBelt(c, 0, belt, w, t);
  let shown = null,
    hot = false;
  for (let n = now - 11; n <= now; n++) {
    if (n < 0) continue;
    const r = rows[n % rows.length],
      name = sym(r.code),
      half = cubeWidth(c, name) / 2,
      x = -34 + (t - n * P) * v,
      past = x - gate;
    if (Math.abs(past) < half + 3) hot = true;
    if (r.code && past > 0 && past < P * v) shown = { r, past };
    if (r.ok || past < 26) drawCube(c, name, x - half, belt - 14);
    else {
      // 탈락: 벨트에서 튀어 바다로
      const f = (past - 26) / v,
        y = belt - 14 - 40 * f + 95 * f * f;
      if (y < 98) drawCube(c, name, x - half, y);
      else if (f < 1.6) {
        c.fillStyle = '#ffffff';
        for (let i = -2; i <= 2; i++) c.fillRect(Math.round(x + i * 5), 104 - Math.round((1.6 - f) * (12 - i * i * 2)), 2, 2);
      }
    }
  }
  // 검사 문과 훑는 빛
  if (hot) {
    c.fillStyle = '#ffd84a66';
    c.fillRect(gate - 12, belt - 34, 24, 34);
    c.fillStyle = LEMON;
    c.fillRect(gate - 12, belt - 34 + Math.round((Math.sin(t * 9) + 1) * 16), 24, 1);
  }
  c.fillStyle = INK;
  c.fillRect(gate - 17, belt - 42, 34, 8);
  c.fillRect(gate - 17, belt - 36, 5, 36);
  c.fillRect(gate + 12, belt - 36, 5, 36);
  c.fillStyle = hot ? LEMON : ICE[3];
  for (let i = 0; i < 4; i++) c.fillRect(gate - 12 + i * 7, belt - 40, 4, 3);
  // 검사 담당: 돋보기를 들고 문 위에서 살핌
  const m = gate - 7 + Math.round(Math.sin(t * 1.3) * 7);
  // 통과가 나오면 폴짝 뜀
  const hop = shown?.r.ok && shown.past < 22 ? Math.round(Math.abs(Math.sin(shown.past * 0.28)) * 5) : 0;
  drawMascot(c, m, belt - 60 - hop, { flavor: 'blue', leg: hot ? 0 : [0, 1, 0, 2][Math.floor(t * 6) % 4], flip: Math.cos(t * 1.3) < 0 });
  c.fillStyle = INK;
  c.fillRect(m + 14, belt - 52, 5, 5);
  c.fillRect(m + 13, belt - 47, 2, 3);
  c.fillStyle = '#e4f5ff';
  c.fillRect(m + 15, belt - 51, 3, 3);
  // 건지는 담당: 얼음 조각을 타고 떨어진 상자 근처를 오감
  const boat = Math.round(w * 0.78 + Math.sin(t * 0.5) * 10),
    bob = Math.round(Math.sin(t * 2.2));
  drawMascot(c, boat + 4, 84 + bob, { flavor: 'berry', flip: Math.cos(t * 0.5) > 0, blink: t % 3.7 < 0.12 });
  c.fillStyle = ICE[0];
  c.fillRect(boat, 102 + bob, 23, 3);
  c.fillStyle = ICE[3];
  c.fillRect(boat + 1, 105 + bob, 21, 2);
  // 결과 말풍선
  if (shown) {
    const text = shown.r.ok ? '통과!' : shown.r.why,
      n = labelWidth(c, text, 12),
      x = Math.min(w - n - 8, gate + 25),
      y = 14;
    c.fillStyle = INK;
    c.fillRect(x - 5, y - 1, n + 10, 18);
    c.fillStyle = shown.r.ok ? MINT : BERRY;
    c.fillRect(x - 4, y, n + 8, 16);
    drawLabel(c, text, x, y + 12, '#ffffff', 12);
  }
});
