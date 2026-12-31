# MOTF MAGAZINE — ISSUE 01 · ARCHIVE  (v3 — 가독성 · 레이아웃 전면 수정)

안무팀 **MOTF**의 공식 인스타그램 **[@motfmag](https://www.instagram.com/motfmag/)** 공개 게시물 **24편**을
하얀 스튜디오 책상 위에 놓인 **3D 종이 매거진**으로 담은 **인터랙티브 온라인 잡지**입니다.
100% 정적 파일(HTML · CSS · JS)이라 **GitHub Pages**에 그대로 올리면 바로 동작합니다.

- 배포 주소: **https://sun-dev-120.github.io/motfmag/** (저장소 `sun-dev-120/motfmag`)
- 외부 CDN·외부 이미지 의존 없음. 게시물 이미지 · 로고 · 폰트(Noto Serif/Sans/Mono CJK KR 서브셋) 모두 로컬 포함.
- `file://` 로 `index.html` 을 직접 열어도 동작 (`data/data.js` 병행 로드 + 폰트 data URI 내장).

---

## v3에서 바뀐 것 (v2 피드백 반영)

v2의 "별로였던" 지점을 원칙으로 삼아 레이아웃·타이포를 전면 다시 짰습니다.

| v2 문제 | v3 수정 |
|---|---|
| 메인 사진·제목이 **책 접힘선(gutter)을 가로질러** 척추 그림자에 두 동강 | 스프레드를 **왼쪽 페이지(580px) · 오른쪽 페이지(580px) 완전 독립**으로 렌더. 어떤 사진·제목·본문·선도 중앙선을 넘지 않음. 양쪽 안쪽 여백 **52px** 확보. 접힘선에는 1px 헤어라인만. |
| 한 게시물 사진을 다른 크롭으로 **한 스프레드에 2~3번 중복** (`assets/details/` 크롭) | **스프레드당 대표 사진 정확히 1장**. 크롭 파일(`assets/details/`) 사용 중단 — 원본 비율 그대로(`max-width/height:100%`, `object-fit` 크롭 없음)이라 머리·인물·이미지 속 문구가 잘리지 않음. |
| 작고 얇은 글씨, 좁은 2단, 어색한 `M OTF` 드롭캡, 흩어진 연한 숫자 워터마크 | **드롭캡·워터마크 제거.** 텍스트 페이지는 **여유로운 단일 읽기 컬럼** — ① 메타 라인 ② 큰 세리프 제목 ③ 리드 ④ 아티스트·크레딧·오디오 요약 바 ⑤ 본문 캡션 ⑥ 해시태그 칩 + `인스타그램 원문 보기 ↗` 버튼. |
| 본문 글씨가 화면에서 12px 안팎 | 본문 기본 **16.6px(디자인 기준)**, 짧은 글은 자동으로 **17.6px / 행간 1.84**, 긴 글은 15.9 → 15.3px 로 자동 밀도 조절(최소 14.8px 이상 유지). 1440×900 화면 실측 **최소 14.8px ~ 최대 17.1px, 행간 1.72~1.84**. 넘치면 `.tbody` 내부 스크롤로 절대 잘리지 않게. |
| 가운데 척추 그림자가 너무 짙고 어두움 | 접힘 음영을 **각 페이지 안쪽 끝 42px, 최대 10%** 로 아주 연하게. 페이지는 평평·직선(곡률 clip-path 제거) — 활짝 편 아트북처럼 밝고 선명. |
| 상·하단 UI·버튼 대비·정돈감 아쉬움 | 상단: `MOTF 로고 + MAGAZINE` / `현재 보기 · 목차 · @motfmag ↗`. 하단 바: `목차 · ← 이전 · 현재 쪽 / 전체 쪽 · 다음 → · 표지로` (13px 굵게, 44px 이상 터치 영역). 좌우 화살표 버튼은 읽는 동안 항상 보이게. |
| 목차 2단이 빽빽 | **24편 단일 컬럼 목차** — 번호·제목(13.4px, 한 줄)·SLIDE/REEL·쪽번호 4열 정렬, 행 높이 균등 배분. |
| 닫힌 표지에 세로 미니 텍스트·바코드·과한 장식 | **아이보리 표지 + MOTF 로고 + ISSUE 정보 + 원본 비율 커버 화보(크롭 없음) + `COVER STORY — NO.01` / `CLICK TO OPEN →`** 만 남긴 미니멀 표지. 3D 기울기·종이 두께·책상 그림자는 유지. |
| REEL 7편 | 다크 차콜 **양면 독립 페이지** (사진 페이지 = 9:16 클립, 텍스트 페이지 = 아이보리 글씨). 9:16 원본 비율 그대로, 접힘선 침범 없음. |

### 스프레드 규칙 (24편)

- **한 페이지 = 사진 전용 / 반대 페이지 = 텍스트 전용**, 홀수 NO.는 사진이 왼쪽, 짝수 NO.는 사진이 오른쪽 (리듬감 있는 교차).
- 사진 페이지: 원본 비율(4:5 슬라이드 · 9:16 릴) 그대로 중앙 배치 + 아래 캡션(`NO.xx — 아티스트` / 날짜) + 쪽번호.
- 텍스트 페이지:
  1. 메타 라인 `NO.05 · CHOREOGRAPHY REVIEW · SLIDE · 2026.11.19`
  2. 제목 (세리프 700, 가장 긴 줄 기준 27~42px 자동)
  3. 리드 (캡션 도입 문장)
  4. 요약 바 — `ARTIST` / `CREDIT` / `AUDIO`(REEL만)
  5. 본문 캡션 — 단일 컬럼, 원문 캡션 발췌(리드와 겹치는 문장은 정리, 크레딧 중복은 요약 바로 대체). NO.01·14·18·24의 인덱스(디스코그래피·연혁·무대 목록)는 본문 아래 목록으로.
  6. 해시태그 칩 + **`인스타그램 원문 보기 ↗`** (실제 @motfmag 게시물 URL)
- 본문 표시 텍스트에서는 이모지만 걷어냈습니다(단어·문장·@핸들은 원문 그대로) — 활자 중심의 깔끔한 지면과 기기별 이모지 폰트 차이 제거.

### 3D 책 형태 (v2 유지 + 정리)

- **닫힌 3D 표지**: `perspective(1900px) rotateY(-11deg) rotateX(3.4deg)` 원근 + 책등 홈 + 종이 시트 스택 + 커버 셰런(호버 시 살짝 들림). 표지 클릭(또는 `→`, 하단 `다음 →`)으로 열기.
- **열림**: leaf(앞면=표지, 뒷면=스프레드 1 왼쪽 면)가 책등을 축으로 `rotateY(0 → -180°)` 0.8초 회전.
- **페이지 넘김**: 앞으로 넘기면 leaf 앞면=현재 오른쪽 면 · 뒷면=다음 왼쪽 면이 회전(배경은 좌/우 하이브리드), 뒤로 넘길 때는 역방향.
- **종이 두께(페이지 스택)**: 좌·우 바깥 14장, 아래쪽 14장 시트. **책상 그림자**: 앰비언트 + 좌·우 컨택트 + 타이트.
- **조작**: 표지 클릭 · 페이지 좌/우 클릭(본문 `.tbody` 클릭은 넘김 없음 — 읽기·스크롤용) · `←` `→` / `Space` / `PageUp` `PageDown` / `Esc`·`Home` · 하단 바 버튼 · 좌우 엣지 화살표 · 목차 항목 클릭 점프 · 상단 `목차`.
- **모바일(≤ 820px)**: 한 장씩 넘기는 27페이지 뷰(표지·목차·게시물 24·판권), 좌우 스와이프, 버튼, 표지 탭→목차, 목차 항목 탭 점프. 본문 15.6px / 행간 1.78, 가로 스크롤 0.

---

## 1. 수록 데이터 (@motfmag 실제 공개 게시물 24편 — 원본 데이터 변경 없음)

- 수집일: 2026-12-30 · 출처: `https://www.instagram.com/motfmag/` (로그인 없이 열람 가능한 공개 범위)
- 범위: 프로필 그리드에 공개된 **24편 전부** (2025.12.28 – 2026.11.24).
- `data/posts.json` · `data/data.js` · `assets/posts/01..24.jpg` 는 **v1/v2와 동일한 원본 그대로** (수정·삭제 없음).
- 이미지: `1080×1350` 15편, `1440×1800` 1편(NO.06), `512×640` 1편(NO.18), REEL 7편은 공개 클립 커버 `360×640`.
  - v2의 파생 크롭 `assets/details/*.jpg` 는 **v3에서 사용하지 않으며 배포 ZIP에도 넣지 않습니다**.
- 제목/리드/아티스트/크레딧: 각 게시물 캡션의 실제 문구에서 편집. 날짜·수치·아티스트명은 실제 값.
- 브랜드 리뉴얼 관련 미공개 정보(`2027.01.01`, `M[ ] OF THE FUTURE` 등)는 일절 넣지 않았습니다 (검증 스크립트로 미검출 확인).

### 수록 목록

| NO. | 게시일 | 유형 | v3 배치 (사진 쪽) | 제목 | 아티스트 |
|---|---|---|---|---|---|
| 01 | 2026-09-04 | SLIDE | 사진 왼쪽 | 안무가 없어도, 퍼포먼스는 존재합니다 (COVER STORY) | DEAN · Jiselle · 문수진 · SURAN · TABBER · MISO · CAELAN MORIARTY · INTERSCTION |
| 02 | 2026-08-21 | SLIDE | 사진 오른쪽 | WayV ‘Vision Wings’ 안무 리뷰 | WayV |
| 03 | 2026-08-13 | REEL | 사진 왼쪽 (다크) | Stray Kids ‘SLASH’ 안무 시안 | Stray Kids |
| 04 | 2026-11-24 | SLIDE | 사진 오른쪽 | KickFlip ‘Kick Off The Wall’ | KickFlip |
| 05 | 2026-11-19 | SLIDE | 사진 왼쪽 | ALL(H)OURS ‘DANG DANG’ | ALL(H)OURS |
| 06 | 2026-10-30 | SLIDE | 사진 오른쪽 | Stray Kids ‘THIS & THAT’ | Stray Kids |
| 07 | 2026-10-15 | REEL | 사진 오른쪽 (다크) | STEEZY — Dancer Breakdown 인터뷰 | STEEZY Studio |
| 08 | 2026-10-01 | SLIDE | 사진 왼쪽 | ONE PACT ‘U so Hot’ | ONE PACT |
| 09 | 2026-08-11 | REEL | 사진 오른쪽 (다크) | RIIZE ‘KILL SHOT’ 안무 레슨 | RIIZE |
| 10 | 2026-08-06 | REEL | 사진 왼쪽 (다크) | ME:I ‘花咲く道 (Flower Road)’ | ME:I |
| 11 | 2026-07-25 | REEL | 사진 오른쪽 (다크) | AHOF ‘RUN TO YOU’ 안무 시안 | AHOF |
| 12 | 2026-07-17 | REEL | 사진 왼쪽 (다크) | AHOF ‘피노키오는 거짓말을 싫어해’ | AHOF |
| 13 | 2026-06-11 | REEL | 사진 오른쪽 (다크) | Kep1er ‘KILLA (Face the other me)’ | Kep1er |
| 14 | 2026-06-02 | SLIDE | 사진 왼쪽 | DKZ × MOTF PERFORMANCE ARCHIVE | DKZ |
| 15 | 2026-04-30 | SLIDE | 사진 오른쪽 | TWS ‘HOT BLUE SHOES’ | TWS |
| 16 | 2026-03-25 | SLIDE | 사진 왼쪽 | ‘팀 종현’이 돌아왔습니다 | 김종현 (Kim Jonghyeon) |
| 17 | 2026-02-27 | SLIDE | 사진 오른쪽 | PIXY 다크 판타지의 기록 | PIXY |
| 18 | 2026-02-06 | SLIDE | 사진 왼쪽 | Stray Kids PERFORMANCE HISTORY | Stray Kids |
| 19 | 2026-01-28 | SLIDE | 사진 오른쪽 | 2026년이 가장 기대되는 그룹, AHOF | AHOF |
| 20 | 2026-01-23 | SLIDE | 사진 왼쪽 | Stray Kids ‘신선놀음(DIVINE)’ 안무 메이킹 | Stray Kids |
| 21 | 2026-01-14 | SLIDE | 사진 오른쪽 | RIIZE ‘잉걸 (Ember to Solar)’ | RIIZE |
| 22 | 2026-01-13 | SLIDE | 사진 왼쪽 | RIIZE 연말 시상식 퍼포먼스 | RIIZE |
| 23 | 2026-01-09 | SLIDE | 사진 오른쪽 | 강승윤 ‘ME(美)’ | 강승윤 |
| 24 | 2025-12-28 | SLIDE | 사진 왼쪽 | 2025, 화제가 된 시상식 퍼포먼스 | Stray Kids · RIIZE · BOYNEXTDOOR · AHOF |

각 게시물의 정확한 원문 URL 은 `data/posts.json` 의 `url` 필드에 있습니다.

---

## 2. 매거진 구성 (총 53쪽 / 26 스프레드)

| 쪽 | 스프레드 | 내용 |
|---|---|---|
| 01 | 표지(닫힘) | 3D 표지 — MOTF 로고, `ISSUE 01 · ARCHIVE / DEC 2025 — NOV 2026`, NO.01 커버 화보(원본 비율 그대로), `COVER STORY — NO.01`, `CLICK TO OPEN →` |
| 02–03 | 1 | **속표지 + Table of CONTENTS** — 좌: 에디토리얼(로고·프로필 문구·발간 소개·IN THIS ISSUE·매스트헤드), 우: 단일 컬럼 목차 24편(번호·제목·SLIDE/REEL·쪽번호) |
| 04–51 | 2–25 | **게시물 24편** — 게시물당 1스프레드(사진 페이지 + 텍스트 페이지), 스프레드당 `인스타그램 원문 보기 ↗` 1개 |
| 52–53 | 26 | **판권(COLOPHON) + 뒷표지** — 발행·수록·공개 범위·이미지·텍스트·계정·링크 / 화이트 로고·아바타·@motfmag·링크 2개·`표지로 닫기` |

---

## 3. 폴더 구조 (배포 ZIP 루트)

```
motf-magazine/
├── index.html                 # 진입점
├── styles.css                 # 책상·3D 책·독립 페이지·표지·페이지 템플릿·모바일
├── app.js                     # 페이지 모델(26 스프레드)·캡션 파싱·템플릿·3D 플립·모바일·키보드
├── README.md
├── data/
│   ├── posts.json             # 24편 데이터 (원본 그대로, 변경 없음)
│   └── data.js                # 같은 데이터를 window.MOTF_DATA 로 (file:// 대응)
└── assets/
    ├── fonts/fonts.css        # MOTF Serif / Sans / Mono = Noto CJK KR 서브셋 woff2 (data URI 내장)
    ├── motf-logo.png / -ink.png / -white.png
    └── posts/01.jpg … 24.jpg, avatar.jpg   # 실제 @motfmag 게시물 대표 이미지(원본 보존)
```

> 개발/검증 스크립트와 원본 수집 메타는 작업 폴더의 `source/` 에 있고, v2에서 쓰던 파생 크롭(`assets/details/`)은 작업 폴더에만 남아 있으며 — 둘 다 **배포 ZIP에 포함되지 않습니다**.
> - `source/make_fonts.py` — 사이트에 쓰인 글자만 서브셋한 woff2 + `fonts.css` 생성
> - `source/shoot.py` — 헤드리스 Chromium 전수 검증(접힘선 침범 감사 포함) + 스크린샷 6장 + `motf-magazine-v3-validation.json`

---

## 4. 로컬 확인

```bash
# 간단히: index.html 더블클릭 (file:// 동작)
# 또는 로컬 서버
python3 -m http.server 8000
# → http://localhost:8000
```

## 5. GitHub Pages 배포 — `sun-dev-120/motfmag` 덮어쓰기

`motf-magazine-v3.zip` 압축을 저장소 루트에 그대로 덮어쓰면 됩니다(상대 경로만 사용 → `https://sun-dev-120.github.io/motfmag/` 그대로 동작).

```bash
git clone https://github.com/sun-dev-120/motfmag.git
cd motfmag
unzip -o /경로/motf-magazine-v3.zip -d .
git add -A
git commit -m "MOTF MAGAZINE v3 — 가독성·레이아웃 전면 수정 (독립 페이지, 사진 크롭 제거)"
git push
```

- 저장소 **Settings → Pages** → *Deploy from a branch* → `main` / `(root)`.
- ZIP에는 `index.html`이 루트에 바로 들어 있고, v2에서 쓰던 `assets/details/` 크롭은 포함되지 않습니다(남아 있어도 무해).

---

## 6. 검증 결과 (2026-12-31, 헤드리스 Chromium)

- 데스크톱 1440×900: **26개 스프레드 전수 감사**
  - **접힘선(gutter) 침범 0건** — 모든 요소가 자기 페이지(580×760) 안에만 존재, 안쪽 여백 최소 **52px**(기준 44px 이상). 페이지 경계 오버플로 0, 블록 겹침 0, 텍스트 가로 클립 0.
  - 콘솔 error/warning **0건**, 깨진 이미지 0, `assets/details/` 요청 0.
  - 게시물 스프레드 24편 각각 **대표 사진 정확히 1장**(데이터의 `image` 와 일치), 렌더 비율 대비 원본 비율 오차 0% (크롭·왜곡 없음).
  - `인스타그램 원문 보기 ↗` 링크: 스프레드당 정확히 1개, 총 **24개 · 중복 0** — 모두 `data/posts.json` 의 실제 게시물 URL 과 일치.
  - 본문 화면 실측 글씨 크기 **최소 14.84px(가장 빽빽한 NO.17) ~ 17.1px**, 행간 **1.72~1.84**.
  - 26개 스프레드 모두 **내부 스크롤 없이** 본문 전체가 들어감(자동 밀도 조절).
  - 동작: 표지 클릭 열기 → 목차 점프 → 다음/이전 버튼 → 좌우 엣지 화살표 → 페이지 좌/우 클릭 → 본문 클릭 시 넘김 없음 → `←`/`→` 키 → 뒷표지 `표지로 닫기` → 다시 열기 → 상단 `목차` 모두 통과.
- 모바일 390×844 (@2x): 27페이지 전수 — 가로 스크롤 0(`scrollWidth 390`), 넘침 0, 깨진 이미지 0, 이미지 비율 유지, 본문 **15.6px / 행간 1.78**, 링크 24개.
  표지 탭→목차, 목차 탭 점프, 버튼, 좌우 스와이프, `표지로 닫기` 통과.
- `file://` 직접 열기: 폰트 3종 로드, 표지 열기 정상, 6개 스프레드 감사 issues 0, 에러 0.
- 금지 문구(`2027.01.01`, `OF THE FUTURE`, `M[ ]`) 미검출.

검증 스크린샷(`/workspace/downloads/`):
`motf-mag-v3-cover.png` · `motf-mag-v3-toc.png` · `motf-mag-v3-spread-01.png` · `motf-mag-v3-spread-05.png` · `motf-mag-v3-spread-reel.png` (모두 1440×900) · `motf-mag-v3-mobile.png` (390×844 @2x = 780×1688)
검증 JSON: `/workspace/downloads/motf-magazine-v3-validation.json`

---

## 7. 크레딧 · 권리

- 모든 게시물·이미지·캡션의 권리는 **@motfmag** 와 원 아티스트에게 있습니다.
- 프로필 문구: `[ MOTF Archive ] Choreography · Process · Movement — Directed by @m__ofthefuture`
- 프로필 링크: `youtube.com/@motfofficial` · `instagram.com/motfmag`
- 폰트: Noto Serif / Sans / Sans Mono CJK KR (SIL Open Font License 1.1) — 사이트에 쓰인 글자만 서브셋.
- MOTF 로고: `motf-logo.png`(원본)의 도형·알파를 그대로 두고 색만 잉크/화이트로 변환한 버전을 사용했습니다.
