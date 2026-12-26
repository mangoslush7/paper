# paper

바이낸스 USDT 선물 **공개 시세** 기반 앱. 지금은 화면과 서버만 있고, 스캐너와 매매 방식은 비워 둔 상태입니다. 주문 기능과 거래소 API 키는 없습니다. 투자 권유가 아닙니다.

```
index.html           빌드 결과 (직접 고치지 않음)
paper-trade.html     예전 주소 → index.html
server.js            main entry
build.js             src/ → index.html (node build.js)
install.sh           서버 설치
src/
  domain/            핵심 로직 (통신·저장·화면을 모름)
    settings.js      모든 설정값
  global/
    run-process.js   5분마다 시세 연결 확인. 단계가 생기면 여기서 이어줌
    binance/         시세 조회
    database/        테이블, 저장, 조회 (SQL은 여기에만)
    server/          서버 시작, 요청 처리, 로그인
  screen/
    template.html, css/
    font/                          도트 글꼴 (갈무리체, OFL 1.1)
    js/common, dashboard, scanner, scenario   탭별 화면 코드
```

이름과 폴더 규칙은 [CLAUDE.md](CLAUDE.md)에 있습니다.

## 서버 설치

AWS Lightsail 서울 · Ubuntu 24.04 · 시작 스크립트(Launch script)에 붙여넣기:

```
curl -fsSL https://raw.githubusercontent.com/mangoslush7/paper/main/install.sh | bash
```

네트워킹 탭에서 고정 IP를 연결하고 **HTTPS(443)** 를 열어야 합니다. 터미널에서 `paper-info`를 치면 주소와 비밀번호가 나오고, `paper-update`는 최신 코드로 바꿉니다.
