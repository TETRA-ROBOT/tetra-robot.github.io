# TETRA 소개 페이지 · 브라우저 데모

TETRA 로봇 소개 페이지와, 서버·로봇 없이 브라우저에서 도는 관리 화면 데모 두 개를 GitHub Pages 로 올리는 저장소입니다.

| 경로 | 내용 | 원본 |
|---|---|---|
| `/` | 소개 페이지 (모델 3D 보기, 실제 주행, 라인업 사양 비교, 현장, 소프트웨어, 데모, 연혁·수상, 고객 지원, 문의) | `site/index.html` |
| `/single/` | 싱글관제(로봇 1대) 데모 | TetraSingleManagement `tetra-single-ui` + 그 안의 `mock/` |
| `/fleet/` | 멀티관제(여러 대) 데모 | TetraFleetManagement `tetra-fleet-ui` + `demos/fleet/mock/` |

소개 페이지의 사양은 2026년 11월 TETRA 시리즈 카탈로그 기준이고, 사진(`site/assets/img/`)은 `scripts/build_catalog_images.py` 가 카탈로그 PDF·tetra_integration 의 주행 영상·회사 로고에서 만듭니다(원본 자료는 저장소 밖에 있어 손으로 돌림). 색은 TETRA CI(블랙 + 와인레드)와 휴림에이텍 CI(그린·옐로)를 따릅니다.

소개 페이지의 **AI에게 질문하기** 버튼은 안내 전문 `site/llms-full.txt` 를 읽고 답하라는 질문을 채워 Claude·ChatGPT 를 엽니다. 이 파일은 손으로 쓴 것이므로 소개 페이지의 사양·기능·문의처를 고치면 함께 고치세요.

데모는 아무 아이디·비밀번호로 로그인합니다. 데이터는 브라우저 메모리에만 있고 새로고침하면 처음으로 돌아갑니다.

## 어떻게 동작하나

원본 저장소 코드는 고치지 않고, 빌드할 때 앞단만 바꿔 끼웁니다.

- **싱글관제** (`demos/single/`): 원본 `npm run dev:mock` 이 개발 서버에서 쓰던 `mock/`(REST 응답·소켓 텔레메트리)을 브라우저 안에서 돌립니다. axios 어댑터, `fetch`·`<img>`·`<audio>` 주소 바꾸기, 메모리 안의 socket.io 서버·클라이언트, Node 모듈(`fs` 등) 대체품으로 붙입니다.
- **멀티관제** (`demos/fleet/`): 원본에 목업이 없어서 브라우저 안의 가짜 관제 서버(`demos/fleet/mock/`)를 새로 만들었습니다. 창고 지도, 로봇 4대(M·H·S·MH), 미션 배정·진행, 비상정지·운행 재개, 자동 충전, 알림, 시뮬레이터(저장된 시나리오 1개)가 돌아갑니다. 경로 찾기·미션 계획·통계·시뮬레이션 보고서는 `tetra-fleet-api/src/lib/` 의 실제 코드를 그대로 가져다 씁니다. `vue-router` 는 해시 방식으로 바꿔 끼워 어느 하위 경로에서도 열립니다.
- **같은 현장** (`demos/shared/`): 두 데모가 같은 창고 지도(`floorplan.ts`)·장소·구역·로봇 명단(`world.ts`)·통로 그래프(`aisles.ts`)를 씁니다. 싱글관제 데모는 원본 목업의 사무실 지도·위치·가상벽·속도지정구간·경로 그래프·로봇 모델을 앱이 뜨기 전에 이 현장으로 바꿔 끼우고(`demos/single/world/`, 원본 파일은 그대로), 로봇은 원을 도는 대신 통로를 따라 장소를 돌며 배터리가 낮으면 충전하러 갑니다. 바꿔 끼울 자리를 못 찾으면 바로 오류를 내서 확인 시험이 실패합니다.
- **로봇 화면 열기**: 멀티관제 데모에서 로봇 → "로봇 화면 열기 (싱글관제)"를 누르면 새 탭에 `single/?robot=<번호>` 가 열립니다. 멀티관제 탭이 BroadcastChannel(`tetra-demo-fleet`)로 0.2초마다 보내는 그 로봇의 위치·배터리를 따라 보여 주고(데모 안내 상자에 표시), 3초 넘게 소식이 없으면 혼자 일하기로 돌아갑니다. 싱글관제 탭에서 보낸 명령 가운데 비상정지(걸기·풀기)만 멀티관제의 같은 로봇에 반영됩니다. 풀어도 멈춘 미션은 멀티관제에서 [운행 재개]를 눌러야 이어집니다.
- **데모 안내 상자** (`demos/shared/demo-bar.ts`): 로그인 화면에는 아무 글자나 넣으면 된다는 안내를, 들어온 뒤에는 왼쪽 상태 창 맨 아래에 해 볼 일 3가지를 보입니다. 첫 화면이 아니거나 화면이 좁으면 작은 [데모] 단추로 접힙니다. 원본 화면의 버튼을 가리면 확인 시험이 멈춥니다.
- **정상으로 시작**: 싱글관제 원본 목업은 화면을 시험하려고 센서 끊김·와이파이 끊김·ROS 도메인 겹침 오류를 늘 띄웁니다. 데모에서는 이를 정상 값으로 바꾸고, 비상정지를 눌렀을 때만 오류를 보입니다(`demos/single/world/drive.ts`).
- 데모에서 안 되는 것: 실제 로봇이 필요한 기능(지도 보내기, 와이파이, 카메라(멀티관제), AI 연결, 백업·업데이트 등)은 "데모에서는 쓸 수 없음"으로 답합니다. 교통 구역·길 그래프는 만들 수 있지만 움직임에 반영되지 않습니다.

