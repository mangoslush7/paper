# 퀀트슬러시

바이낸스 USDT 선물의 공개 시세를 이용하는 웹 앱입니다. AWS 서버에서 24시간 실행하고, 아이폰 브라우저로 접속해 화면을 봅니다.

- 로그인 없이 누구나 조회할 수 있는 **공개 시세만** 사용합니다.
- **주문 기능이 없고, 거래소 API 키도 사용하지 않습니다.**
- 투자를 권유하는 앱이 아닙니다.

## 현재 상태

서버와 화면의 뼈대만 완성된 단계입니다. 종목을 찾는 기준과 매매 방식은 아직 정하지 않았습니다.

| 항목 | 상태 |
|---|---|
| 서버 실행, 비밀번호 로그인 | 동작함 |
| 바이낸스 시세 연결 확인 (5분마다) | 동작함 |
| 탭 3개와 움직이는 장면 | 동작함 |
| 스캐너, 시나리오, 대시보드의 내용 | 없음 (안내 문구만 표시) |
| 수익률·승률·하루별 그래프 | 그리는 코드만 있고 화면에 연결하지 않음 |
| 시세 저장 | 하지 않음 |

## 동작 방식

```
아이폰 ──https(443)──→ Caddy ──→ Node.js 서버(127.0.0.1:8080) ──→ 바이낸스 공개 시세
                                        │
                                        └──→ SQLite(paper.db)
```

1. 서버는 5분마다 바이낸스에서 전체 종목의 최우선 매수·매도 호가를 받아 옵니다. 지금은 연결이 정상인지 확인하는 데만 쓰고, 받은 값은 저장하지 않습니다.
2. 화면은 10초마다 서버의 `/api/state`에서 상태를 받아 표시합니다.
3. 데이터베이스에는 로그인 쿠키를 서명하는 키만 저장합니다.

## 화면

아이폰 세로 화면에 맞춘 한국어 화면입니다. 아래쪽 버튼으로 탭을 바꿉니다.

| 탭 | 장면 |
|---|---|
| 대시보드 | 슬러시 컵 마스코트들이 얼음섬에서 얼음 상자를 나름 |
| 스캐너 | 얼음 상자가 벨트를 타고 검사 문을 지나감 |
| 시나리오 | 얼음 상자가 믹서에 들어가 슬러시 컵으로 나옴 |

아직 표시할 종목이 없으므로 얼음 상자는 비어 있습니다.

대시보드 위쪽의 상태 문구는 다음과 같은 뜻입니다.

| 문구 | 뜻 |
|---|---|
| 연결 중 | 화면을 연 뒤 서버의 첫 응답을 기다리는 중 |
| 준비 중 | 서버가 막 시작되어 첫 시세를 기다리는 중 |
| 실행 중 | 최근 15분 안에 시세를 정상적으로 받음 |
| 시세를 못 받아 다시 시도 중 | 가장 최근의 시세 조회에 실패함 |
| 시세 기다리는 중 | 마지막으로 시세를 받은 지 15분이 지남 |

## 폴더 구조

```
server.js                서버 시작 파일
build.js                 src/ 를 합쳐 index.html 을 만드는 스크립트
index.html               빌드 결과 (직접 고치지 않음)
paper-trade.html         예전 주소를 index.html 로 연결하는 파일 (앱 서버는 사용하지 않음)
apple-touch-icon.png     아이폰 홈 화면 아이콘
install.sh               서버 설치 스크립트
CLAUDE.md                코드를 고칠 때 따르는 규칙
src/
  domain/                판단과 계산
    settings.js          설정값
  global/
    run-process.js       5분마다 시세 연결 확인
    binance/             시세 조회
    database/            테이블 생성, 저장, 조회
    server/              서버 시작, 요청 처리, 로그인
  screen/
    template.html        화면의 뼈대
    css/                 화면 모양
    font/                도트 글꼴
    js/common/           화면 시작, 상태 받기, 장면 실행, 마스코트 그리기
    js/dashboard/        대시보드 장면, 그래프
    js/scanner/          스캐너 장면
    js/scenario/         시나리오 장면
```

## 내 컴퓨터에서 실행하기

Node.js 22(22.13 이상)가 필요합니다. 외부 패키지를 쓰지 않으므로 `npm install`은 하지 않습니다.

```bash
git clone https://github.com/mangoslush7/paper
cd paper
PAPER_PASSWORD=localtest INSECURE=1 node server.js
```

브라우저에서 `http://127.0.0.1:8080`을 열고 위에서 정한 비밀번호로 로그인합니다. `index.html`을 파일로 직접 열면 서버에 연결할 수 없어 안내 화면만 나옵니다.

`src/screen/`이나 `src/domain/settings.js`를 고쳤다면 `node build.js`로 `index.html`을 다시 만든 뒤 서버를 다시 시작합니다.

### 환경 변수

| 이름 | 기본값 | 설명 |
|---|---|---|
| `PAPER_PASSWORD` | 없음 (필수) | 로그인 비밀번호. 8자보다 짧으면 서버가 시작되지 않음 |
| `PORT` | `8080` | 서버 포트 |
| `PAPER_DATA` | `data/` | 데이터베이스 파일을 저장할 폴더 |
| `BINANCE_REST` | `https://fapi.binance.com/fapi/v1` | 시세를 조회할 주소 |
| `INSECURE` | 없음 | 값을 넣으면 https가 아닌 주소에서도 로그인 쿠키를 사용함. 내 컴퓨터에서 확인할 때만 사용 |

