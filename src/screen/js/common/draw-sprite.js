// 도트 그림: 마스코트(슬러시 컵), 얼음 상자, 글자, 얼음 알갱이
const INK = '#0b3a66',
  ICE = ['#ffffff', '#e4f5ff', '#b2def9', '#7ac0f5', '#4698eb', '#2587d8', '#1a68b8'],
  MINT = '#00a88a',
  BERRY = '#e8476a',
  LEMON = '#ffd84a';
const FLAVOR = { blue: ['#d8f1ff', '#7ac0f5', '#2587d8'], mint: ['#d5fff3', '#5fdcc0', '#00a88a'], berry: ['#ffe1e8', '#ff8fa6', '#e8476a'] };
// 매번 같은 무늬가 나오는 난수
const seeded = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// 1~3: 슬러시 색(밝은 순), y: 빨대, K: 선, w: 컵, s: 띠, c: 볼
const BODY = [
  '..........yy..',
  '.........yy...',
  '......12.y....',
  '....112121....',
  '...12122132...',
  '..1121221232..',
  '..1212321323..',
  '.KKKKKKKKKKKK.',
  '.KwwwwwwwwwwK.',
  '..KwwwwwwwwK..',
  '..KwKwwwwKwK..',
  '..KwKwwwwKwK..',
  '..KcwwKKwwcK..',
  '..KssssssssK..',
  '...KwwwwwwK...',
  '...KKKKKKKK...',
];
const LEGS = [
  ['....K....K....', '...KK...KK....'],
  ['...KK....K....', '.........KK...'],
  ['....K....KK...', '...KK.........'],
];
const cache = {};
function drawMascot(c, x, y, o = {}) {
  const { flavor = 'blue', leg = 0, flip = false, blink = false } = o,
    key = flavor + leg + flip + blink;
  if (!cache[key]) {
    const k = canvasOf(14, 18),
      g = k.getContext('2d'),
      f = FLAVOR[flavor],
      color = { 1: f[0], 2: f[1], 3: f[2], s: f[2], y: LEMON, K: INK, w: '#ffffff', c: '#ffb3c1' };
    [...BODY, ...LEGS[leg]].forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === '.') return;
        g.fillStyle = blink && j === 10 && ch === 'K' && i > 2 && i < 11 ? '#ffffff' : color[ch];
        g.fillRect(flip ? 13 - i : i, j, 1, 1);
      }),
    );
    cache[key] = k;
  }
  c.drawImage(cache[key], Math.round(x), Math.round(y));
}
// 걷는 모습: 시간에 맞춰 다리를 바꾸고 살짝 들썩임
const walkMascot = (c, x, y, t, o = {}) => {
  const n = Math.floor(t * 7) % 4;
  drawMascot(c, x, y - (n % 2), { ...o, leg: [0, 1, 0, 2][n], blink: t % 3.1 < 0.12 });
};
function drawLabel(c, text, x, y, color, size = 8) {
  c.font = size === 8 ? '8px SlushMini' : '12px SlushPixel';
  c.textBaseline = 'alphabetic';
  c.fillStyle = color;
  c.fillText(text, Math.round(x), Math.round(y));
}
const labelWidth = (c, text, size = 8) => {
  c.font = size === 8 ? '8px SlushMini' : '12px SlushPixel';
  return Math.ceil(c.measureText(text).width);
};
// 종목 이름이 적힌 얼음 상자. 이름이 없으면 빈 얼음
const cubeWidth = (c, text) => Math.max(16, labelWidth(c, text) + 7);
function drawCube(c, text, x, y) {
  const w = cubeWidth(c, text);
  x = Math.round(x);
  y = Math.round(y);
  c.fillStyle = INK;
  c.fillRect(x + 1, y, w - 2, 14);
  c.fillRect(x, y + 1, w, 12);
  c.fillStyle = ICE[2];
  c.fillRect(x + 1, y + 1, w - 2, 12);
  c.fillStyle = ICE[0];
  c.fillRect(x + 1, y + 1, w - 2, 2);
  c.fillRect(x + 1, y + 1, 1, 10);
  c.fillStyle = ICE[3];
  c.fillRect(x + 2, y + 11, w - 3, 2);
  drawLabel(c, text, x + 4, y + 10, INK);
}
// 롱은 민트맛, 숏은 딸기맛 컵. 방향이 없으면 기본 맛
function drawCup(c, x, y, d) {
  const f = FLAVOR[d > 0 ? 'mint' : d < 0 ? 'berry' : 'blue'];
  x = Math.round(x);
  y = Math.round(y);
  c.fillStyle = f[1];
  c.fillRect(x + 3, y + 1, 5, 1);
  c.fillRect(x + 2, y + 2, 7, 3);
  c.fillStyle = f[0];
  c.fillRect(x + 3, y + 2, 2, 1);
  c.fillRect(x + 6, y + 3, 1, 1);
  c.fillStyle = f[2];
  c.fillRect(x + 7, y + 3, 2, 2);
  c.fillStyle = LEMON;
  c.fillRect(x + 7, y - 2, 1, 4);
  c.fillStyle = INK;
  c.fillRect(x, y + 5, 11, 1);
  c.fillRect(x + 1, y + 6, 9, 7);
  c.fillStyle = '#ffffff';
  c.fillRect(x + 2, y + 6, 7, 6);
  c.fillStyle = f[2];
  c.fillRect(x + 2, y + 8, 7, 2);
}
// 카드 위에 쌓인 슬러시 무늬
function drawCap() {
  const k = canvasOf(96, 9),
    c = k.getContext('2d'),
    r = seeded(4);
  for (let i = 0; i < 96; i++) {
    const h = 4 + Math.round(2 * Math.sin((i / 96) * Math.PI * 6) + 1.4 * Math.sin((i / 96) * Math.PI * 14));
    for (let j = 0; j < h; j++) {
      c.fillStyle = ICE[j === h - 1 ? 3 : Math.floor(r() * 3)];
      c.fillRect(i, j, 1, 1);
    }
  }
  return k.toDataURL();
}
