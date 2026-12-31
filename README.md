# MOTF MAGAZINE — ISSUE 01 · ARCHIVE  (v2 — 3D BOOK / EDITORIAL)

안무팀 **MOTF**의 공식 인스타그램 **[@motfmag](https://www.instagram.com/motfmag/)** 공개 게시물 **24편**을
하얀 스튜디오 책상 위에 놓인 **3D 종이 매거진**으로 담은 **인터랙티브 온라인 잡지**입니다.
100% 정적 파일(HTML · CSS · JS)이라 **GitHub Pages**에 그대로 올리면 바로 동작합니다.

- **v2 핵심**: 닫힌 **3D 표지**를 클릭하면 실제 종이 책처럼 **곡률 · 종이 두께(페이지 스택) · 책등 그림자 · 접촉 그림자**가 살아 있는
  양면 펼침으로 열리고, 페이지 넘김도 3D `leaf` 회전으로 이어집니다.
- **배경 유지**: v1의 밝은 하얀 스튜디오 책상(`#f5f4f0`~`#eceae4` + 창가 자연광 그라데이션 + 그레인 + 비네트) 그대로.
- **배경/무대**: 표지(닫힘) → 클릭 → 속표지·`Table of CONTENTS` → 게시물 24편 스프레드 → 판권·뒷표지 → `표지로 닫기`.
- **모바일(≤ 820px)**: 한 장씩 넘기는 페이지 뷰, 좌우 스와이프, 가로 스크롤 0, 큼직한 본문(14.6px/1.76).
- 외부 CDN·외부 이미지 의존 없음. 게시물 이미지 · 디테일 크롭 · 로고 · 폰트(Noto Serif/Sans/Mono CJK KR 서브셋) 모두 로컬 포함.
- `file://` 로 `index.html` 을 직접 열어도 동작 (`data/data.js` 병행 로드 + 폰트 data URI 내장).

---

## 1. 수록 데이터 (@motfmag 실제 공개 게시물 24편 — v1 데이터 100% 보존)

- 수집일: 2026-12-30 · 출처: `https://www.instagram.com/motfmag/` (로그인 없이 열람 가능한 공개 범위)
- 범위: 프로필 그리드에 공개된 **24편 전부** (2025.12.28 – 2026.11.24). 그리드 최하단에서 `게시물 더 보기`가 사라지고
  Instagram 로그인 벽이 떠 **거기까지가 비로그인 공개 한계**입니다. 로그인/우회는 하지 않았습니다.
- 수집 항목: 게시물 고유 URL · 게시 유형(SLIDE 17 / REEL 7) · 게시일 · 대표 이미지(로컬 저장) · 캡션 원문 · 오디오(REEL).
- 이미지: 각 게시물 대표 이미지 `assets/posts/01.jpg … 24.jpg` (원본 그대로 보존).
  - `1080×1350` 15편, `1440×1800` 1편(NO.06), REEL 7편은 비로그인 공개 클립 커버 `360×640`,
    NO.18은 공개 커버 `512×640`.
  - **신규 `assets/details/*.jpg`**: 같은 원본에서 잘라낸 **디테일 크롭**(NO.02·05·15·19·23 × 2컷 = 456×340, NO.24 `24_main`).
    한 장뿐인 게시물 사진을 콜라주 레이아웃에서 주 컷 + 디테일 컷으로 다르게 프레이밍하기 위한 파생 파일이며, 원본은 손대지 않았습니다.
- 제목/데크: 각 게시물 **캡션의 실제 문구**(또는 커버 이미지에 인쇄된 문구)에서 편집. 날짜·수치·아티스트명은 실제 값.
- 브랜드 리뉴얼 관련 미공개 정보(`2027.01.01`, `M[ ] OF THE FUTURE` 등)는 일절 넣지 않았습니다.

### 목록 (v2 레이아웃 배정)

| NO. | 게시일 | 유형 | v2 템플릿 | 헤드라인 | 아티스트 |
|---|---|---|---|---|---|
| 01 | 2026-09-04 | SLIDE | ② Editorial Serif (+ Movement Direction 인덱스) | 안무가 없어도, 퍼포먼스는 존재합니다 (COVER STORY) | DEAN · Jiselle · 문수진 · SURAN · TABBER · MISO · CAELAN MORIARTY · INTERSCTION |
| 02 | 2026-08-21 | SLIDE | ① Swiss Collage | WayV ‘Vision Wings’ | WayV |
| 03 | 2026-08-13 | REEL | ⑤ REEL Dark Spread | Stray Kids ‘SLASH’ | Stray Kids |
| 04 | 2026-11-24 | SLIDE | ③ Full-Bleed (사진 좌) | KickFlip ‘Kick Off The Wall’ | KickFlip |
| 05 | 2026-11-19 | SLIDE | ① Swiss Collage | ALL(H)OURS ‘DANG DANG’ | ALL(H)OURS |
| 06 | 2026-10-30 | SLIDE | ③ Full-Bleed (사진 우) | Stray Kids ‘THIS & THAT’ | Stray Kids |
| 07 | 2026-10-15 | REEL | ⑤ REEL Dark Spread (프레임 우) | STEEZY — Dancer Breakdown | STEEZY Studio |
| 08 | 2026-10-01 | SLIDE | ④ Typography Poster | ONE PACT ‘U so Hot’ | ONE PACT |
| 09 | 2026-08-11 | REEL | ⑤ REEL Dark Spread | RIIZE ‘KILL SHOT’ | RIIZE |
| 10 | 2026-08-06 | REEL | ⑤ REEL Dark Spread (프레임 우) | ME:I ‘花咲く道 (Flower Road)’ | ME:I |
| 11 | 2026-07-25 | REEL | ⑤ REEL Dark Spread | AHOF ‘RUN TO YOU’ | AHOF |
| 12 | 2026-07-17 | REEL | ⑤ REEL Dark Spread (프레임 우) | AHOF ‘피노키오는 거짓말을 싫어해’ | AHOF |
| 13 | 2026-06-11 | REEL | ⑤ REEL Dark Spread | Kep1er ‘KILLA’ | Kep1er |
| 14 | 2026-06-02 | SLIDE | ② Editorial Serif (+ Discography 인덱스) | DKZ × MOTF | DKZ |
| 15 | 2026-04-30 | SLIDE | ① Swiss Collage | TWS ‘HOT BLUE SHOES’ | TWS |
| 16 | 2026-03-25 | SLIDE | ③ Full-Bleed (사진 우) | ‘팀 종현’이 돌아왔습니다 | 김종현 (Kim Jonghyeon) |
| 17 | 2026-02-27 | SLIDE | ④ Typography Poster | PIXY — 다크 판타지의 기록 | PIXY |
| 18 | 2026-02-06 | SLIDE | ② Editorial Serif (좌측 2단 Performance History) | Stray Kids PERFORMANCE HISTORY | Stray Kids |
| 19 | 2026-01-28 | SLIDE | ① Swiss Collage | 2026년이 가장 기대되는 그룹, AHOF | AHOF |
| 20 | 2026-01-23 | SLIDE | ③ Full-Bleed (사진 좌) | Stray Kids ‘신선놀음(DIVINE)’ | Stray Kids |
| 21 | 2026-01-14 | SLIDE | ④ Typography Poster | RIIZE ‘잉걸 (Ember to Solar)’ | RIIZE |
| 22 | 2026-01-13 | SLIDE | ② Editorial Serif | RIIZE 연말 시상식 퍼포먼스 | RIIZE |
| 23 | 2026-01-09 | SLIDE | ① Swiss Collage | 강승윤 ‘ME(美)’ | 강승윤 |
| 24 | 2025-12-28 | SLIDE | ② Editorial Serif (+ Stage 인덱스) | 2025, 화제가 된 시상식 퍼포먼스 | Stray Kids · RIIZE · BOYNEXTDOOR · AHOF |

각 게시물의 정확한 원문 URL 은 `data/posts.json` 의 `url` 필드에 있습니다.

---

## 2. 매거진 구성 (총 53쪽 / 26 스프레드)

| 쪽 | 내용 |
|---|---|
| 01 | **3D 표지 (닫힘)** — MOTF 로고 + `MAGAZINE / ISSUE 01 · ARCHIVE / DEC 2025 — NOV 2026` 밴드, NO.01 화보, 커버 스토리 헤드라인, 세로 커버 라인(Vision Wings · SLASH · DANG DANG · KILLA · HOT BLUE SHOES), 바코드, `CLICK TO OPEN`, 책등 홈(groove) |
| 02–03 | **속표지 + `Table of CONTENTS`** — 좌: 에디토리얼(로고·프로필 문구·발간 소개·IN THIS ISSUE·매스트헤드·큰 `01`), 우: serif `Table of CONTENTS` + 큰 연회색 번호(01–24) + 2단 클릭 목차(24편 전부, 쪽번호 표시) |
| 04–51 | **본문 24편** — 게시물당 1스프레드(2쪽). 5종 템플릿 순환, 각 스프레드 `VIEW ON INSTAGRAM ↗` 1개(실제 @motfmag 원문 링크) |
| 52–53 | **판권 + 뒷표지** — COLOPHON(발행·수록·공개 범위·이미지·텍스트·계정·링크) + 다크 뒷표지(화이트 로고·아바타·@motfmag·링크 2개·`표지로 닫기`) |

### 본문 템플릿 5종
1. **① Swiss Collage (레퍼런스 1)** — 좌측 세로 키커·헤드라인·데크·메타 컬럼 + **책등을 가로지르는 큰 메인 사진** + 우측 상·하 **디테일 크롭 2컷** + 하단 좌 2단 프로즈·우 크레딧/태그/큰 번호/버튼. (NO.02·05·15·19·23)
2. **② Editorial Serif Feature (레퍼런스 2)** — 상단 큰 사진 + 굵은 세리프 제목 + 데크 + **드롭캡 2단 본문** + 반대쪽 **세로 풀블리드 컷** + 큰 연회색 번호·인덱스(`Movement Direction`·`Discography`·`Performance History`·`Stage`)·메타 컬럼. (NO.01·14·18·22·24)
3. **③ Full-Bleed Spread** — 한쪽 페이지 꽉 찬 사진(캡션 오버레이) + 반대쪽 넉넉한 화이트 여백의 단일 컬럼 본문·크레딧·인라인 메타·태그·버튼. 사진 좌/우 교차. (NO.04·06·16·20)
4. **④ Magazine Typography Poster** — 세리프×산세리프 대비 타이틀(작은 대문자 산세리프 라인 + 큰 세리프 타이틀) + 큰 연회색 번호 + 흰 매트 프린트 프레임 + 우측 큰 세리프 풀쿼트 + 2단 드롭캡 본문. (NO.08·17·21)
5. **⑤ REEL Dark Spread** — 다크 차콜 스프레드, 360×640 공개 커버를 **286×508 세로 클립 프레임**(재확대 없이 선명) + PLAY 링·뷰파인더 코너 + 고스트 넘버 + 크림 타이포·오디오 메타·태그·버튼. 프레임 좌/우 교차. (REEL 7편)

### 3D 잡지 형태 구현
- **곡률 실루엣**: 1160×760 스프레드의 위·아래 가장자리를 41점 곡선 함수로 계산 —
  바깥 모서리가 살짝 내려오고(최대 8.5px) 책등(가운데) 쪽이 7px 파여 들어가는 실루엣을 `clip-path: polygon()`(CSS 변수 `--sp-clip`)으로 적용.
  텍스트는 왜곡하지 않아 가독성을 해치지 않습니다.
- **종이 두께(페이지 스택)**: 좌·우 바깥에 15장 겹친 시트(`.stack-l/.stack-r`), 아래쪽에도 15장(`.stack-b`)을 JS 로 생성 —
  바깥으로 갈수록 1.28px씩 밀리고 위·아래로 살짝 줄어들어 부챗살처럼 보임. 닫힌 표지에서는 오른쪽·아래 스택만 보이고 왼쪽 스택은 숨김.
- **책등 접힘**: 중앙 34px 크리스프 크리즈 + 50% 지점까지 번지는 멀티스톱 그라데이션(양면 130px 폭 음영), 디바이더 옆 얇은 하이라이트(스크린 블렌드).
- **면 곡률 음영**: 바깥 가장자리 폴오프 + 외곽 하이라이트 + 책등 쪽 6% 구간의 완만한 어두움, 위·아래 가장자리 2.4% 안쪽 섀도.
- **곡선 스트로크**: `clip-path`와 같은 곡선을 SVG 패스로 덧그어 종이 단면의 어두운 엣지 + 1.4px 흰 하이라이트.
- **접촉·확산 그림자**: 넓은 앰비언트(blur 52px) + 좌·우 분리된 컨택트(blur 15px, 책등 가운데가 살짝 뜬 느낌) + 타이트(blur 5px).
  닫힘/열림 상태에 따라 위치·폭이 전환됩니다.
- **닫힌 3D 표지**: `perspective(1900px) rotateY(-11deg) rotateX(3.4deg)` 원근 + 책등 홈(groove) + 시트 스택 + 커버 셰런. 호버 시 살짝 들립니다.
  화보는 `scale(1.4)` 상단 고정 크롭으로 이미지에 인쇄된 하단 타이포를 잘라내 표지 문구와 겹치지 않게 함.
- **오픈 애니메이션**: 클릭 → 책이 `translateX(-290px→0)`로 펼침과 동시에 `leaf`(앞면=표지, 뒷면=스프레드 1 왼쪽 반)가 책등을 축으로 `rotateY(0→-180°)` 0.96초 회전.
  그동안 왼쪽 절반은 `clip-path: inset(0 0 0 50%)`로 비워 두고 왼쪽 컨택트 그림자를 페이드아웃.
- **페이지 넘김**: 앞으로 넘기면 배경은 **왼쪽 반=현재 스프레드 / 오른쪽 반=다음 스프레드**의 하이브리드(진짜 책의 3D 교차), leaf 앞면=현재 오른쪽 반 · 뒷면=다음 왼쪽 반이 회전.
  뒤로 넘길 때는 역방향. `backface-visibility: hidden` + 회전 중 그림자 애니메이션.
- **닫기**: `표지로 닫기`/`Esc` → 리프가 반대 방향으로 덮이며 책이 `translateX(0→-290px)`로 돌아가 3D 표지로 복귀.
- **조작**: 표지 클릭, 페이지 좌/우 클릭, `←` `→` / `Space` / `PageUp` `PageDown`, 하단 버튼, 좌우 엣지 내비 버튼, 목차 항목 클릭 점프.
- **모바일**: 표지는 3D 기울어진 카드(시트 스택 섀도), 탭→목차, 스와이프/버튼으로 27개 페이지(표지·목차·게시물 24·판권) 이동.

### 가독성 개선 (v1 → v2)
- 본문 **12.2–13px / line-height 1.70–1.78**, `word-break: keep-all` 로 한국어 어절 단위 줄바꿈(가운데 1160px 디자인 기준 → 1440px 화면에서 약 11.6–12.4px).
- 본문 색 `#1a1917`(진한 차콜) · 보조 메타만 `#8a6a3b`(골드)·`#8c8477`(그레이). 해시태그는 칩으로 분리해 각 스프레드 하단 라인에 배치.
- **드롭캡**(세리프 3em) 2단/단 본문 흐름, 제목은 길이에 따라 자동 폰트 크기(`fitFs`)로 넘침 방지.
- 메타(ARTIST · CREDIT · DATE · AUDIO) 표를 컴팩트 라벨-값 행으로 정리, 크레딧은 원문 이모지 라벨 그대로 작은 블록으로.
- 목차: 제목 2줄 클램프 + 아티스트·날짜·유형 메타 + 쪽번호의 3요소 그리드, 2단 12행.
- 모바일: 제목 29px 세리프, 데크 16px, 본문 14.6px/1.76, 메타 12.4px, 버튼 44px 이상 터치 영역.

---

## 3. 폴더 구조 (배포 ZIP 루트)

```
motf-magazine/
├── index.html                 # 진입점
├── styles.css                 # 책상·3D 책·스택·표지·오버레이·7개 레이아웃·모바일
├── app.js                     # 곡률 함수·페이지 모델(26 스프레드)·템플릿 렌더러·3D 플립·모바일·키보드
├── README.md
├── data/
│   ├── posts.json             # 24편 데이터 (v1과 동일, 변경 없음)
│   └── data.js                # 같은 데이터를 window.MOTF_DATA 로 (file:// 대응)
└── assets/
    ├── fonts/fonts.css        # MOTF Serif / Sans / Mono = Noto CJK KR 서브셋 woff2 (data URI 내장)
    ├── motf-logo.png / -ink.png / -white.png
    ├── details/               # 02_a·02_b·05_a·05_b·15_a·15_b·19_a·19_b·23_a·23_b·24_main.jpg (원본 크롭)
    └── posts/01.jpg … 24.jpg, avatar.jpg   # 실제 @motfmag 게시물 대표 이미지(원본 보존)
```

> 개발/검증 스크립트와 원본 수집 메타는 저장소의 `source/` 폴더에 있습니다(배포 ZIP 미포함).
> - `source/build_data.py` — `source/meta/NN.json` → `data/posts.json` · `data/data.js`
> - `source/make_details.py` — 원본에서 디테일 크롭(`assets/details/*.jpg`) 생성
> - `source/make_fonts.py` — 사이트에 쓰인 글자만 서브셋한 woff2 + `fonts.css` 생성
> - `source/shoot.py` — 헤드리스 Chromium 전수 검증 + 스크린샷 5장 + `motf-magazine-v2-validation.json`

---

## 4. 로컬 확인

```bash
# 간단히: index.html 더블클릭 (file:// 동작)
# 또는 로컬 서버
python3 -m http.server 8000
# → http://localhost:8000
```

## 5. GitHub Pages 배포 — 기존 `MOTF-MAG` 저장소에 덮어쓰기

`motf-magazine-v2.zip` 압축을 저장소 루트에 그대로 덮어쓰면 됩니다(상대 경로만 사용 → `https://<계정>.github.io/MOTF-MAG/` 하위 경로 그대로 동작).

```bash
# 저장소 클론 폴더에서
unzip -o motf-magazine-v2.zip -d .
git add -A
git commit -m "MOTF MAGAZINE v2 — 3D book & editorial layouts"
git push
```

새로 올릴 때는 저장소 **Settings → Pages** → *Deploy from a branch* → `main` / `(root)`.

---

## 6. 검증 결과 (2026-12-30, 헤드리스 Chromium)

- 데스크톱 1440×900: **26개 스프레드 전수 감사** — 텍스트 넘침/클립 0, 블록 겹침 0, 깨진 이미지 0, 콘솔 error/warning 0.
- `VIEW ON INSTAGRAM ↗` 링크: 게시물 스프레드당 정확히 1개, 총 **24개 · 중복 0** — 모두 `data/posts.json` 의 실제 게시물 URL 과 일치.
- 동작: 표지 실제 클릭 열기 → 목차 항목 클릭 점프(→ 스프레드 18) → 다음/이전 버튼 → 페이지 좌/우 클릭 → `←`/`→` 키 → 뒷표지 `표지로 닫기` → 다시 열기 모두 통과.
- 모바일 390×844 (@2x): 27페이지 전수 — 가로 스크롤 0(`scrollWidth 390`), 넘침 0, 깨진 이미지 0, 링크 24개.
  표지 탭→목차, 목차 탭 점프, 버튼, 좌우 스와이프, `표지로 닫기` 통과.
- `file://` 직접 열기: 폰트 3종 로드, 이미지 정상, 표지 열기 정상, 에러 0.
- 금지 문구(`2027.01.01`, `OF THE FUTURE`, `M[ ]`) 미검출.

검증 스크린샷(`/workspace/downloads/`):
`motf-mag-v2-cover.png` (1440×900) · `motf-mag-v2-toc.png` · `motf-mag-v2-spread-a.png` · `motf-mag-v2-spread-b.png` · `motf-mag-v2-mobile.png` (390×844 @2x = 780×1688)
검증 JSON: `/workspace/downloads/motf-magazine-v2-validation.json`

---

## 7. 크레딧 · 권리

- 모든 게시물·이미지·캡션의 권리는 **@motfmag** 와 원 아티스트에게 있습니다.
- 프로필 문구: `[ MOTF Archive ] Choreography · Process · Movement — Directed by @m__ofthefuture`
- 프로필 링크: `youtube.com/@motfofficial` · `instagram.com/motfmag`
- 폰트: Noto Serif / Sans / Sans Mono CJK KR (SIL Open Font License 1.1) — 사이트에 쓰인 글자만 서브셋.
- MOTF 로고: `motf-logo.png`(원본)의 도형·알파를 그대로 두고 색만 잉크/화이트로 변환한 버전을 사용했습니다.
