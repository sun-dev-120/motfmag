/* ==========================================================================
   MOTF MAGAZINE — ISSUE 01 · ARCHIVE  (v3 — READABLE EDITORIAL BOOK)
   @motfmag 실제 공개 게시물 24편을 담은 인터랙티브 온라인 매거진
   정적 사이트 (index.html + styles.css + app.js + data/posts.json + data/data.js)

   v3 레이아웃 원칙
   - 왼쪽 페이지(580px)와 오른쪽 페이지(580px)를 완전히 독립 렌더링 (어떤 요소도 중앙 접힘선을 넘지 않음)
   - 게시물 스프레드 = 한 페이지 사진 전용 + 반대 페이지 텍스트 전용 (홀수 NO. 사진 왼쪽 / 짝수 NO. 사진 오른쪽)
   - 게시물 사진은 원본 비율 그대로 1스프레드 1장 (크롭 · 중복 없음)
   - 텍스트 페이지 = 메타 라인 → 제목 → 리드 → 요약 바 → 단일 컬럼 본문 → 태그 + 원문 링크
   ========================================================================== */
(function () {
  'use strict';

  var D = window.MOTF_DATA;
  if (!D) {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', 'data/posts.json', false);
      xhr.send(null);
      if (xhr.status === 200 || xhr.status === 0) D = JSON.parse(xhr.responseText);
    } catch (e) { /* ignore */ }
  }
  if (!D || !D.posts) {
    document.body.innerHTML = '<div class="noscript">데이터를 불러오지 못했습니다. (data/data.js · data/posts.json 확인)</div>';
    return;
  }
  var ISSUE = D.issue;
  var POSTS = D.posts;
  var N = POSTS.length;

  /* ---------- 기본 유틸 ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function typeLabel(t) { return t === 'reel' ? 'REEL' : 'SLIDE'; }
  function chars(s) { return Array.from(String(s == null ? '' : s)); }

  /* ==========================================================================
     데이터 가공 — 원문 캡션(body)을 문단/크레딧 블록으로만 분리 (내용 창작 없음)
     ========================================================================== */
  var EMOJI_LEAD = /^[\s\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]+/u;
  var EMOJI_TEST = /^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
  /* 화면 표시용 텍스트에서 이모지만 걷어낸다 (원문 단어·문장·핸들은 그대로 — 깔끔한 활자 중심 캡션) */
  var EMOJI_MOD = /[\uFE0F\u200D\u20E3\u{1F3FB}-\u{1F3FF}]/gu;
  var EMOJI_PIC = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u2800]/gu;
  function deEmoji(s) {
    return String(s == null ? '' : s)
      .replace(EMOJI_MOD, '')
      .replace(EMOJI_PIC, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ +(?=[.,!?。…)\u005D])/g, '')
      .replace(/([A-Za-z0-9]) \u201D/g, '$1\u201D')
      .replace(/^ +| +$/gm, '');
  }
  function leadText(p) { return deEmoji(p.deck); }

  function cleanText(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function normText(s) { return cleanText(s).replace(/[^\p{L}\p{N}]/gu, '').toLowerCase(); }
  function stripLead(p) { return p.replace(EMOJI_LEAD, '').replace(/^[\s·•\-–—:]+/, '').trim(); }

  function splitSentences(t) {
    var parts = t.match(/[^.!?。]*[.!?。]+\s*|[^.!?。]+$/g);
    return parts ? parts.map(function (s) { return s.trim(); }).filter(Boolean) : [t];
  }
  /* 문장이 리드(deck)와 사실상 같은 말인지 — 문자 2-gram 이 리드에 얼마나 들어 있는지로 판단 */
  function bmap(s) {
    var m = Object.create(null), t = normText(s), i, k;
    for (i = 0; i < t.length - 1; i++) { k = t.slice(i, i + 2); m[k] = (m[k] || 0) + 1; }
    return m;
  }
  function containRatio(sentence, map) {
    var t = normText(sentence);
    var total = t.length - 1;
    if (total < 4) return 0;
    var hit = 0, used = Object.create(null), i, k, avail;
    for (i = 0; i < total; i++) {
      k = t.slice(i, i + 2);
      avail = (map[k] || 0) - (used[k] || 0);
      if (avail > 0) { hit++; used[k] = (used[k] || 0) + 1; }
    }
    return hit / total;
  }

  var PARSED = {};
  function parseBody(p) {
    if (PARSED[p.no]) return PARSED[p.no];
    var raw = String(p.body || '').replace(/\r/g, '').trim();
    var deck = cleanText(p.deck);
    var deckN = normText(deck);
    var deckMap = bmap(deck);
    var headN = normText(p.headline);
    var paras = raw.split(/\n{2,}/).map(function (s) { return s.trim(); }).filter(Boolean);
    var prose = [], credits = [];

    paras.forEach(function (para, idx) {
      var lines = para.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var single = cleanText(para);
      var n = normText(single);
      if (!n) return;
      if (idx === 0 && n === headN) return;              // 헤드라인 반복 문단
      if (n === deckN) return;                            // 리드 전체 반복 문단
      if (/^#\S+(\s+#\S+)+$/.test(single)) return;       // 해시태그 나열 문단은 tags 필드로 분리
      if (prose.length === 0 && idx <= 1 && deck.length > 8 && single.indexOf(deck) === 0) {
        single = stripLead(single.slice(deck.length));
        if (!single || single.length < 4) return;
        if (single.length <= 60 && /@[\w.]/.test(single)) { credits.push(single); return; }
      }
      // 크레딧 블록 판별
      var allShort = lines.every(function (l) { return l.length <= 40; });
      var emojiFirst = EMOJI_TEST.test(lines[0]) || /^@/.test(lines[0]) || /^[▪■●◆★]/.test(lines[0]);
      var lastAt = lines.length >= 2 && /^@/.test(lines[lines.length - 1]);
      var hasLink = lines.some(function (l) { return /🔗/.test(l); });
      var isCredit =
        (allShort && lines.length >= 2 && emojiFirst) ||
        (allShort && lines.length >= 2 && lastAt && !/[.!?]$/.test(lines[0])) ||
        (hasLink && lines.length <= 3) ||
        (lines.length === 1 && /^[^\p{L}\p{N}\[(]/u.test(lines[0]) && /@[\w.]/.test(single) && single.length <= 120) ||
        (/^영상출처/.test(single) && single.length <= 90);
      if (isCredit) {
        var cl = lines.map(function (l) { return deEmoji(l).replace(/\s*…\s*$/, ''); }).filter(Boolean);
        // 블록 뒤쪽에 'Choreography …' 라벨 줄이 이어지면 거기서 자른다 — 요약 바의 CREDIT 과 겹치므로
        for (var ci = 1; ci < cl.length; ci++) {
          if (/^choreograph/i.test(cl[ci])) { cl = cl.slice(0, ci); break; }
        }
        if (cl.length) credits.push(cl.join('\n'));
        return;
      }
      // 프로즈 — 리드와 겹치는 선두 문장은 걷어내고, 나머지만 흐름
      var t = stripLead(single.replace(/\n+/g, ' ')).replace(/\s*…\s*$/, '').trim();
      if (!t) return;
      if (normText(t) === deckN) return;
      var kept = splitSentences(t).filter(function (s) {
        var sn = normText(s);
        if (sn.length >= 5 && containRatio(s, deckMap) >= 0.7) return false;
        return true;
      }).map(function (s) { return stripLead(s).trim(); }).filter(Boolean);
      var out = deEmoji(kept.join(' ').replace(/\s+/g, ' ')).trim();
      if (!out || normText(out).length < 2) return;
      if (deckN.indexOf(normText(out)) >= 0) return;   // 리드에 이미 다 담긴 조각이면 반복하지 않음
      prose.push(out);
    });

    // 요약 바(artist · role)와 겹치는 크레딧 블록은 걷어낸다
    var roleNorm = normText((p.artist || '') + ' ' + (p.role || ''));
    credits = credits.filter(function (c) {
      var cn = normText(c);
      if (!cn) return false;
      if (roleNorm && roleNorm.indexOf(cn) >= 0) return false;
      var handles = c.match(/@[A-Za-z0-9_.]+/g) || [];
      if (handles.length) {
        var allIn = handles.every(function (h) { var hn = normText(h); return hn.length > 2 && roleNorm.indexOf(hn) >= 0; });
        if (allIn) {
          // 핸들만 요약 바와 겹칠 뿐, 남는 문구가 요약 바에 없는 새 정보면 유지 (예: NO.21 영상 제목)
          var rest = c.replace(/@[A-Za-z0-9_.]+/g, ' ');
          var toks = rest.split(/[^\p{L}\p{N}]+/u).map(function (x) { return x.toLowerCase(); }).filter(function (x) { return x.length >= 3; });
          var extra = toks.filter(function (x) { return roleNorm.indexOf(x) < 0; });
          if (!extra.length) return false;
        }
      }
      return true;
    });
    var seen = {};
    credits = credits.filter(function (c) {
      var k = normText(c);
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    });

    PARSED[p.no] = { prose: prose, credits: credits };
    return PARSED[p.no];
  }

  /* ---------- 공통 HTML 조각 ---------- */
  function tagsHTML(p, cls) {
    if (!p.tags || !p.tags.length) return '';
    return '<div class="tags ' + (cls || '') + '">' + p.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>';
  }
  function igBtn(p) {
    return '<a class="ig-btn" href="' + p.url + '" target="_blank" rel="noopener">인스타그램 원문 보기 <span class="arr" aria-hidden="true">↗</span></a>';
  }
  function creditsHTML(paras) {
    if (!paras || !paras.length) return '';
    return '<div class="credits">' + paras.map(function (c) {
      var ls = c.split('\n');
      return '<p>' + ls.map(function (l, i) { return (i ? '<br>' : '') + esc(l); }).join('') + '</p>';
    }).join('') + '</div>';
  }
  function extraHTML(p) {
    if (!p.extra || !p.extra.items || !p.extra.items.length) return '';
    var an = normText(p.artist || '');
    var sameAsArtist = an && p.extra.items.every(function (it) { var n = normText(it); return n.length > 1 && an.indexOf(n) >= 0; });
    if (sameAsArtist) return '';   // 요약 바의 ARTIST 와 같은 목록이면 중복 표시하지 않음 (NO.01)
    return '<div class="exlist">' +
      '<div class="exhead"><span>' + esc(p.extra.title) + '</span><i></i><span>' + pad(p.extra.items.length) + '</span></div>' +
      '<ol>' + p.extra.items.map(function (it, i) {
        return '<li><b>' + pad(i + 1) + '</b><span>' + esc(it) + '</span></li>';
      }).join('') + '</ol></div>';
  }
  function sumHTML(p, cls) {
    var rows = [['ARTIST', p.artist]];
    if (p.role) rows.push(['CREDIT', p.role]);
    if (p.audio) rows.push(['AUDIO', p.audio]);
    return '<div class="sumbox ' + (cls || '') + '">' + rows.map(function (r) {
      return '<div class="srow"><span class="sk">' + esc(r[0]) + '</span><span class="sv">' + esc(r[1]) + '</span></div>';
    }).join('') + '</div>';
  }

  /* ---------- 제목 크기 자동 맞춤 (가장 긴 줄 기준, 42px 상한) ---------- */
  function units(str) {
    var u = 0;
    chars(str).forEach(function (ch) {
      if (/[\uAC00-\uD7A3\u3130-\u318F\u4E00-\u9FFF\u3040-\u30FF]/.test(ch)) u += 1.0;
      else if (ch === ' ') u += 0.28;
      else if (/[A-Z]/.test(ch)) u += 0.68;
      else if (/[a-z0-9]/.test(ch)) u += 0.54;
      else if (/[.,:;'"·]/.test(ch)) u += 0.28;
      else if (/[‘’“”()\[\]]/.test(ch)) u += 0.34;
      else if (/[…—–]/.test(ch)) u += 0.9;
      else u += 0.6;
    });
    return u;
  }
  function headLines(p) { return String(p.headline).split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }
  function headHTML(p) { return headLines(p).map(esc).join('<br>'); }
  function titleFs(p) {
    var longest = headLines(p).reduce(function (a, s) { return Math.max(a, units(s)); }, 1);
    return Math.max(27, Math.min(42, Math.floor(468 / longest)));
  }

  /* ==========================================================================
     페이지 단위 렌더러 — 모든 페이지는 자기 580×760 박스 안에서만 구성된다
     ========================================================================== */
  function pageHead(side, txt) {
    return '<header class="phead">' + (side === 'L'
      ? '<span>MOTF MAGAZINE</span><span>' + esc(txt) + '</span>'
      : '<span>' + esc(txt) + '</span><span>MOTF MAGAZINE</span>') + '</header>';
  }
  function folioHTML(side, folio) {
    return '<span class="folio">' + pad(folio) + '</span>';
  }

  /* ---------- 사진 페이지 ---------- */
  function renderImagePage(p, side, folio) {
    var reel = p.type === 'reel';
    return '<section class="page img pg-' + side.toLowerCase() + (reel ? ' dark' : '') + '" data-side="' + side + '" aria-label="NO.' + pad(p.no) + ' 사진">' +
      pageHead(side, p.kicker) +
      '<div class="imgstage">' +
        '<figure class="shot">' +
          '<img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" draggable="false">' +
        '</figure>' +
        '<figcaption class="icap"><span>NO.' + pad(p.no) + ' — ' + esc(p.artist) + '</span><span>' + p.date_kr + '</span></figcaption>' +
      '</div>' +
      folioHTML(side, folio) +
    '</section>';
  }

  /* ---------- 텍스트 페이지 (단일 읽기 컬럼) ---------- */
  function renderTextPage(p, side, folio) {
    var b = parseBody(p);
    var reel = p.type === 'reel';
    var body = '';
    if (b.prose.length) body += b.prose.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    body += creditsHTML(b.credits);
    body += extraHTML(p);
    return '<section class="page txt pg-' + side.toLowerCase() + (reel ? ' dark' : '') + '" data-side="' + side + '" aria-label="NO.' + pad(p.no) + ' 본문">' +
      pageHead(side, p.kicker) +
      '<div class="tcol">' +
        '<div class="tmeta"><span class="tno">NO.' + pad(p.no) + '</span><i>·</i><span>' + esc(p.kicker) + '</span><i>·</i><span class="ttype">' + typeLabel(p.type) + '</span><i>·</i><span>' + p.date_kr + '</span></div>' +
        '<h1 class="ttl" style="font-size:' + titleFs(p) + 'px">' + headHTML(p) + '</h1>' +
        '<p class="lead">' + esc(leadText(p)) + '</p>' +
        sumHTML(p) +
        '<div class="tbody" tabindex="0">' + body + '</div>' +
        '<div class="scue" aria-hidden="true">↓ 스크롤해 더 보기</div>' +
        '<div class="tfoot">' + tagsHTML(p) + igBtn(p) + '</div>' +
      '</div>' +
      folioHTML(side, folio) +
    '</section>';
  }

  /* ---------- SPREAD 1 — 속표지(에디토리얼) + Table of CONTENTS ---------- */
  function openingLeft(folio) {
    var feat = [
      ['COVER', '안무가 없어도, 퍼포먼스는 존재합니다 — NO.01'],
      ['REVIEW', 'WayV ‘Vision Wings’ · ALL(H)OURS ‘DANG DANG’ · Stray Kids ‘THIS &amp; THAT’'],
      ['ARCHIVE', 'Stray Kids PERFORMANCE HISTORY 2019 — 2025 — NO.18'],
      ['REEL', 'RIIZE ‘KILL SHOT’ · Kep1er ‘KILLA’ · ME:I ‘花咲く道’ 외 7편의 클립']
    ];
    var mast = [
      ['ISSUE', '01 · ARCHIVE'], ['ARCHIVE', 'DEC 2025 — NOV 2026'],
      ['STORIES', N + ' Stories · @motfmag'], ['ACCOUNT', '@motfmag · 팔로워 ' + ISSUE.followers],
      ['YOUTUBE', 'youtube.com/@motfofficial'], ['PUBLISHED', '2026. 12.']
    ];
    return '<section class="page ed pg-l" data-side="L" aria-label="에디토리얼">' +
      pageHead('L', 'INSIDE COVER') +
      '<div class="edcol">' +
        '<div class="edkick"><span>에디토리얼</span><i></i><span>EDITOR’S LETTER</span></div>' +
        '<img class="edlogo" src="assets/motf-logo-ink.png" alt="MOTF" draggable="false">' +
        '<p class="edbio">[ MOTF Archive ] Choreography · Process · Movement</p>' +
        '<p class="edbio2">Directed by @m__ofthefuture</p>' +
        '<p class="edp">2025년 12월 28일의 첫 게시물부터 2026년 11월 24일의 최신 게시물까지 — 안무팀 MOTF가 공식 인스타그램 <b>@motfmag</b>에 기록해 온 ' + N + '편의 스토리를 한 권의 매거진으로 묶었습니다.</p>' +
        '<p class="edp">각 쪽에는 실제 게시물의 대표 이미지와 캡션, 게시 날짜, 그리고 인스타그램 원문으로 향하는 링크가 실려 있습니다. 오른쪽 목차에서 쪽을 고르거나, 책장을 한 장씩 넘겨 보세요.</p>' +
        '<div class="edfeat">' +
          '<div class="ttl">IN THIS ISSUE</div>' +
          '<ul>' + feat.map(function (f) { return '<li><b>' + f[0] + '</b><span>' + f[1] + '</span></li>'; }).join('') + '</ul>' +
        '</div>' +
        '<dl class="edmast">' + mast.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '</div>' +
      folioHTML('L', folio) +
    '</section>';
  }

  function tocItems() {
    return POSTS.map(function (p, i) {
      return '<button class="toc-item" type="button" data-spread="' + (2 + i) + '" aria-label="NO.' + pad(p.no) + ' ' + esc(p.short) + ' — 바로 가기">' +
        '<span class="toc-no">' + pad(p.no) + '</span>' +
        '<span class="toc-t">' + esc(p.short) + '</span>' +
        '<span class="toc-ty' + (p.type === 'reel' ? ' reel' : '') + '">' + typeLabel(p.type) + '</span>' +
        '<span class="toc-pg">' + pad(4 + 2 * i) + '</span>' +
      '</button>';
    }).join('');
  }
  function openingRight(folio) {
    return '<section class="page toc pg-r" data-side="R" aria-label="목차">' +
      pageHead('R', 'CONTENTS') +
      '<div class="toccol">' +
        '<div class="tochead">' +
          '<div class="tocpre">Table of</div>' +
          '<h2 class="tocttl">CONTENTS</h2>' +
          '<div class="tocsub"><span>목차</span><i></i><span>' + N + ' STORIES · @motfmag</span></div>' +
        '</div>' +
        '<div class="toclist">' + tocItems() + '</div>' +
      '</div>' +
      folioHTML('R', folio) +
    '</section>';
  }

  /* ---------- SPREAD 26 — 판권(COLOPHON) + 뒷표지 ---------- */
  function endLeft(folio) {
    var rows = [
      ['발행', 'MOTF MAGAZINE — 인터랙티브 온라인 매거진 (정적 HTML · CSS · JS). 2026년 12월 수집·발행.'],
      ['수록', '인스타그램 @motfmag 공개 게시물 ' + N + '편 (2025.12.28 – 2026.11.24)'],
      ['공개 범위', '로그인 없이 볼 수 있는 공개 게시물 기준으로 수집했습니다. Instagram 로그인 벽 이후의 영역은 포함하지 않았습니다.'],
      ['이미지', '각 게시물의 공개 대표 이미지를 로컬(assets/posts)에 저장해 원본 비율 그대로 수록.'],
      ['텍스트', '각 게시물의 실제 캡션을 원문 발췌. 헤드라인과 리드는 캡션·표지 문구에서 편집했습니다.'],
      ['계정', '[ MOTF Archive ] Choreography · Process · Movement — Directed by @m__ofthefuture'],
      ['링크', 'instagram.com/motfmag · youtube.com/@motfofficial']
    ];
    return '<section class="page colophon pg-l" data-side="L" aria-label="판권">' +
      pageHead('L', 'COLOPHON') +
      '<div class="clcol">' +
        '<div class="clkick"><span>이 매거진에 대하여</span><i></i><span>COLOPHON</span></div>' +
        '<h2 class="cltitle">MOTF MAGAZINE<br>ISSUE 01 · ARCHIVE</h2>' +
        '<ul class="cl-list">' + rows.map(function (r) { return '<li><span class="k">' + esc(r[0]) + '</span><span class="v">' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>' +
        '<p class="cl-note">모든 게시물과 이미지의 권리는 @motfmag와 원 아티스트에게 있습니다. 각 게시물의 <b>인스타그램 원문 보기 ↗</b> 버튼으로 인스타그램 원문을 확인하실 수 있습니다.</p>' +
      '</div>' +
      folioHTML('L', folio) +
    '</section>';
  }
  function endRight(folio) {
    return '<section class="page dark back pg-r" data-side="R" aria-label="뒷표지">' +
      pageHead('R', 'BACK COVER') +
      '<div class="back-in">' +
        '<img class="back-logo" src="assets/motf-logo-white.png" alt="MOTF" draggable="false">' +
        '<div class="back-sub">MOTF MAGAZINE — ISSUE 01 · ARCHIVE</div>' +
        '<div class="back-mid">' +
          '<img class="back-avatar" src="assets/posts/avatar.jpg" alt="@motfmag 프로필 사진">' +
          '<div class="back-handle">@motfmag</div>' +
          '<div class="back-bio">[ MOTF Archive ] Choreography · Process · Movement</div>' +
        '</div>' +
        '<div class="back-links">' +
          '<a href="' + ISSUE.profile + '" target="_blank" rel="noopener">FOLLOW @motfmag ON INSTAGRAM ↗</a>' +
          '<a href="' + ISSUE.youtube + '" target="_blank" rel="noopener">YOUTUBE · @motfofficial ↗</a>' +
        '</div>' +
        '<button class="back-close" type="button" data-action="close">표지로 닫기</button>' +
        '<div class="back-foot">CHOREOGRAPHY · PROCESS · MOVEMENT — @motfmag</div>' +
      '</div>' +
      folioHTML('R', folio) +
    '</section>';
  }

  /* ---------- 스프레드 라우터 ---------- */
  var SPREADS = N + 2;           // 1: 속표지/목차 · 2..N+1: 게시물 24편 · N+2: 판권/뒷표지
  var TOTAL = 2 * SPREADS + 1;   // 53쪽

  function pageHTML(spread, side) {
    var folio = side === 'L' ? 2 * spread : 2 * spread + 1;
    if (spread === 1) return side === 'L' ? openingLeft(folio) : openingRight(folio);
    if (spread >= 2 && spread <= N + 1) {
      var p = POSTS[spread - 2];
      var imgSide = (p.no % 2 === 1) ? 'L' : 'R';   // 홀수 NO. = 사진 왼쪽 / 짝수 NO. = 사진 오른쪽
      return side === imgSide ? renderImagePage(p, side, folio) : renderTextPage(p, side, folio);
    }
    if (spread === SPREADS) return side === 'L' ? endLeft(folio) : endRight(folio);
    return '';
  }
  function renderSpread(s) {
    var cls = 'spread';
    if (s === SPREADS || (s >= 2 && s <= N + 1 && POSTS[s - 2].type === 'reel')) cls += ' has-dark';
    return '<article class="' + cls + '" data-spread="' + s + '">' + pageHTML(s, 'L') + pageHTML(s, 'R') + '</article>';
  }
  function halfHTML(s, side) { return pageHTML(s, side); }

  /* ---------- 표지 (닫힌 3D 표지 + 오픈 애니메이션 leaf 앞면 공용) ---------- */
  function coverInner() {
    var p = POSTS[0];
    return '' +
      '<div class="cv-band">' +
        '<img class="cv-logo" src="assets/motf-logo-ink.png" alt="MOTF" draggable="false">' +
        '<div class="cv-mast"><span>ISSUE 01 · ARCHIVE</span><span>DEC 2025 — NOV 2026</span></div>' +
      '</div>' +
      '<div class="cv-photo"><img src="' + p.image + '" alt="MOTF MAGAZINE ISSUE 01 Cover — ' + esc(p.short) + '" draggable="false"></div>' +
      '<div class="cv-foot"><span>COVER STORY — NO.01</span><span class="cv-cta">CLICK TO OPEN →</span></div>' +
      '<div class="cv-groove" aria-hidden="true"></div>';
  }

  /* ==========================================================================
     모바일 페이지 (390px) — 한 장씩, 큼직한 가독성
     페이지: 0 표지 · 1 목차 · 2..N+1 게시물 · N+2 판권
     ========================================================================== */
  var M_TOTAL = N + 3; // 27

  function mCover() {
    var p = POSTS[0];
    return '<article class="mpage m-cover" data-flat="0">' +
      '<div class="mp-card">' +
        '<div class="mc-3d">' +
          '<div class="mc-band">' +
            '<img class="mc-logo" src="assets/motf-logo-ink.png" alt="MOTF" draggable="false">' +
            '<div class="mc-mast"><span>ISSUE 01 · ARCHIVE</span><span>DEC 2025 — NOV 2026</span></div>' +
          '</div>' +
          '<div class="mc-photo"><img src="' + p.image + '" alt="MOTF MAGAZINE ISSUE 01 Cover — ' + esc(p.short) + '" draggable="false"></div>' +
          '<div class="mc-foot"><span>COVER STORY — NO.01</span><span class="cv-cta">TAP TO OPEN →</span></div>' +
        '</div>' +
        '<div class="mc-meta"><span>@motfmag</span><span>' + N + ' STORIES</span><span>2025.12 — 2026.11</span></div>' +
      '</div>' +
      '</article>';
  }

  function mContents() {
    var items = POSTS.map(function (p, i) {
      return '<button class="mtoc-item" type="button" data-mflat="' + (2 + i) + '">' +
        '<span class="mtoc-no">' + pad(p.no) + '</span>' +
        '<span class="mtoc-t"><b>' + esc(p.short) + '</b><em>' + esc(p.artist) + ' — ' + p.date_kr + ' · ' + typeLabel(p.type) + '</em></span>' +
        '<span class="mtoc-pg">' + pad(4 + 2 * i) + '</span>' +
        '</button>';
    }).join('');
    return '<article class="mpage m-contents" data-flat="1">' +
      '<div class="mp-card">' +
        '<div class="mp-rh"><span>MOTF MAGAZINE</span><span>ISSUE 01 · CONTENTS</span></div>' +
        '<div class="mtoc-pre">Table of</div>' +
        '<h2 class="mtoc-title">CONTENTS</h2>' +
        '<div class="mtoc-sub">목차 — ' + N + ' STORIES · @motfmag</div>' +
        '<div class="mtoc-list">' + items + '</div>' +
        '<div class="mp-rf"><span>MOTF MAGAZINE</span><span>@motfmag</span></div>' +
      '</div>' +
      '</article>';
  }

  function mPost(p) {
    var b = parseBody(p);
    var reel = p.type === 'reel';
    var body = '';
    if (b.prose.length) body += b.prose.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    body += creditsHTML(b.credits);
    body += extraHTML(p);
    return '<article class="mpage m-post' + (reel ? ' dark' : '') + '" data-flat="' + (2 + p.no - 1) + '">' +
      '<div class="mp-card">' +
        '<div class="mp-rh"><span>MOTF MAGAZINE</span><span>NO.' + pad(p.no) + ' · ' + typeLabel(p.type) + '</span></div>' +
        '<figure class="mp-shot' + (reel ? ' dark' : '') + '"><img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" draggable="false"></figure>' +
        '<div class="mp-cap"><span>' + esc(p.artist) + '</span><span>PHOTO — @motfmag</span></div>' +
        '<div class="mp-meta"><span class="tno">NO.' + pad(p.no) + '</span><i>·</i><span>' + esc(p.kicker) + '</span><i>·</i><span>' + typeLabel(p.type) + '</span><i>·</i><span>' + p.date_kr + '</span></div>' +
        '<h1 class="mp-hl">' + headHTML(p) + '</h1>' +
        '<p class="mp-lead">' + esc(leadText(p)) + '</p>' +
        sumHTML(p, 'mp-sum') +
        '<div class="mp-body">' + body + '</div>' +
        tagsHTML(p, 'mp-tags') +
        igBtn(p) +
        '<div class="mp-rf"><span>MOTF MAGAZINE — NO.' + pad(p.no) + '</span><span>@motfmag</span></div>' +
      '</div>' +
      '</article>';
  }

  function mEnd() {
    return '<article class="mpage m-end" data-flat="' + (M_TOTAL - 1) + '">' +
      '<div class="mp-card">' +
        '<div class="mp-rh"><span>MOTF MAGAZINE</span><span>COLOPHON</span></div>' +
        '<h2 class="mend-title">MOTF MAGAZINE<br>ISSUE 01 · ARCHIVE</h2>' +
        '<ul class="cl-list">' +
          '<li><span class="k">수록</span><span class="v">인스타그램 @motfmag 공개 게시물 ' + N + '편 (2025.12.28 – 2026.11.24)</span></li>' +
          '<li><span class="k">공개 범위</span><span class="v">로그인 없이 볼 수 있는 공개 게시물 기준. Instagram 로그인 벽 이후 영역은 포함하지 않았습니다.</span></li>' +
          '<li><span class="k">텍스트</span><span class="v">각 게시물의 실제 캡션 원문 발췌. 헤드라인과 리드는 캡션·표지 문구에서 편집했습니다.</span></li>' +
          '<li><span class="k">권리</span><span class="v">모든 게시물과 이미지의 권리는 @motfmag와 원 아티스트에게 있습니다.</span></li>' +
        '</ul>' +
        '<p class="cl-note">각 게시물의 <b>인스타그램 원문 보기 ↗</b> 버튼으로 인스타그램 원문을 확인하실 수 있습니다.</p>' +
        '<div class="mend-links">' +
          '<a href="' + ISSUE.profile + '" target="_blank" rel="noopener">FOLLOW @motfmag ON INSTAGRAM ↗</a>' +
          '<a href="' + ISSUE.youtube + '" target="_blank" rel="noopener">YOUTUBE · @motfofficial ↗</a>' +
        '</div>' +
        '<button class="back-close" type="button" data-action="close">표지로 닫기</button>' +
        '<div class="mp-rf"><span>MOTF MAGAZINE</span><span>@motfmag</span></div>' +
      '</div>' +
      '</article>';
  }

  function renderMobile(idx) {
    if (idx <= 0) return mCover();
    if (idx === 1) return mContents();
    if (idx >= 2 && idx <= N + 1) return mPost(POSTS[idx - 2]);
    return mEnd();
  }
  function mobilePageNo(idx) {
    if (idx <= 0) return '01';
    if (idx === 1) return '02–03';
    if (idx >= 2 && idx <= N + 1) { var i = idx - 2; return pad(4 + 2 * i) + '–' + pad(5 + 2 * i); }
    return '52–53';
  }

  /* ==========================================================================
     DOM / 상태
     ========================================================================== */
  var bookScale = document.getElementById('bookScale');
  var book = document.getElementById('book');
  var spreadLayer = document.getElementById('spreadLayer');
  var coverTilt = document.getElementById('coverTilt');
  var leaf = document.getElementById('leaf');
  var leafF = document.getElementById('leafF');
  var leafB = document.getElementById('leafB');
  var stackL = document.getElementById('stackL');
  var stackR = document.getElementById('stackR');
  var stackB = document.getElementById('stackB');
  var mwrap = document.getElementById('mwrap');
  var btnToc = document.getElementById('btnToc');
  var btnPrev = document.getElementById('btnPrev');
  var btnNext = document.getElementById('btnNext');
  var btnClose = document.getElementById('btnClose');
  var curPage = document.getElementById('curPage');
  var totalPages = document.getElementById('totalPages');
  var edgeL = document.getElementById('edgeL');
  var edgeR = document.getElementById('edgeR');
  var cornerView = document.getElementById('cornerView');
  var topToc = document.getElementById('topToc');

  var mqMobile = window.matchMedia('(max-width: 820px)');
  var state = { open: false, spread: 1, busy: false, mflat: 0 };
  var TIMING = { openBook: 820, openFlip: 840, flip: 840, closeBook: 760, closeFlip: 740 };

  /* ---------- 종이 두께(page stack edges) 생성 ---------- */
  function buildStacks() {
    var NSTACK = 14, i, sh, t;
    var pal = ['#f6f2ea', '#ebe5d8', '#ddd6c6', '#f1ece1', '#d2cbb9', '#e8e2d4'];
    function sheetColor(k) { return pal[k % pal.length]; }
    stackL.innerHTML = ''; stackR.innerHTML = ''; stackB.innerHTML = '';
    for (i = 0; i < NSTACK; i++) {
      sh = document.createElement('i'); sh.className = 'sheet';
      t = i + 1;
      sh.style.cssText = 'left:' + (-(t * 1.22)).toFixed(2) + 'px;top:' + (2.0 + t * 0.74).toFixed(2) + 'px;bottom:' + (2.2 + t * 0.6).toFixed(2) + 'px;width:' + (4.2 + i * 0.16).toFixed(2) + 'px;background:' + sheetColor(i) + ';z-index:' + (30 - i) + ';';
      stackL.appendChild(sh);
      sh = document.createElement('i'); sh.className = 'sheet';
      sh.style.cssText = 'right:' + (-(t * 1.22)).toFixed(2) + 'px;top:' + (2.0 + t * 0.74).toFixed(2) + 'px;bottom:' + (2.2 + t * 0.6).toFixed(2) + 'px;width:' + (4.2 + i * 0.16).toFixed(2) + 'px;background:' + sheetColor(i + 1) + ';z-index:' + (30 - i) + ';';
      stackR.appendChild(sh);
      sh = document.createElement('i'); sh.className = 'sheet';
      sh.style.cssText = 'bottom:' + (-(t * 1.05)).toFixed(2) + 'px;left:' + (3 + t * 0.42).toFixed(2) + 'px;right:' + (3 + t * 0.42).toFixed(2) + 'px;height:' + (3.4 + i * 0.14).toFixed(2) + 'px;background:' + sheetColor(i + 3) + ';z-index:' + (30 - i) + ';';
      stackB.appendChild(sh);
    }
  }

  /* ---------- 데스크톱 ---------- */
  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min((vw - 116) / 1216, (vh - 128) / 796);
    s = Math.max(0.32, Math.min(s, 1.08));
    document.documentElement.style.setProperty('--s', s.toFixed(4));
  }

  /* ---------- 본문 자동 밀도 조절 + 스크롤 안내 ---------- */
  function preparePages(root) {
    var cols = (root || spreadLayer).querySelectorAll('.tcol');
    Array.prototype.forEach.call(cols, function (col) {
      var tb = col.querySelector('.tbody');
      if (!tb) return;
      var pg = col.parentNode;
      col.classList.remove('c1', 'c2', 'c3', 'r1');
      pg.classList.remove('has-scroll', 'at-end');
      var need = function () { return tb.scrollHeight - tb.clientHeight > 2; };
      if (need()) {
        col.classList.add('c1');
        if (need()) col.classList.add('c2');
        if (need()) col.classList.add('c3');
      } else {
        col.classList.add('r1');                       // 짧은 글은 더 크고 여유롭게
        if (need()) col.classList.remove('r1');
      }
      if (need()) pg.classList.add('has-scroll');
      var upd = function () {
        if (tb.scrollHeight - tb.clientHeight <= 2) return;
        pg.classList.toggle('at-end', tb.scrollTop + tb.clientHeight >= tb.scrollHeight - 4);
      };
      upd();
      tb.addEventListener('scroll', upd, { passive: true });
    });
  }

  function desktopInit() {
    mwrap.innerHTML = '';
    mwrap.style.display = '';
    leaf.className = 'leaf';
    leaf.style.transform = '';
    leafF.innerHTML = ''; leafB.innerHTML = '';
    book.className = 'book closed';
    bookScale.className = 'book-scale closed';
    coverTilt.innerHTML = '<div class="cover-art">' + coverInner() + '</div>';
    spreadLayer.innerHTML = '';
    spreadLayer.className = 'spread-layer';
    state.open = false; state.spread = 1; state.busy = false;
    fit();
    updateUI();
  }

  function setSpread(s) {
    spreadLayer.innerHTML = renderSpread(s);
    spreadLayer.className = 'spread-layer';
    state.spread = s;
    preparePages(spreadLayer);
  }
  /* 페이지 넘김 중 배경: 왼쪽 반은 한 스프레드, 오른쪽 반은 다른 스프레드 (진짜 책처럼) */
  function setMixedSpread(leftS, rightS) {
    spreadLayer.innerHTML =
      '<div class="mix-l">' + renderSpread(leftS) + '</div>' +
      '<div class="mix-r">' + renderSpread(rightS) + '</div>';
    spreadLayer.className = 'spread-layer mix';
  }

  function openBook(target) {
    if (state.open || state.busy || mqMobile.matches) return;
    var t = target || 1;
    state.busy = true;
    setSpread(t);
    spreadLayer.classList.add('clip-l');           // 왼쪽 절반은 leaf 뒷면이 도착할 때까지 숨김
    leafF.innerHTML = '<div class="cover-art in-leaf">' + coverInner() + '</div>';
    leafB.innerHTML = halfHTML(t, 'L');
    leaf.className = 'leaf from-right';
    book.className = 'book opening';
    bookScale.className = 'book-scale opening';
    void leaf.offsetWidth;
    leaf.classList.add('flipping');                 // rotateY 0 → -180
    state.open = true; state.spread = t;
    document.body.classList.remove('state-cover');
    updateUI();
    window.setTimeout(function () {
      leaf.className = 'leaf';
      leafF.innerHTML = ''; leafB.innerHTML = '';
      spreadLayer.classList.remove('clip-l');
      setSpread(t);
      book.className = 'book open';
      bookScale.className = 'book-scale open';
      state.busy = false;
      updateUI();
    }, TIMING.openFlip);
  }

  function closeBook() {
    if (!state.open || state.busy || mqMobile.matches) return;
    state.busy = true;
    setSpread(1);
    spreadLayer.classList.add('clip-l');
    leafF.innerHTML = '<div class="cover-art in-leaf">' + coverInner() + '</div>';
    leafB.innerHTML = halfHTML(1, 'L');
    leaf.className = 'leaf from-right';
    leaf.style.transform = 'rotateY(-180deg)';      // 왼쪽 위에 놓인 상태에서 시작
    book.className = 'book closing';
    bookScale.className = 'book-scale closing';
    void leaf.offsetWidth;
    leaf.style.transform = '';
    leaf.classList.add('flipping-back');            // rotateY -180 → 0
    updateUI();
    window.setTimeout(function () {
      leaf.className = 'leaf';
      leaf.style.transform = '';
      leafF.innerHTML = ''; leafB.innerHTML = '';
      spreadLayer.innerHTML = '';
      spreadLayer.className = 'spread-layer';
      book.className = 'book closed';
      bookScale.className = 'book-scale closed';
      state.open = false; state.spread = 1;
      document.body.classList.add('state-cover');
      updateUI();
      window.setTimeout(function () { state.busy = false; updateUI(); }, 120);
    }, TIMING.closeFlip);
  }

  function flipTo(ns, dir) {
    if (state.busy || !state.open) return;
    if (ns < 1 || ns > SPREADS) return;
    state.busy = true;
    var cur = state.spread;
    if (dir > 0) {
      leafF.innerHTML = halfHTML(cur, 'R');
      leafB.innerHTML = halfHTML(ns, 'L');
      leaf.className = 'leaf from-right';
      setMixedSpread(cur, ns);
      void leaf.offsetWidth;
      leaf.classList.add('flipping');
    } else {
      leafF.innerHTML = halfHTML(ns, 'R');
      leafB.innerHTML = halfHTML(cur, 'L');
      leaf.className = 'leaf from-right';
      leaf.style.transform = 'rotateY(-180deg)';
      setMixedSpread(ns, cur);
      void leaf.offsetWidth;
      leaf.style.transform = '';
      leaf.classList.add('flipping-back');
    }
    state.spread = ns;
    updateUI();
    window.setTimeout(function () {
      leaf.className = 'leaf';
      leaf.style.transform = '';
      leafF.innerHTML = ''; leafB.innerHTML = '';
      setSpread(ns);
      state.busy = false;
      updateUI();
    }, TIMING.flip);
  }

  function next() {
    if (mqMobile.matches) { nextFlat(); return; }
    if (state.busy) return;
    if (!state.open) { openBook(1); return; }
    if (state.spread >= SPREADS) return;
    flipTo(state.spread + 1, 1);
  }
  function prev() {
    if (mqMobile.matches) { prevFlat(); return; }
    if (state.busy || !state.open || state.spread <= 1) return;
    flipTo(state.spread - 1, -1);
  }
  function jumpSpread(s) {
    if (state.busy) return;
    if (s < 1 || s > SPREADS) return;
    if (!state.open) { openBook(s); return; }
    setSpread(s);
    updateUI();
  }

  /* ---------- 모바일 ---------- */
  function mobileRender(idx, dir) {
    if (idx < 0) idx = 0;
    if (idx > M_TOTAL - 1) idx = M_TOTAL - 1;
    mwrap.innerHTML = renderMobile(idx);
    var el = mwrap.firstElementChild;
    if (el) {
      el.scrollTop = 0;
      if (dir) el.classList.add(dir > 0 ? 'in-next' : 'in-prev');
    }
    state.mflat = idx;
    document.body.classList.toggle('state-cover', idx === 0);
    updateUI();
  }
  function nextFlat() { if (state.mflat < M_TOTAL - 1) mobileRender(state.mflat + 1, 1); }
  function prevFlat() { if (state.mflat > 0) mobileRender(state.mflat - 1, -1); }
  function goFlat(n) { mobileRender(n, n >= state.mflat ? 1 : -1); }

  /* ---------- UI ---------- */
  function viewLabel() {
    if (!state.open) return 'ISSUE 01 · ARCHIVE';
    if (state.spread === 1) return 'CONTENTS';
    if (state.spread === SPREADS) return 'COLOPHON';
    var p = POSTS[state.spread - 2];
    return 'NO.' + pad(p.no) + ' · ' + p.kicker;
  }
  function updateUI() {
    var mobile = mqMobile.matches;
    totalPages.textContent = '/ ' + TOTAL;
    if (mobile) {
      curPage.textContent = mobilePageNo(state.mflat);
      btnPrev.disabled = state.mflat <= 0;
      btnNext.disabled = state.mflat >= M_TOTAL - 1;
      btnClose.disabled = state.mflat === 0;
      btnToc.disabled = state.mflat === 1;
      document.body.classList.toggle('state-cover', state.mflat === 0);
    } else {
      if (!state.open) {
        curPage.textContent = '01';
        btnPrev.disabled = true; btnNext.disabled = false; btnClose.disabled = true; btnToc.disabled = false;
      } else {
        var l = 2 * state.spread, r = l + 1;
        curPage.textContent = pad(l) + '–' + pad(r);
        btnPrev.disabled = state.spread <= 1;
        btnNext.disabled = state.spread >= SPREADS;
        btnClose.disabled = false;
        btnToc.disabled = state.spread === 1;
      }
      document.body.classList.toggle('state-cover', !state.open);
      edgeL.classList.toggle('show', state.open && state.spread > 1 && !state.busy);
      edgeR.classList.toggle('show', state.open && state.spread < SPREADS && !state.busy);
      cornerView.textContent = viewLabel();
      topToc.disabled = state.open && state.spread === 1;
    }
  }

  /* ---------- 이벤트 ---------- */
  book.addEventListener('click', function (e) {
    if (!state.open) { openBook(1); return; }
    var t = e.target;
    if (!t.closest) return;
    var toc = t.closest('.toc-item');
    if (toc) { jumpSpread(parseInt(toc.getAttribute('data-spread'), 10)); return; }
    if (t.closest('[data-action="close"]')) { closeBook(); return; }
    if (t.closest('a')) return;
    if (t.closest('.tbody')) return;                 // 본문 읽기 영역 클릭은 페이지 넘김 없음
    if (state.busy) return;
    var sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length > 0) return;
    var rect = book.getBoundingClientRect();
    if (e.clientX < rect.left + rect.width / 2) prev(); else next();
  });

  mwrap.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    var toc = t.closest('[data-mflat]');
    if (toc) { goFlat(parseInt(toc.getAttribute('data-mflat'), 10)); return; }
    if (t.closest('[data-action="close"]')) { goFlat(0); return; }
    if (t.closest('a')) return;
    if (state.mflat === 0) { nextFlat(); return; }
  });

  btnNext.addEventListener('click', function () { if (mqMobile.matches) nextFlat(); else next(); });
  btnPrev.addEventListener('click', function () { if (mqMobile.matches) prevFlat(); else prev(); });
  function goToc() {
    if (mqMobile.matches) goFlat(1);
    else if (!state.open) openBook(1);
    else jumpSpread(1);
  }
  btnToc.addEventListener('click', goToc);
  topToc.addEventListener('click', goToc);
  btnClose.addEventListener('click', function () {
    if (mqMobile.matches) goFlat(0); else closeBook();
  });
  edgeL.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
  edgeR.addEventListener('click', function (e) { e.stopPropagation(); next(); });

  window.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && e.target === document.body)) {
      e.preventDefault();
      if (mqMobile.matches) nextFlat(); else next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      if (mqMobile.matches) prevFlat(); else prev();
    } else if (e.key === 'Escape' || e.key === 'Home') {
      if (mqMobile.matches) goFlat(0); else closeBook();
    }
  });

  /* 터치 스와이프 (모바일) */
  var tX = null, tY = null;
  mwrap.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    tX = e.touches[0].clientX; tY = e.touches[0].clientY;
  }, { passive: true });
  mwrap.addEventListener('touchend', function (e) {
    if (tX === null) return;
    var dx = e.changedTouches[0].clientX - tX;
    var dy = e.changedTouches[0].clientY - tY;
    tX = null; tY = null;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) nextFlat(); else prevFlat();
    }
  }, { passive: true });

  function onModeChange() {
    if (mqMobile.matches) {
      state.busy = false;
      leaf.className = 'leaf';
      leaf.style.transform = '';
      mobileRender(state.mflat, 0);
    } else {
      desktopInit();
    }
  }
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onModeChange);
  else if (mqMobile.addListener) mqMobile.addListener(onModeChange);
  window.addEventListener('resize', function () { if (!mqMobile.matches) { fit(); updateUI(); } });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (!mqMobile.matches && state.open && !state.busy) preparePages(spreadLayer); });
  }

  /* 시작 */
  buildStacks();
  if (mqMobile.matches) {
    mwrap.style.display = 'block';
    mobileRender(0, 0);
  } else {
    desktopInit();
  }

  /* 검증용 핸들 */
  window.__motf = {
    state: state, total: TOTAL, spreads: SPREADS, mtotal: M_TOTAL,
    next: next, prev: prev, open: openBook, close: closeBook,
    jumpSpread: jumpSpread, goFlat: goFlat, nextFlat: nextFlat, prevFlat: prevFlat,
    renderSpread: renderSpread, renderMobile: renderMobile, mobilePageNo: mobilePageNo,
    parseBody: function (no) { return parseBody(POSTS[no - 1]); }
  };
})();
