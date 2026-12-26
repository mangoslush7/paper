// 성적 그래프: 수익률, 승률, 하루별. 자료 한 줄은 [끝난 시각, 손익률, 본전 승률, 방향]
const CHARTS = { sum: '수익률', win: '승률', day: '하루별' };
const ROLL = 50; // 승률은 최근 50번씩 묶어서 봄
const BOX = { left: 46, right: 10, top: 12, bottom: 26, high: 212 };
let chartOn = 'sum',
  spots = []; // 짚었을 때 보여줄 점: { x, y, text }
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
const md = (t) => new Date(t).getMonth() + 1 + '/' + new Date(t).getDate();
// 읽기 쉬운 눈금 (1·2·5 단위)
function ticksOf(lo, hi) {
  const raw = (hi - lo) / 4 || 0.01,
    p = 10 ** Math.floor(Math.log10(raw)),
    step = [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw),
    out = [];
  for (let v = Math.floor(lo / step + 1e-9) * step; v < hi + step * 0.999; v += step) out.push(v);
  return out;
}
const tickText = (v, all) => pct(Math.abs(v) < 1e-9 ? 0 : v, all[1] - all[0] < 0.0099 ? 1 : 0);
// 격자와 눈금을 그리고, 값을 자리로 바꾸는 함수를 돌려줌
function frameOf(width, values, dates) {
  const { left, right, top, bottom, high } = BOX,
    all = ticksOf(Math.min(...values), Math.max(...values)),
    lo = all[0],
    hi = all.at(-1),
    y = (v) => top + ((hi - v) / (hi - lo)) * (high - top - bottom),
    x = (k) => left + k * (width - left - right); // k: 0~1
  const svg =
    all
      .map(
        (v) =>
          `<path d="M${left} ${y(v).toFixed(1)}H${width - right}" class="grid${Math.abs(v) < 1e-9 ? ' zero' : ''}"/><text x="${left - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${tickText(v, all)}</text>`,
      )
      .join('') +
    dates
      .map(
        ([k, text]) =>
          `<text x="${x(k).toFixed(1)}" y="${high - 6}" text-anchor="${k < 0.02 ? 'start' : k > 0.98 ? 'end' : 'middle'}">${text}</text>`,
      )
      .join('');
  return { svg, x, y };
}
// 시간 순서 자료의 가로 위치와 날짜 표시 (처음, 가운데, 끝)
function timeOf(a) {
  const t0 = a[0][0],
    gap = a.at(-1)[0] - t0 || 1,
    at = (t) => (t - t0) / gap,
    marks = [0, 0.5, 1].map((k) => [k, md(t0 + gap * k)]);
  return { at, marks: marks.filter((m, i) => !i || m[1] !== marks[i - 1][1]) };
}
const lineOf = (a, x, y) => a.map(([k, v], i) => `${i ? 'L' : 'M'}${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join('');
const wrap = (width, svg, note) =>
  `<p id="readout"></p><div id="plot"><svg width="${width}" height="${BOX.high}" viewBox="0 0 ${width} ${BOX.high}" role="img" aria-label="${CHARTS[chartOn]} 그래프">${svg}<path id="hair" class="hair"/><circle id="dot" r="5" class="dot"/></svg></div><p class="note">${note}</p>`;

function drawSum(a, width) {
  let s = 0;
  const { at, marks } = timeOf(a),
    pts = a.map((v) => [at(v[0]), (s += v[1])]),
    f = frameOf(width, [0, ...pts.map((p) => p[1])], marks),
    line = lineOf(pts, f.x, f.y),
    zero = f.y(0).toFixed(1);
  spots = pts.map(([k, v], i) => ({
    x: f.x(k),
    y: f.y(v),
    text: `${md(a[i][0])} ${hm(a[i][0])}, ${i + 1}번째 <b class="${v < 0 ? 'lose' : 'win'}">${signed(v)}</b>`,
  }));
  return wrap(
    width,
    `${f.svg}<path d="${line}V${zero}H${f.x(pts[0][0]).toFixed(1)}Z" class="fill ${s < 0 ? 'down' : 'up'}"/><path d="${line}" class="line ${s < 0 ? 'down' : 'up'}"/>`,
    `${a.length}번의 손익률을 차례로 더한 값이에요.<br />여러 개가 동시에 진행돼서 계좌 수익률과는 달라요.`,
  );
}
// 실제 이익·손실 크기로 본 본전 승률. 이익이나 손실이 한 번도 없으면 null
function breakEven(net) {
  const up = net.filter((v) => v > 0),
    down = net.filter((v) => v <= 0).map((v) => -v);
  return up.length && down.length ? mean(down) / (mean(up) + mean(down)) : null;
}
function drawWin(a, width) {
  if (a.length < 10) return `<p class="empty">10번이 끝나면 승률 그래프를 그려요 (${a.length}/10).</p>`;
  const n = Math.min(ROLL, Math.ceil(a.length / 2)),
    b = a.slice(n - 1),
    { at, marks } = timeOf(b),
    roll = (g) => b.map((v, i) => [at(v[0]), mean(a.slice(i, i + n).map(g))]),
    win = roll((v) => +(v[1] > 0)),
    need = b.map((v, i) => [at(v[0]), breakEven(a.slice(i, i + n).map((q) => q[1])) ?? 0]),
    f = frameOf(width, [...win, ...need].map((p) => p[1]), marks);
  spots = win.map(([k, v], i) => ({
    x: f.x(k),
    y: f.y(v),
    text: `${md(b[i][0])} ${hm(b[i][0])}, 승률 <b class="${v < need[i][1] ? 'lose' : 'win'}">${pct(v, 0)}</b> 본전 <b>${pct(need[i][1], 0)}</b>`,
  }));
  return wrap(
    width,
    `${f.svg}<path d="${lineOf(need, f.x, f.y)}" class="line need"/><path d="${lineOf(win, f.x, f.y)}" class="line ice"/>`,
    `<span class="key ice"></span>최근 ${n}번 승률 <span class="key need"></span>본전 승률<br />파란 선이 점선 위에 있어야 이익이에요.`,
  );
}
function drawDay(a, width) {
  const D = new Map();
  for (const [t, net] of a) {
    const k = new Date(t).toDateString(),
      d = D.get(k) || { t, net: 0, n: 0 };
    d.net += net;
    d.n++;
    D.set(k, d);
  }
  const day = [...D.values()].slice(-14),
    n = Math.max(7, day.length),
    mid = (i) => (i + 0.5) / n,
    every = Math.ceil(day.length / 5),
    f = frameOf(
      width,
      [0, ...day.map((d) => d.net)],
      day.map((d, i) => [mid(i), md(d.t)]).filter((_, i) => (day.length - 1 - i) % every === 0),
    ),
    w = ((f.x(1) - f.x(0)) / n) * 0.7,
    zero = f.y(0);
  spots = day.map((d, i) => ({
    x: f.x(mid(i)),
    y: f.y(d.net),
    text: `${md(d.t)}, ${d.n}번 <b class="${d.net < 0 ? 'lose' : 'win'}">${signed(d.net)}</b>`,
  }));
  return wrap(
    width,
    f.svg +
      day
        .map(
          (d, i) =>
            `<rect x="${(f.x(mid(i)) - w / 2).toFixed(1)}" y="${Math.min(f.y(d.net), zero).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1, Math.abs(f.y(d.net) - zero)).toFixed(1)}" class="${d.net < 0 ? 'down' : 'up'}"/>`,
        )
        .join(''),
    `최근 ${day.length}일 중 ${day.filter((d) => d.net > 0).length}일이 플러스예요.<br />막대는 그날 끝난 손익률의 합이에요.`,
  );
}
// 짚은 곳(없으면 마지막)의 값을 위에 보여줌
function pointChart(px) {
  if (!$('#plot') || !spots.length) return;
  const s = px == null ? spots.at(-1) : spots.reduce((m, v) => (Math.abs(v.x - px) < Math.abs(m.x - px) ? v : m));
  set('#readout', s.text);
  $('#hair').setAttribute('d', px == null ? '' : `M${s.x} ${BOX.top}V${BOX.high - BOX.bottom}`);
  $('#dot').setAttribute('cx', s.x);
  $('#dot').setAttribute('cy', s.y);
}
let chartHtml = '';
function drawChart(a) {
  const width = Math.max(260, $('#chart').clientWidth || 334),
    html = { sum: drawSum, win: drawWin, day: drawDay }[chartOn](a, width);
  if (html === chartHtml && $('#chart').firstChild) return; // 짚고 있는 동안 다시 그리지 않음
  chartHtml = html;
  $('#chart').innerHTML = html;
  const p = $('#plot');
  if (!p) return;
  const at = (e) => pointChart(e.clientX - p.getBoundingClientRect().left);
  p.onpointerdown = p.onpointermove = (e) => (e.type === 'pointerdown' || e.buttons || e.pressure || e.pointerType === 'mouse' ? at(e) : 0);
  p.onpointerleave = p.onpointercancel = () => pointChart();
  pointChart();
}
