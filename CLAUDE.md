# 퀀트슬러시 코드 규칙

바이낸스 USDT 선물 공개 시세 기반 앱. 지금은 화면과 서버만 있고 스캐너와 매매 방식은 비어 있다. 주문 기능과 거래소 API 키는 넣지 않는다.

## 1. 폴더 = 기능

| 폴더 | 맡는 일 | 하면 안 되는 일 |
|---|---|---|
| `src/domain/` | 판단과 계산 | 통신, DB, 화면, 현재 시각 직접 읽기 |
| `src/global/` | 실행 순서, 시세 조회, 저장, 서버 | 매매 판단 |
| `src/screen/` | 서버가 준 값을 보여주기 | 판단, 저장 |

- `domain` 안은 **프로세스 단계마다 폴더 하나** (지금은 단계 없음)
- `global` 안은 **바깥 연결 대상마다 폴더 하나**: `binance/`, `database/`, `server/`
- `screen/js` 안은 **탭마다 폴더 하나**, 같이 쓰는 것은 `common/`
- 폴더 이름은 영어 소문자 한 단어, 명사

## 2. 불러오는 방향

```
screen ──→ domain/settings.js 만
global ──→ domain
domain ──→ domain
```

- `domain`은 `global`과 `screen`을 불러오지 않는다. 그래야 과거 시세로도 같은 코드를 돌릴 수 있다.
- 단계마다 `global/run-<단계>.js`를 하나 두고, `run-process.js`는 순서만 정한다.
- 단계 폴더끼리 직접 부르지 않는다. 결과를 다음 단계에 넘기는 일은 `global`이 한다.
- SQL은 `global/database/`에만 쓴다.
- 숫자 기준값은 `domain/settings.js`에만 둔다.

## 3. 파일 = 동사-대상

영어 소문자, 단어 사이는 `-`. 파일 하나는 일 하나.

| 동사 | 뜻 | 지금 파일 |
|---|---|---|
| `scan` | 단계 전체를 묶는 시작점 | (없음) |
| `filter` | 조건으로 거르기 | (없음) |
| `measure` | 시세로 숫자 재기 | (없음) |
| `find` | 시세에서 찾아내기 | (없음) |
| `build` | 결과물 만들기 | (없음) |
| `compare` | 기존 것과 비교 | (없음) |
| `track` | 시간에 따라 상태 바꾸기 | (없음) |
| `create` / `load` / `save` | DB 테이블 만들기 / 조회 / 저장 | `create-table`, `load-record`, `save-record` |
| `run` / `start` | 계속 돌리기 / 처음 켜기 | `run-process`, `run-scene`, `start-server`, `start-screen` |
| `route` / `authenticate` | 요청 나누기 / 로그인 | `route-request`, `authenticate-user` |
| `fetch` | 밖에서 받아오기 | `fetch-price`, `fetch-json`, `fetch-state` |
| `draw` | 도트 그림과 장면 그리기 | `draw-sprite`, `draw-island`, `draw-factory`, `draw-scan`, `draw-mixer`, `draw-chart` |
| `show` / `format` | 화면에 보여주기 / 표시 형식 | `show-error`, `format-number` |

- 새 파일은 이 표의 동사를 먼저 쓴다. 맞는 게 없을 때만 새 동사를 추가하고 표에 적는다.
- 예외: `settings.js`는 동작이 아니라 값 모음이라 명사로 둔다.

## 4. 파일 안

- 첫 부분에 이 파일이 하는 일을 한국어 주석 한 줄로 쓴다.
- 대표 함수 이름은 파일 이름과 같게 한다: `fetch-price.js` → `fetchPrice`
- 주석과 화면 글자는 한국어. "봉" 대신 "1분 시세", "30분 시세"처럼 쓴다.
- 자세한 메소드 명명 규칙은 **아직 정하지 않음** (프로젝트 주인이 정한다).

## 5. 작업 순서

1. 화면은 `src/screen/`을 고친 뒤 `node build.js`로 `index.html`을 만든다. `index.html`은 직접 고치지 않는다.
2. `main`에 커밋하기 전에 먼저 물어본다.
3. 서버 반영은 주인이 Termius에서 `paper-update`로 한다.
4. 아이폰 세로 화면, 한국어를 유지한다. 색과 질감은 **앱 아이콘(하늘·바다·슬러시 얼음산)**을 따른다. 롱·이익은 민트, 숏·손실은 딸기.
5. 장면은 데이터가 없어도 항상 움직인다. 다만 종목 이름과 숫자는 실제 값만 쓰고, 없으면 빈 얼음으로 그린다.

## 6. 새 단계를 넣을 때

예: 결재(review), 사이저(sizer)

1. `src/domain/<단계>/`를 만들고 계산을 넣는다.
2. `src/global/run-<단계>.js`를 만든다.
3. `run-process.js`에 순서를 추가한다.
4. 화면이 필요하면 `src/screen/js/<단계>/show-<단계>.js`를 만들고 `build.js`의 목록에 넣는다.
