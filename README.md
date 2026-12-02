# 14 Deploy — 예제

LLM 덱의 Umbrella Check(umbrella-advice)를 배포용으로 고친 것. 앱 코드(`server.js`, `llm.js`, `advice.js`, `openMeteo.js`, `public/`)는 LLM 덱 예제와 같고, 바뀐 것은 아래 세 가지뿐이다.

| 파일 | 바뀐 점 | 덱 |
|---|---|---|
| `package.json` | `start` 가 `.env` 없이도 뜬다(`--env-file-if-exists`). `engines.node` 추가 | Write It Down in the Repo, Before You Deploy |
| `Dockerfile` | 새로 추가. 6줄 | Reading a Dockerfile |
| `.dockerignore` | 새로 추가. `.env`, `node_modules`, `.git` | Layers and .dockerignore |

## 실행

| 무엇 | 명령 | 인터넷 |
|---|---|---|
| 로컬 실행 | `npm install` → `cp .env.example .env`(키 채우기) → `npm start` → http://localhost:3000 | 필요 |
| 테스트 | `npm test` (9개) | 불필요 |
| 이미지 만들기 | `docker build -t umbrella .` | 처음 한 번 필요(Docker Hub, npm) |
| 컨테이너 실행 | `docker run --env-file .env -p 3000:3000 umbrella` | 필요 |

## 확인한 것 (2026-11-26, Node 22.23.5 로컬, Docker 29.9.3, node:24-slim)

- 예전 `start`(`node --env-file=.env server.js`)를 `.env` 없는 곳에서 실행 → `node: .env: not found`, 종료 코드 9. 새 `start` 는 `.env` 가 없으면 `.env not found. Continuing without it.` 을 찍고 계속한다(`--env-file-if-exists` 는 Node 22.9 이상).
- 환경변수 없이 실행 → `LLM_BASE_URL is not set. Copy .env.example to .env.`, 종료 코드 1. `docker run umbrella`(`--env-file` 없이)도 같은 줄을 찍고 끝난다.
- `express` 가 `package.json` 에 없는 상태로 새로 설치하고 실행 → `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'express' imported from …/server.js`.
- `docker build` 1회차: `[1/5]`~`[5/5]` 모두 실행, `npm ci --omit=dev` 에서 `added 65 packages`. `public/style.css` 만 고치고 다시 빌드하면 `[2/5]`~`[4/5]` 가 `CACHED`, `[5/5] COPY . .` 만 다시 실행.
- `docker run -d --env-file .env -p 3000:3000` 과 `-p 3001:3000` 으로 컨테이너 둘 → `docker ps` 에 둘 다 `Up`. 두 포트 모두 페이지 200.
- 컨테이너 안 `/app` 에 `.env` 없음(`.dockerignore` 가 막음). `node -v` → `v24.22.3`.
- 이미지 크기: `node:24-slim` 디스크 333MB(받는 양 83.7MB), `node:24-alpine` 244MB(62.9MB). `docker history` 로 본 `node:24-slim` 층: Debian bookworm 85.3MB, Node 24.22.3 설치 157MB, Yarn 7.33MB. 우리가 얹은 층: `npm ci` 9.35MB, `COPY . .` 69.6kB.
- 작업용 셸은 프록시 인증서 때문에 `node:24-slim` 위에 인증서 한 장을 얹은 이미지를 같은 이름으로 쓰고 빌드했다. 덱의 빌드 출력에서 `FROM` 줄의 digest 는 생략했다.

## 덱에 넣지 못한 것 (교수님 PC·계정에서 찍을 것)

`../계획.md` 의 "캡처할 것" 목록 참고.
