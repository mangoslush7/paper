// 서버 연결 실패 화면. 응답이 돌아오면 자동으로 사라짐
function showError(why) {
  document.body.classList.toggle('err', !!why);
  $('#errPage').hidden = !why;
  if (why) set('#why', why);
}
$('#retry').onclick = () => (window.PAPER_REMOTE ? poll() : location.reload());
