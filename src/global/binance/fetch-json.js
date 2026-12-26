// 공통 조회: 실패하면 3번까지 다시 시도, 요청 제한에 걸리면 1분 쉼
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchJson(url) {
  let err;
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (r.status === 418 || r.status === 429) await wait(60000);
      if (!r.ok) throw Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      err = e;
      await wait(1500);
    }
  }
  throw err;
}
module.exports = { fetchJson, wait };
