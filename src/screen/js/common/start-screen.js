// 처음 실행과 탭 전환
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const set = (q, h) => {
  const n = $(q);
  if (n.innerHTML !== h) n.innerHTML = h;
};
const countBox = (a) => a.map((x) => `<div><b>${x[1]}</b><span>${x[0]}</span></div>`).join('');
let last = null; // 마지막으로 받은 서버 상태
function render() {
  if (!last) return;
  const live = last.now - last.ts < 900000;
  set('#state', last.msg || (live ? '실행 중' : '시세 기다리는 중'));
}
const clk = () => ($('#clock').textContent = new Date().toTimeString().slice(0, 8));
function openTab(id) {
  $$('nav button').forEach((x) => x.classList.toggle('on', x.dataset.t === id));
  $$('section').forEach((s) => (s.hidden = s.id !== id));
  scrollTo(0, 0);
}
$$('nav button').forEach((b) => (b.onclick = () => openTab(b.dataset.t)));
function startScreen() {
  // 카드 위 슬러시 무늬와 길을 걷는 마스코트는 도트 그림을 그려서 씀
  const css = document.documentElement.style;
  css.setProperty('--cap', `url(${drawCap()})`);
  [0, 1, 2].forEach((leg) => {
    const k = canvasOf(14, 18);
    drawMascot(k.getContext('2d'), 0, 0, { leg });
    css.setProperty('--walk' + leg, `url(${k.toDataURL()})`);
  });
  requestAnimationFrame(playScene);
  clk();
  setInterval(clk, 1000);
  if (!window.PAPER_REMOTE) return showError('이 화면은 서버 주소로 열어야 해요.');
  poll();
  setInterval(poll, 10000);
}