## 원본이 바뀌었을 때 (데모 갱신)

데모가 어느 원본 판으로 빌드됐는지는 `demos/sources.lock.json` 에 남고, 소개 페이지 데모 카드에는 배포판 번호나 날짜로 보입니다(`site/versions.json`).

| 파일 | 역할 |
|---|---|
| `demos/sources.json` | 따라갈 원본 판. `latest` = 가장 높은 배포판 태그(`v26.11.2` 같은), 또는 브랜치·태그 이름 |
| `demos/sources.lock.json` | 마지막으로 빌드한 판 (태그·커밋·날짜, `demo` 는 이 저장소 `demos/` 코드의 지문) |
| `scripts/update_demos.sh` | 원본 받기 → 빌드 → 확인 시험 → 판 기록 |
| `scripts/smoke_test.cjs` | 확인 시험: 하위 경로로 띄워 두 데모에 로그인하고, 페이지 오류·실패한 요청이 없는지 봄. 싱글관제는 오류 없이 시작하는지와 비상정지로 로봇이 멈추는지, 멀티관제는 메뉴를 모두 눌러 화면이 깨지지 않는지도 봄 |
| `scripts/label_overlap_check.cjs` | 확인 시험: 두 데모의 2D 지도(1440×900)에서 장소·구역·서 있는 로봇 이름표가 서로 겹치지 않는지 봄. 겹치면 `demos/shared/world.ts` 의 자리를 고침 |
| `scripts/fleet_single_sync_check.cjs` | 확인 시험: 멀티관제 → 로봇 화면 열기 → 싱글관제 탭이 그 로봇을 따라 하는지, 싱글관제 탭의 비상정지가 멀티관제 로봇을 세우는지, 멀티관제 탭을 닫거나 바로 열면 혼자 움직이는지 봄 |