## 서버 설치

AWS Lightsail 시드니 리전의 Ubuntu 24.04를 기준으로 합니다.

1. Lightsail에서 인스턴스를 만들 때 시작 스크립트(Launch script)에 다음 한 줄을 넣습니다.

   ```bash
   curl -fsSL https://raw.githubusercontent.com/mangoslush7/paper/main/install.sh | bash
   ```

   이미 만든 서버라면 터미널에서 끝부분의 `bash`를 `sudo bash`로 바꿔 실행합니다.

2. 인스턴스의 네트워킹 탭에서 고정 IP를 연결하고, 방화벽에서 HTTP(80)와 HTTPS(443)를 엽니다.
3. 고정 IP를 연결하면 접속 주소가 바뀌므로, 터미널에서 주소를 다시 설정합니다. 서버를 재부팅해도 됩니다.

   ```bash
   sudo systemctl restart paper-address && sudo systemctl restart caddy
   ```

4. `paper-info`를 실행해 접속 주소와 비밀번호를 확인합니다.

설치 스크립트는 여러 번 실행해도 됩니다. 기존 데이터베이스와 비밀번호는 그대로 유지됩니다.

## 서버 관리

아이폰에서는 Termius로 서버에 접속해 명령어를 실행합니다.

| 명령어 | 하는 일 |
|---|---|
| `paper-info` | 접속 주소, 비밀번호, 바이낸스 연결, 서버 상태, 저장 공간을 보여 줌 |
| `paper-update` | GitHub `main`의 최신 코드를 받아 앱을 다시 시작함 |
| `sudo journalctl -u paper -n 50 --no-pager` | 앱의 최근 기록 50줄을 보여 줌 |

`paper-update`는 앱의 코드만 바꿉니다. `install.sh`가 바뀌었다면 `paper-update`를 실행한 뒤 다음 명령어도 실행해야 합니다.

```bash
sudo bash /opt/paper/install.sh
```

### 비밀번호 바꾸기

1. `sudo nano /etc/paper.env`로 파일을 열어 `PAPER_PASSWORD=` 뒤의 값을 바꿉니다. 영문과 숫자로 8자 이상을 권장합니다.
2. `sudo systemctl restart paper`를 실행합니다.

비밀번호를 바꾸면 로그인되어 있던 모든 기기에서 다시 로그인해야 합니다. 바꾸지 않으면 로그인은 90일 동안 유지됩니다.

### 서버 구성

| 항목 | 위치 또는 값 |
|---|---|
| 앱 코드 | `/opt/paper` |
| 데이터베이스 | `/var/lib/paper/paper.db` |
| 비밀번호 | `/etc/paper.env` |
| Node.js | `/opt/node` |
| 접속 주소 | 공인 IP로 만든 sslip.io 주소 (예: `https://203-0-113-10.sslip.io`) |
| systemd 서비스 | `paper`(앱), `caddy`(https 연결), `paper-address`(부팅할 때 접속 주소 설정) |
| 메모리 | 앱 전체 420MB 제한, Node.js 힙 220MB 제한, 스왑 1GB |

## 문제 해결

| 증상 | 원인과 해결 방법 |
|---|---|
| `paper-info`에 바이낸스가 `막힘`으로 나옴 | 바이낸스가 이 서버의 접속을 거부한 상태입니다(HTTP 403 또는 451). 서버의 지역이 제한 대상인지 확인합니다. |
| 화면에 "서버와 연결이 끊겼어요"가 나옴 | 화면이 서버 상태를 세 번 연속 받지 못한 상태입니다. 인터넷 연결과 Lightsail 인스턴스가 켜져 있는지 확인합니다. 다시 연결되면 저절로 사라집니다. |
| 로그인할 때 "시도가 너무 많아요"가 나옴 | 10분 동안 비밀번호를 10번 틀린 상태입니다. 맞는 비밀번호도 받지 않으므로 10분 뒤에 다시 시도합니다. |
| 고정 IP를 바꾼 뒤 접속되지 않음 | 접속 주소도 바뀝니다. [서버 설치](#서버-설치)의 3번 명령어를 실행한 뒤 `paper-info`에서 새 주소를 확인합니다. |
| `paper-update`가 `Not possible to fast-forward`로 멈춤 | GitHub의 커밋 이력이 새로 만들어져 서버의 이력과 이어지지 않는 상태입니다. 아래 명령어로 서버의 코드를 `main`과 똑같이 맞춥니다. 데이터베이스와 비밀번호는 바뀌지 않습니다. |

```bash
sudo git -C /opt/paper fetch origin main
sudo git -C /opt/paper reset --hard origin/main
sudo systemctl restart paper
```

## 글꼴

화면의 도트 글꼴은 갈무리체(Galmuri11, Galmuri7)이며 SIL Open Font License 1.1을 따릅니다. 라이선스 전문은 [src/screen/font/LICENSE.txt](src/screen/font/LICENSE.txt)에 있습니다.
