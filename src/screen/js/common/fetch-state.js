// 10초마다 서버 상태를 받아 표시
let miss = 0,
  busy = false;
async function poll() {
  if (busy) return;
  busy = true;
  try {
    const r = await fetch('/api/state', { signal: AbortSignal.timeout(10000) });
    if (r.status === 401) {
      location = '/login';
      return;
    }
    if (!r.ok) throw Error();
    last = await r.json();
    miss = 0;
    showError('');
    render();
  } catch {
    if (++miss >= 3) showError('인터넷 연결을 확인하거나, AWS에서 서버가 켜져 있는지 확인해 주세요.');
  } finally {
    busy = false;
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && window.PAPER_REMOTE) poll();
});
