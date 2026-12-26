// 배경: 하늘, 구름, 바다, 슬러시 얼음산 (앱 아이콘의 세계)
const islands = {};
// 얼음산은 한 번만 그려 두고 다시 씀. 알갱이마다 밝기를 흩뜨려 갈아 만든 얼음처럼 보이게 함
function buildIsland(half, tall) {
  const key = half + '.' + tall;
  if (islands[key]) return islands[key];
  const k = canvasOf(half * 2 + 8, tall),
    c = k.getContext('2d'),
    r = seeded(11),
    edge = Array.from({ length: tall }, () => r() * 3);
  for (let y = 0; y < tall; y++) {
    const u = (y + 1) / tall,
      w = half * Math.pow(u, 0.9) * (0.86 + 0.14 * Math.sin(u * 13)) + edge[y],
      mid = half + 4 + Math.pow(1 - u, 2) * 5;
    for (let x = Math.ceil(mid - w); x <= mid + w; x++) {
      const e = (x - mid) / w,
        swirl = Math.sin(u * 15 + e * 2.6),
        light = -e * 0.55 + swirl * 0.55 + (r() - 0.5) * 1.3;
      c.fillStyle = ICE[Math.max(0, Math.min(5, Math.round(2.2 - light * 1.9)))];
      c.fillRect(x, y, 1, 1);
    }
  }
  return (islands[key] = k);
}
function drawSky(c, w, h, sea, t) {
  const g = c.createLinearGradient(0, 0, 0, sea);
  g.addColorStop(0, '#4698eb');
  g.addColorStop(1, '#cdeafd');
  c.fillStyle = g;
  c.fillRect(0, 0, w, sea);
  c.fillStyle = '#ffffffb0';
  [
    [0.1, 0.24, 26, 2],
    [0.62, 0.14, 34, 1.3],
    [0.85, 0.42, 20, 2.6],
  ].forEach(([a, b, s, v]) => {
    const x = Math.round(((a * w + t * v) % (w + s * 2)) - s),
      y = Math.round(b * sea);
    c.fillRect(x, y, s, 3);
    c.fillRect(x + 4, y - 2, s - 12, 2);
    c.fillRect(x + 6, y + 3, s - 9, 1);
  });
  drawSea(c, w, sea, h, t);
}
function drawSea(c, w, from, to, t) {
  c.fillStyle = '#2b98e3';
  c.fillRect(0, from, w, to - from);
  c.fillStyle = '#7ac0f5';
  c.fillRect(0, from, w, 1);
  for (let y = from + 3; y < to; y += 4) {
    const n = Math.round(Math.sin(t * 0.9 + y) * 4);
    c.fillStyle = y % 8 < 4 ? '#57b2ee' : '#2587d8';
    for (let x = ((y * 37) % 23) + n - 24; x < w; x += 31) c.fillRect(x, y, 7 + (y % 5), 1);
  }
}
// 산과 물에 비친 그림자
function drawIsland(c, mid, sea, half, tall, t) {
  const k = buildIsland(half, tall),
    x = Math.round(mid - k.width / 2),
    deep = Math.round(tall * 0.3);
  c.globalAlpha = 0.3;
  for (let j = 0; j < deep; j++)
    c.drawImage(k, 0, tall - 1 - j * 3, k.width, 1, x + Math.round(Math.sin(t * 2 + j * 0.8)), sea + j, k.width, 1);
  c.globalAlpha = 1;
  c.drawImage(k, x, sea - tall + 2);
}
// 마스코트가 서는 얼음판
function drawFloor(c, w, y) {
  c.fillStyle = ICE[0];
  c.fillRect(0, y, w, 3);
  c.fillStyle = ICE[2];
  c.fillRect(0, y + 3, w, 3);
  c.fillStyle = ICE[4];
  c.fillRect(0, y + 6, w, 1);
  const r = seeded(7);
  for (let x = 0; x < w; x += 3) {
    c.fillStyle = ICE[r() < 0.5 ? 1 : 3];
    c.fillRect(x, y + Math.floor(r() * 5), 1 + Math.floor(r() * 2), 1);
  }
}
// 움직이는 벨트
function drawBelt(c, x, y, w, t) {
  c.fillStyle = INK;
  c.fillRect(x, y, w, 7);
  c.fillStyle = '#2f6ea6';
  c.fillRect(x, y + 1, w, 2);
  c.fillStyle = ICE[2];
  for (let i = x - 8 + (Math.floor(t * 14) % 8); i < x + w; i += 8) if (i >= x) c.fillRect(i, y + 4, 3, 2);
}
