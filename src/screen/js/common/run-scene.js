// 장면 돌리기: 데이터와 상관없이 항상 움직임. 보이는 장면만 초당 20번 그림. 화면을 끄거나 다른 탭이면 쉼
const scenes = [];
function runScene(id, height, draw) {
  scenes.push({ el: $(id), height, draw });
}
let sceneAt = 0;
function playScene(ms) {
  requestAnimationFrame(playScene);
  if (document.hidden || ms - sceneAt < 50) return;
  sceneAt = ms;
  for (const s of scenes) {
    const w = Math.round(s.el.clientWidth / 2);
    if (!w) continue; // 숨은 탭
    const b = s.el.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) continue;
    if (s.el.width !== w) Object.assign(s.el, { width: w, height: s.height });
    const c = s.el.getContext('2d');
    c.imageSmoothingEnabled = false;
    try {
      s.draw(c, w, s.height, ms / 1000);
    } catch (e) {
      console.error(e); // 한 장면이 잘못돼도 다른 장면은 계속 움직임
    }
  }
}