지금은 둘 다 `main` 을 따릅니다. 싱글관제는 버튼 이름(정지 풀기)과 화면 용어를 고친 판이 아직 배포판으로 나오지 않았기 때문이고, 다음 배포판(v26.12.1 다음)이 나오면 `sources.json` 의 `single.ref` 를 `latest` 로 되돌리세요. 멀티관제는 배포판 태그(`v26.11.3` 등)가 `main` 보다 한참 늦게 나오기 때문이며, 태그가 `main` 을 따라잡으면 `sources.json` 의 `fleet.ref` 를 `latest` 로 바꾸세요.

### 자동 갱신 (GitHub Actions)

`.github/workflows/update-demos.yml` 이 매일 06:17 에 원본의 새 판을 확인합니다. 원본이나 이 저장소의 `demos/` 코드가 바뀌었으면 다시 빌드하고 확인 시험을 통과한 경우에만 커밋·배포합니다. 시험이 실패하면 사이트는 그대로이고, 실패 메일과 화면 캡처(`smoke-shots`)가 남습니다. 원본 API 가 바뀌어 데모의 가짜 서버(`demos/*/mock`, 싱글관제는 원본 `mock/`)를 맞춰야 할 때가 이 경우입니다.

켜려면 비밀값 하나가 필요합니다.

1. GitHub → Settings → Developer settings → **Fine-grained personal access tokens** → Generate new token
   - Resource owner: `TETRA-ROBOT`
   - Repository access: `TetraSingleManagement`, `TetraFleetManagement` 만
   - Permissions: **Contents: Read-only** 만
2. 이 저장소 Settings → Secrets and variables → Actions → New repository secret → 이름 `UPSTREAM_TOKEN`

조직이 fine-grained 토큰 승인을 요구하면 조직 관리자가 승인해야 합니다. 비밀값이 없으면 워크플로는 경고만 남기고 아무것도 하지 않습니다.

바로 갱신하려면 Actions → **Update demos** → Run workflow. 한쪽만(`single`/`fleet`) 또는 다른 판(`v26.11.2`, `main`)을 골라 돌릴 수 있습니다. 원본 저장소에서 배포판을 낼 때 이 저장소로 `repository_dispatch`(종류 `upstream-updated`)를 보내면 그때 바로 갱신됩니다(선택).

### 내 PC 에서 갱신

GitHub 에 로그인된 PC(두 비공개 저장소를 읽을 수 있어야 함)에서:

```bash
./scripts/update_demos.sh                 # 두 데모 모두
./scripts/update_demos.sh --only fleet    # 멀티관제만
./scripts/update_demos.sh --ref main      # 이번만 다른 판
git add -A && git commit -m "데모 갱신" && git push
```

원본은 `.upstream/` 에 받습니다(git 에 넣지 않음). 확인 시험에는 Playwright 가 필요합니다: `npm ci && npx playwright install chromium`.

로컬에서 보기:

```bash
cd site && python3 -m http.server 8000   # http://localhost:8000/
```

## 공개하면 안 되는 값

원본 화면 코드에는 로봇·관제의 공장 기본 비밀번호가 박혀 있습니다. 빌드할 때 `demos/shared/redact-plugin.ts` 가 이런 값을 `demo-password` 로 바꾸고, `scripts/secret_scan.cjs` 가 `site/` 에 남아 있으면 갱신·배포를 멈춥니다. 막을 값은 값이 아니라 SHA-256 해시로만 `scripts/lib/secrets.cjs` 에 둡니다(값을 적으면 그것이 또 공개되므로). 새 값을 막으려면 `printf '%s' '<값>' | sha256sum` 결과를 더하세요.

## 배포

`main` 에 push 하면 `.github/workflows/pages.yml` 이 `site/` 를 GitHub Pages 로 올립니다(저장소 Settings → Pages → Source 를 **GitHub Actions** 로). 자동 갱신은 커밋 뒤 이 워크플로를 직접 부릅니다.

> 주의: Pages 에 올린 데모는 누구나 내려받을 수 있는 빌드된 화면 코드(JS)입니다. 서버 코드·비밀값은 들어가지 않지만, 화면 코드와 `tetra-fleet-api/src/lib` 의 일부 로직이 공개됩니다.
