/* ==========================================================================
   MOTF MAGAZINE — ISSUE 01 · ARCHIVE  (v2 — 3D BOOK / EDITORIAL LAYOUT)
   @motfmag 실제 공개 게시물 24편을 담은 인터랙티브 온라인 매거진
   정적 사이트 (index.html + styles.css + app.js + data/posts.json + data/data.js)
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
     책(Book) 기하 — 1160 × 760 (한 면 580 × 760)
     ========================================================================== */
  var W = 1160, H = 760, HALF = 580;

  /* 위·아래 가장자리가 바깥 모서리에서 살짝 내려오고, 책등(가운데) 쪽으로 휘어 들어가는 곡률 */
  function topY(u) {
    var v = u < 0.5 ? u / 0.5 : (1 - u) / 0.5;          // 0 = 바깥 모서리, 1 = 책등
    var outer = 8.5 * Math.pow(1 - v, 2.15);
    var dip = 7.0 * Math.exp(-Math.pow((u - 0.5) / 0.055, 2));
    return outer + dip;
  }
  function curvePts() {
    var pts = [], i, k, u;
    for (i = 0; i <= 40; i++) { u = i / 40; pts.push([u * W, topY(u)]); }
    for (i = 40; i >= 0; i--) { u = i / 40; pts.push([u * W, H - topY(u)]); }
    return pts;
  }
  var CURVE = curvePts();
  (function setClips() {
    var poly = 'polygon(' + CURVE.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'; }).join(',') + ')';
    document.documentElement.style.setProperty('--sp-clip', poly);
  })();
  function curvePaths() {
    var top = [], bot = [];
    CURVE.forEach(function (p, i) {
      if (i <= 40) top.push((i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1));
      else bot.push('L' + p[0].toFixed(1) + ',' + p[1].toFixed(1));
    });
    var topD = top.join(' ') + ' L' + W + ',' + H + ' L0,' + H + ' Z';
    var botD = bot.join(' ');
    var topLine = top.join(' ');
    // 안쪽으로 2.2px 들어간 하이라이트 라인(종이 두께의 밝은 면)
    var hi = [], i, u, y;
    for (i = 0; i <= 40; i++) { u = i / 40; y = topY(u) + 3.4; hi.push((i ? 'L' : 'M') + (u * W).toFixed(1) + ',' + y.toFixed(1)); }
    var eb = [];
    for (i = 0; i <= 40; i++) { u = i / 40; y = H - topY(u) - 3.0; eb.push((i ? 'L' : 'M') + (u * W).toFixed(1) + ',' + y.toFixed(1)); }
    return { top: topLine, bot: botD, hi: hi.join(' '), eb: eb.join(' ') };
  }
  var CP = curvePaths();

  /* ==========================================================================
     데이터 가공 — 원문 캡션(body)을 문단/크레딧 블록으로만 분리 (내용 창작 없음)
     ========================================================================== */
  var EMOJI_LEAD = /^[\s\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]+/u;
  var EMOJI_TEST = /^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;

  function cleanText(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function normText(s) {
    return cleanText(s).replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
  }
  function stripLead(p) { return p.replace(EMOJI_LEAD, '').replace(/^[\s·•\-–—:]+/, '').trim(); }

  var PARSED = {};
  function parseBody(p) {
    if (PARSED[p.no]) return PARSED[p.no];
    var raw = String(p.body || '').replace(/\r/g, '').trim();
    var deck = cleanText(p.deck);
    var deckN = normText(deck);
    var headN = normText(p.headline);
    var paras = raw.split(/\n{2,}/).map(function (s) { return s.trim(); }).filter(Boolean);
    var prose = [], credits = [];

    paras.forEach(function (para, idx) {
      var lines = para.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var single = cleanText(para);
      var n = normText(single);
      if (!n) return;
      if (idx === 0 && n === headN) return;              // 헤드라인 반복 문단
      if (n === deckN) return;                            // 데크 전체 반복 문단
      if (/^#\S+(\s+#\S+)+$/.test(single)) return;       // 해시태그 나열 문단은 tags 필드로 분리
      // startsWith deck (deck 다음에 이어지는 문장)
      var stripped = false;
      if (prose.length === 0 && idx === 0 && deck.length > 8 && single.indexOf(deck) === 0) {
        single = stripLead(single.slice(deck.length));
        stripped = true;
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
      if (isCredit) { credits.push(lines.join('\n').replace(/\s*…\s*$/, '')); return; }
      // 프로즈
      var t = stripLead(single.replace(/\n+/g, ' '));
      t = t.replace(/\s*…\s*$/, '').trim();
      if (!t) return;
      if (n === deckN) return;
      prose.push(t);
    });
    PARSED[p.no] = { prose: prose, credits: credits };
    return PARSED[p.no];
  }

  function proseHTML(paras, opt) {
    opt = opt || {};
    return paras.map(function (t, i) {
      if (i === 0 && opt.drop) {
        var arr = chars(t);
        return '<p class="first"><span class="dc">' + esc(arr[0]) + '</span>' + esc(arr.slice(1).join('')) + '</p>';
      }
      return '<p>' + esc(t) + '</p>';
    }).join('');
  }
  function creditsHTML(paras) {
    if (!paras || !paras.length) return '';
    return '<div class="credits">' + paras.map(function (c) {
      var ls = c.split('\n');
      return '<p>' + ls.map(function (l, i) { return (i ? '<br>' : '') + esc(l); }).join('') + '</p>';
    }).join('') + '</div>';
  }
  function tagsHTML(p, cls) {
    if (!p.tags || !p.tags.length) return '';
    return '<div class="tags ' + (cls || '') + '">' + p.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>';
  }
  function igBtn(p, cls) {
    return '<a class="ig-btn ' + (cls || '') + '" href="' + p.url + '" target="_blank" rel="noopener">VIEW ON INSTAGRAM ↗</a>';
  }
  function mrows(rows, cls) {
    return '<dl class="mrows ' + (cls || '') + '">' + rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('') + '</dl>';
  }
  function postRows(p) {
    var rows = [['ARTIST', p.artist], ['CREDIT', p.role], ['DATE', p.date_kr + ' · ' + typeLabel(p.type)]];
    if (p.audio) rows.splice(2, 0, ['AUDIO', p.audio]);
    return rows;
  }
  function chrome(secL, secR, noL, noR) {
    return '<header class="rh rh-l"><span>MOTF MAGAZINE</span><em>' + esc(secL) + '</em></header>' +
      '<header class="rh rh-r"><em>' + esc(secR) + '</em><span>MOTF MAGAZINE</span></header>' +
      '<span class="folio folio-l">' + pad(noL) + '</span>' +
      '<span class="folio folio-r">' + esc(noR) + '</span>';
  }

  /* ---------- 타이포 크기 자동 맞춤 (긴 제목도 넘치지 않게) ---------- */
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
  function fitFs(str, width, max, min) {
    var u = Math.max(1, units(str));
    return Math.max(min || 20, Math.min(max, Math.floor(width / u)));
  }
  function headLines(p) { return String(p.headline).split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }
  function headHTML(p) { return headLines(p).map(esc).join('<br>'); }

  /* ---------- 사진 크롭(object-position) — 원본 1장을 구도별로 다르게 프레이밍 ---------- */
  var CROPS = {
    1: { pos: '50% 8%' },
    2: { pos: '50% 20%', a: 'assets/details/02_a.jpg', b: 'assets/details/02_b.jpg' },
    4: { pos: '50% 50%' }, 6: { pos: '50% 50%' }, 16: { pos: '50% 50%' }, 20: { pos: '50% 50%' },
    5: { pos: '50% 12%', a: 'assets/details/05_a.jpg', b: 'assets/details/05_b.jpg' },
    8: { pos: '50% 8%' }, 17: { pos: '50% 8%' }, 21: { pos: '50% 10%' },
    14: { pos: '50% 10%' }, 18: { pos: '50% 32%' }, 22: { pos: '50% 12%' },
    24: { pos: '50% 50%', main: 'assets/details/24_main.jpg' },
    15: { pos: '50% 12%', a: 'assets/details/15_a.jpg', b: 'assets/details/15_b.jpg' },
    19: { pos: '50% 12%', a: 'assets/details/19_a.jpg', b: 'assets/details/19_b.jpg' },
    23: { pos: '50% 8%', a: 'assets/details/23_a.jpg', b: 'assets/details/23_b.jpg' }
  };
  /* 세로 풀블리드 컷 크롭: ox=가로 위치(%), oy=확대 중심 y(%), z=배율 */
  var BLEED = {
    1: { ox: 50, oy: 24, z: 2.0 }, 14: { ox: 55, oy: 22, z: 2.0 }, 18: { ox: 26, oy: 33, z: 2.2 },
    22: { ox: 45, oy: 20, z: 2.0 }, 24: { src: 'assets/details/24_main.jpg', ox: 58, oy: 42, z: 1 }
  };
  function cropOf(no) { var c = CROPS[no] || {}; return { pos: c.pos || '50% 28%', a: c.a || '', b: c.b || '', main: c.main || '' }; }
  function bleedOf(no) { return BLEED[no] || { ox: 50, oy: 8, z: 1.6 }; }

  /* ---------- 프로즈를 컬럼 용량에 맞춰 흘려 넣기(문단 유지, 긴 문단은 문장 경계에서 분할) ---------- */
  function splitSentences(t) {
    var parts = t.match(/[^.!?。]*[.!?。]+\s*|[^.!?。]+$/g);
    return parts ? parts.map(function (s) { return s.trim(); }).filter(Boolean) : [t];
  }
  function flowProse(paras, caps) {
    var cols = [], cur = [], len = 0, ci = 0;
    function cap() { return caps[Math.min(ci, caps.length - 1)]; }
    function flush() { if (cur.length) { cols.push(cur); cur = []; len = 0; } }
    function nextCol() { flush(); if (ci < caps.length - 1) ci++; }
    paras.forEach(function (p) {
      if (len > 0 && len + p.length > cap()) nextCol();
      if (p.length <= cap() - len || len === 0 && p.length <= cap()) { cur.push(p); len += p.length + 1; return; }
      var sents = splitSentences(p), buf = '';
      sents.forEach(function (s) {
        if (buf && len + buf.length + s.length > cap()) { cur.push(buf.trim()); len += buf.length + 1; buf = ''; }
        if (!buf && len > 0 && len + s.length > cap() && ci < caps.length - 1) nextCol();
        buf += (buf ? ' ' : '') + s;
      });
      if (buf) { cur.push(buf.trim()); len += buf.length; }
    });
    flush();
    return cols.map(function (list) { return list.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); });
  }

  /* ---------- 레이아웃 배정 (24편) ---------- */
  var TPL = {
    1: 'serif', 2: 'collage', 3: 'reel', 4: 'full', 5: 'collage', 6: 'full', 7: 'reel', 8: 'poster',
    9: 'reel', 10: 'reel', 11: 'reel', 12: 'reel', 13: 'reel', 14: 'serif', 15: 'collage', 16: 'full',
    17: 'poster', 18: 'serif', 19: 'collage', 20: 'full', 21: 'poster', 22: 'serif', 23: 'collage', 24: 'serif'
  };
  var FLIP = { 4: 0, 6: 1, 16: 1, 20: 0, 3: 0, 7: 1, 9: 0, 10: 1, 11: 0, 12: 1, 13: 0 };

  /* ==========================================================================
     SPREAD 1 — 속표지(에디토리얼) + Table of CONTENTS
     ========================================================================== */
  function tocItems(mode) {
    var attr = mode === 'm' ? 'data-mflat' : 'data-spread';
    return POSTS.map(function (p, i) {
      var val = mode === 'm' ? (2 + i) : (2 + i);
      return '<button class="toc-item" type="button" ' + attr + '="' + val + '" aria-label="NO.' + pad(p.no) + ' ' + esc(p.short) + ' — 바로 가기">' +
        '<span class="toc-no">' + pad(p.no) + '</span>' +
        '<span class="toc-t"><b>' + esc(p.short) + '</b><em>' + esc(p.artist) + ' — ' + p.date_kr.slice(5) + ' · ' + typeLabel(p.type) + '</em></span>' +
        '<span class="toc-pg">' + pad(4 + 2 * i) + '</span>' +
        '</button>';
    }).join('');
  }

  function openingLeft() {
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
    return '' +
      '<div class="op-l">' +
        '<div class="op-bignum" aria-hidden="true">01</div>' +
        '<div class="op-kicker"><span>에디토리얼</span><i></i><span>EDITOR’S LETTER</span></div>' +
        '<img class="op-logo" src="assets/motf-logo-ink.png" alt="MOTF" draggable="false">' +
        '<p class="op-bio">[ MOTF Archive ] Choreography · Process · Movement</p>' +
        '<p class="op-bio2">Directed by @m__ofthefuture</p>' +
        '<p class="op-p">2025년 12월 28일의 첫 게시물부터 2026년 11월 24일의 최신 게시물까지 — 안무팀 MOTF가 공식 인스타그램 <b>@motfmag</b>에 기록해 온 ' + N + '편의 스토리를 한 권의 매거진으로 묶었습니다.</p>' +
        '<p class="op-p">각 쪽에는 실제 게시물의 대표 이미지와 캡션, 게시 날짜, 그리고 인스타그램 원문으로 향하는 링크가 실려 있습니다. 오른쪽 목차에서 쪽을 고르거나, 책장을 한 장씩 넘겨 보세요.</p>' +
        '<div class="op-feat">' +
          '<div class="ttl">IN THIS ISSUE</div>' +
          '<ul>' + feat.map(function (f) { return '<li><b>' + f[0] + '</b><span>' + f[1] + '</span></li>'; }).join('') + '</ul>' +
        '</div>' +
        '<dl class="op-mast">' + mast.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '</div>';
  }
  function openingRight() {
    return '' +
      '<div class="op-r">' +
        '<div class="toc-head">' +
          '<div class="toc-pre">Table of</div>' +
          '<h2 class="toc-title">CONTENTS</h2>' +
          '<div class="toc-sub"><span>목차</span><i></i><span>' + N + ' STORIES · @motfmag</span></div>' +
        '</div>' +
        '<div class="toc-grid">' + tocItems('d') + '</div>' +
        '<div class="toc-foot"><span>NO.</span><span>STORY</span><span>PAGE</span></div>' +
      '</div>';
  }
  function spOpening(sp) {
    return '<article class="spread t-opening" data-spread="' + sp + '">' +
      openingLeft() + openingRight() + chrome('INSIDE COVER', 'CONTENTS', 2, 3) + overlays() + '</article>';
  }

  /* ==========================================================================
     TEMPLATE ① — SWISS COLLAGE (레퍼런스 1)
     좌측 세로 헤드라인/정보 컬럼 + 책등을 가로지르는 큰 메인 사진
     + 우측 상·하 디테일 크롭 + 하단 2~3단 본문 컬럼
     ========================================================================== */
  function tplCollage(p, noL, noR) {
    var b = parseBody(p), cr = cropOf(p.no);
    var total = b.prose.join('').length;
    var half = Math.max(58, Math.ceil(total / 2));
    var cols = flowProse(b.prose, [half, half + 26]);
    var c1 = cols[0] || '', c2 = cols[1] || '';
    var body =
      '<div class="cg-head">' +
        '<div class="kicker">' + esc(p.kicker) + '</div>' +
        '<i class="rule"></i>' +
        '<h1 class="cg-hl" style="font-size:' + fitFs(p.headline, 160, 27, 19) + 'px">' + headHTML(p) + '</h1>' +
        '<i class="rule short"></i>' +
        '<p class="cg-deck">' + esc(p.deck) + '</p>' +
        mrows([['ARTIST', p.artist], ['DATE', p.date_kr + ' · ' + typeLabel(p.type)]], 'mini') +
      '</div>' +
      '<figure class="cg-hero"><img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" style="object-position:' + cr.pos + '" draggable="false"></figure>' +
      '<div class="cg-hero-cap"><span>NO.' + pad(p.no) + ' — ' + esc(p.kicker) + '</span><span>PHOTO — @motfmag</span></div>' +
      '<figure class="cg-frameA"><img src="' + cr.a + '" alt="' + esc(p.artist + ' 디테일 컷') + '" draggable="false"></figure>' +
      '<figure class="cg-frameB"><img src="' + cr.b + '" alt="" draggable="false"></figure>' +
      '<div class="cg-fcap"><span class="f1">' + esc(p.artist) + '</span><span class="f2">' + p.date_kr + ' — ' + typeLabel(p.type) + '</span></div>' +
      '<div class="cg-col1">' + c1 + '</div>' +
      '<div class="cg-col2">' + c2 + '</div>' +
      '<div class="cg-col3">' + (c2 ? '' : tagsHTML(p)) + creditsHTML(b.credits) + '</div>' +
      '<div class="cg-col4">' +
        (c2 ? tagsHTML(p) : '') +
        '<div class="cg-index" aria-hidden="true">' + pad(p.no) + '</div>' +
        '<div class="cg-action"><span class="cg-act-lbl">' + typeLabel(p.type) + ' · ' + esc(p.kicker) + '</span>' + igBtn(p) + '</div>' +
      '</div>';
    return '<article class="spread t-collage" data-spread="' + (p.no + 1) + '">' + body +
      chrome(p.kicker, 'NO.' + pad(p.no) + ' · ' + p.date_kr, noL, noR) + overlays() + '</article>';
  }

  /* ==========================================================================
     TEMPLATE ② — EDITORIAL SERIF FEATURE (레퍼런스 2)
     상단 큰 사진 + 굵은 세리프 제목 + 드롭캡 2단 본문 / 반대쪽 세로 풀블리드 + 인덱스·메타 컬럼
     ========================================================================== */
  function extraHTML(p, cls) {
    if (!p.extra || !p.extra.items || !p.extra.items.length) return '';
    return '<div class="exlist ' + (cls || '') + '">' +
      '<div class="ex-title"><span>' + esc(p.extra.title) + '</span><i></i></div>' +
      '<ol>' + p.extra.items.map(function (it, i) {
        return '<li><b>' + pad(i + 1) + '</b><span>' + esc(it) + '</span></li>';
      }).join('') + '</ol></div>';
  }
  function tplSerif(p, noL, noR) {
    var b = parseBody(p), cr = cropOf(p.no), bl = bleedOf(p.no);
    var hasEx = !!(p.extra && p.extra.items && p.extra.items.length);
    var useExtraLeft = (!b.prose.length && hasEx);
    var sideExtra = hasEx && !useExtraLeft;
    var fs = fitFs(p.headline, 486, 42, 26);
    var photoSrc = cr.main || p.image;
    var plen = b.prose.join('').length;
    var leadCls = (b.prose.length && plen < 110) ? 'lead' : 'cols2';
    var head =
      '<div class="sf-left">' +
        '<figure class="sf-photo"><img src="' + photoSrc + '" alt="' + esc(p.artist + ' — ' + p.short) + '"' + (cr.main ? '' : ' style="object-position:' + cr.pos + '"') + ' draggable="false"></figure>' +
        '<div class="sf-head">' +
          '<div class="kicker">' + esc(p.kicker) + ' — NO.' + pad(p.no) + '</div>' +
          '<h1 class="sf-hl" style="font-size:' + fs + 'px">' + headHTML(p) + '</h1>' +
          '<p class="sf-deck">' + esc(p.deck) + '</p>' +
        '</div>' +
        (b.prose.length
          ? '<div class="sf-body ' + leadCls + '">' + proseHTML(b.prose, { drop: true }) + '</div>' +
            (hasEx ? '' : '<div class="sf-lfoot">' + tagsHTML(p) + igBtn(p) + '</div>')
          : (useExtraLeft
            ? '<div class="sf-body exwrap">' + extraHTML(p, 'cols2') + '</div>'
            : '<div class="sf-body empty"><div class="sf-fallback">' + creditsHTML(b.credits) + tagsHTML(p) + igBtn(p) + '</div></div>')) +
      '</div>';
    var sideFoot = '';
    if (sideExtra) sideFoot = '<div class="sf-sfoot">' + creditsHTML(b.credits) + tagsHTML(p) + igBtn(p) + '</div>';
    else if (useExtraLeft) sideFoot = '<div class="sf-sfoot">' + tagsHTML(p) + igBtn(p) + '</div>';
    var side =
      '<div class="sf-side ' + (hasEx ? 'has-ex' : '') + '">' +
        '<div class="sf-bignum" aria-hidden="true">' + pad(p.no) + '</div>' +
        '<div class="sf-kick">' + esc(p.kicker) + '</div>' +
        (sideExtra ? extraHTML(p, 'side') : '<div class="sf-meta">' + mrows(postRows(p), 'stack') + creditsHTML(b.credits) + '</div>') +
        sideFoot +
      '</div>';
    var bleed = bl.src
      ? '<figure class="sf-bleed"><img src="' + bl.src + '" alt="' + esc(p.artist + ' — ' + p.short) + '" style="object-position:' + bl.ox + '% ' + bl.oy + '%" draggable="false"></figure>'
      : '<figure class="sf-bleed"><img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" style="object-position:' + bl.ox + '% 0%;transform-origin:' + bl.ox + '% ' + bl.oy + '%;transform:scale(' + bl.z + ')" draggable="false"></figure>';
    return '<article class="spread t-serif ' + (hasEx ? 'has-ex' : 'no-ex') + (useExtraLeft ? ' exleft' : '') + '" data-spread="' + (p.no + 1) + '">' +
      head + side + bleed + chrome('ISSUE 01 · ' + p.kicker, 'NO.' + pad(p.no) + ' · ' + p.date_kr, noL, noR) + overlays() + '</article>';
  }

  /* ==========================================================================
     TEMPLATE ③ — FULL-BLEED SPREAD
     한쪽 꽉 찬 사진 + 반대쪽 넉넉한 화이트 여백의 단·다단 본문과 크레딧
     ========================================================================== */
  function tplFull(p, noL, noR) {
    var b = parseBody(p), cr = cropOf(p.no);
    var flip = !!FLIP[p.no];
    var plen = b.prose.join('').length;
    var fs = fitFs(p.headline, 420, 38, 24);
    var bodyCls = plen > 300 ? 'long' : (plen > 190 ? 'mid' : 'short');
    return '<article class="spread t-full ' + (flip ? 'flip ' : '') + 'len-' + bodyCls + '" data-spread="' + (p.no + 1) + '">' +
      '<figure class="fb-photo">' +
        '<img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" style="object-position:' + cr.pos + '" draggable="false">' +
        '<figcaption><span>MOTF MAGAZINE — NO.' + pad(p.no) + '</span><span>' + p.date_en + '</span></figcaption>' +
      '</figure>' +
      '<div class="fb-text">' +
        '<div class="kicker">' + esc(p.kicker) + ' — NO.' + pad(p.no) + '</div>' +
        '<h1 class="fb-hl" style="font-size:' + fs + 'px">' + headHTML(p) + '</h1>' +
        '<p class="fb-deck">' + esc(p.deck) + '</p>' +
        '<div class="fb-body"><div class="fb-cols">' + proseHTML(b.prose, { drop: true }) + '</div>' + creditsHTML(b.credits) + '</div>' +
        '<div class="fb-foot">' +
          mrows(postRows(p), 'inline') +
          tagsHTML(p) +
          '<div class="fb-act">' + igBtn(p) + '<span class="fb-mark">@motfmag</span></div>' +
        '</div>' +
      '</div>' +
      chrome('ISSUE 01 · ' + p.kicker, 'NO.' + pad(p.no) + ' · ' + p.date_kr, noL, noR) + overlays() + '</article>';
  }

  /* ==========================================================================
     TEMPLATE ④ — MAGAZINE TYPOGRAPHY POSTER
     세리프×산세리프 대담한 대비 타이틀 + 큰 연회색 번호 + 흰 매트 프린트 + 정돈된 2단 텍스트
     ========================================================================== */
  function tplPoster(p, noL, noR) {
    var b = parseBody(p), cr = cropOf(p.no);
    var ls = headLines(p);
    var l1 = ls[0] || p.short;
    var l2 = ls.slice(1).join(' ') || '';
    var fs1 = fitFs(l1, 400, 26, 16);
    var fs2 = l2 ? fitFs(l2, 424, 56, 26) : 0;
    var plen = b.prose.join('').length;
    return '<article class="spread t-poster ' + (plen > 250 ? 'long' : '') + '" data-spread="' + (p.no + 1) + '">' +
      '<div class="ps-left">' +
        '<div class="ps-bignum" aria-hidden="true">' + pad(p.no) + '</div>' +
        '<div class="kicker">' + esc(p.kicker) + ' — NO.' + pad(p.no) + '</div>' +
        '<h1 class="ps-hl">' +
          '<span class="l1" style="font-size:' + fs1 + 'px">' + esc(l1) + '</span>' +
          (l2 ? '<span class="l2" style="font-size:' + fs2 + 'px">' + esc(l2) + '</span>' : '') +
        '</h1>' +
      '</div>' +
      '<figure class="ps-photo">' +
        '<img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" style="object-position:' + cr.pos + '" draggable="false">' +
        '<figcaption><span>' + esc(p.artist) + '</span><span>' + p.date_kr + '</span></figcaption>' +
      '</figure>' +
      '<div class="ps-note">' +
        '<span class="n1">' + esc(p.kicker) + '</span>' +
        '<span class="n2">' + p.date_en + '</span>' +
        '<span class="n3">' + typeLabel(p.type) + ' · NO.' + pad(p.no) + '</span>' +
      '</div>' +
      '<div class="ps-credits">' + creditsHTML(b.credits) + mrows(postRows(p), 'mini') + '</div>' +
      '<div class="ps-right">' +
        '<div class="ps-rkicker"><span>FEATURE</span><i></i><span>' + pad(p.no) + ' / ' + N + '</span></div>' +
        '<p class="ps-quote">' + esc(p.deck) + '</p>' +
        (b.prose.length
          ? '<div class="ps-body cols2">' + proseHTML(b.prose, { drop: true }) + '</div>'
          : '<div class="ps-body ps-caption">' + creditsHTML(b.credits) + '</div>') +
        '<div class="ps-rfoot">' + tagsHTML(p) + '<div class="ps-act">' + igBtn(p) + '<span class="ps-handle">@motfmag</span></div></div>' +
      '</div>' +
      chrome('ISSUE 01 · ' + p.kicker, 'NO.' + pad(p.no) + ' · ' + p.date_kr, noL, noR) + overlays() + '</article>';
  }

  /* ==========================================================================
     TEMPLATE ⑤ — REEL DARK SPREAD
     다크 차콜 스프레드 + 해상도가 살아있는 9:16 세로 클립 프레임 + 큰 타이포/캡션
     ========================================================================== */
  function tplReel(p, noL, noR) {
    var b = parseBody(p);
    var flip = !!FLIP[p.no];
    var fs = fitFs(p.headline, 468, 40, 25);
    var plen = b.prose.join('').length;
    var dark = true;
    return '<article class="spread dark t-reel ' + (flip ? 'flip ' : '') + (plen > 300 ? 'long' : '') + '" data-spread="' + (p.no + 1) + '">' +
      '<div class="rl-frame">' +
        '<div class="rl-ghost" aria-hidden="true">' + pad(p.no) + '</div>' +
        '<figure class="rl-shot">' +
          '<img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '" draggable="false">' +
          '<span class="rl-play" aria-hidden="true"></span>' +
          '<span class="rl-corner tl" aria-hidden="true"></span><span class="rl-corner tr" aria-hidden="true"></span>' +
          '<span class="rl-corner bl" aria-hidden="true"></span><span class="rl-corner br" aria-hidden="true"></span>' +
        '</figure>' +
        '<div class="rl-fcap"><span>REEL — 9:16 CLIP</span><span>@motfmag</span></div>' +
      '</div>' +
      '<div class="rl-text">' +
        '<div class="rl-kick"><span class="tag">REEL</span><span>' + esc(p.kicker) + ' — NO.' + pad(p.no) + '</span></div>' +
        '<h1 class="rl-hl" style="font-size:' + fs + 'px">' + headHTML(p) + '</h1>' +
        '<p class="rl-deck">' + esc(p.deck) + '</p>' +
        '<i class="rl-rule"></i>' +
        '<div class="rl-body">' + proseHTML(b.prose, { drop: true }) + creditsHTML(b.credits) + '</div>' +
        '<div class="rl-meta">' +
          mrows(postRows(p), 'dark') +
          tagsHTML(p) +
          '<div class="rl-act">' + igBtn(p) + '<span class="rl-handle">@motfmag</span></div>' +
        '</div>' +
      '</div>' +
      chrome('ISSUE 01 · REEL', 'NO.' + pad(p.no) + ' · ' + p.date_kr, noL, noR) + overlays(true) + '</article>';
  }

  /* ==========================================================================
     SPREAD 26 — 판권(COLOPHON) + 뒷표지(BACK COVER)
     ========================================================================== */
  function spEnd() {
    var rows = [
      ['발행', 'MOTF MAGAZINE — 인터랙티브 온라인 매거진 (정적 HTML · CSS · JS). 2026년 12월 수집·발행.'],
      ['수록', '인스타그램 @motfmag 공개 게시물 ' + N + '편 (2025.12.28 – 2026.11.24)'],
      ['공개 범위', '로그인 없이 볼 수 있는 공개 게시물 기준으로 수집했습니다. Instagram 로그인 벽 이후의 영역은 포함하지 않았습니다.'],
      ['이미지', '각 게시물의 공개 대표 이미지를 로컬(assets/posts)에 저장해 수록.'],
      ['텍스트', '각 게시물의 실제 캡션을 원문 발췌. 헤드라인과 데크는 캡션·표지 문구에서 편집했습니다.'],
      ['계정', '[ MOTF Archive ] Choreography · Process · Movement — Directed by @m__ofthefuture'],
      ['링크', 'instagram.com/motfmag · youtube.com/@motfofficial']
    ];
    var l =
      '<div class="cl-l">' +
        '<div class="cl-bignum" aria-hidden="true">52</div>' +
        '<div class="op-kicker"><span>이 매거진에 대하여</span><i></i><span>COLOPHON</span></div>' +
        '<h2 class="cl-title">MOTF MAGAZINE<br>ISSUE 01 · ARCHIVE</h2>' +
        '<ul class="cl-list">' + rows.map(function (r) { return '<li><span class="k">' + esc(r[0]) + '</span><span class="v">' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>' +
        '<p class="cl-note">모든 게시물과 이미지의 권리는 @motfmag와 원 아티스트에게 있습니다. 각 게시물의 <b>VIEW ON INSTAGRAM ↗</b> 버튼으로 인스타그램 원문을 확인하실 수 있습니다.</p>' +
      '</div>';
    var r =
      '<div class="cl-back">' +
        '<div class="cl-back-in">' +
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
      '</div>';
    return '<article class="spread t-end" data-spread="26">' + l + r +
      chrome('COLOPHON', 'BACK COVER', 52, 53) + overlays() + '</article>';
  }

  function overlays(dark) {
    return '<div class="sp-shade' + (dark ? ' dark' : '') + '" aria-hidden="true"></div>' +
      '<div class="sp-gutter' + (dark ? ' dark' : '') + '" aria-hidden="true"></div>' +
      '<svg class="sp-curve" viewBox="0 0 1160 760" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + CP.top + '" fill="none" stroke="rgba(58,48,32,.42)" stroke-width="4"/>' +
      '<path d="' + CP.hi + '" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.4"/>' +
      '<path d="' + CP.bot + '" fill="none" stroke="rgba(48,40,26,.40)" stroke-width="4"/>' +
      '<path d="' + CP.eb + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>' +
      '</svg>';
  }

  /* ---------- 표지 (닫힌 3D 표지 + 오픈 애니메이션 leaf 앞면 공용) ---------- */
  var COVER_SIDE = [
    'WayV — Vision Wings', 'Stray Kids — SLASH', 'ALL(H)OURS — DANG DANG', 'Kep1er — KILLA', 'TWS — HOT BLUE SHOES'
  ];
  function barcode(seed) {
    var h = 0, i;
    for (i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) & 0x7fffffff;
    function rnd() { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; }
    var x = 0, bars = '';
    while (x < 94) {
      var w = 0.7 + Math.floor(rnd() * 2.4) * 0.7;
      bars += '<rect x="' + x.toFixed(1) + '" y="0" width="' + w.toFixed(1) + '" height="26" fill="#111"/>';
      x += w + 0.9 + Math.floor(rnd() * 2) * 0.8;
    }
    return '<svg viewBox="0 0 100 26" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + bars + '</svg>';
  }
  function coverInner() {
    var p = POSTS[0];
    return '' +
      '<div class="cov-band">' +
        '<img class="cov-logo" src="assets/motf-logo-ink.png" alt="MOTF" draggable="false">' +
        '<div class="cov-mast-r"><b>MAGAZINE</b><span>ISSUE 01 · ARCHIVE</span><span>DEC 2025 — NOV 2026</span></div>' +
      '</div>' +
      '<div class="cov-photo"><img src="' + p.image + '" alt="MOTF MAGAZINE ISSUE 01 Cover — ' + esc(p.short) + '" draggable="false"></div>' +
      '<div class="cov-scrim" aria-hidden="true"></div>' +
      '<div class="cov-side cov-side-l" aria-hidden="true">' + COVER_SIDE.map(function (t) { return '<span>' + t + '</span>'; }).join('<i>·</i>') + '</div>' +
      '<div class="cov-topline"><span>@motfmag</span><span>24 STORIES · CHOREOGRAPHY · PROCESS · MOVEMENT</span></div>' +
      '<div class="cov-story">' +
        '<span class="k">COVER STORY · NO.01</span>' +
        '<h1>' + headHTML(p) + '</h1>' +
        '<span class="d">' + esc(p.date_en) + ' — ' + esc(p.kicker) + '</span>' +
      '</div>' +
      '<div class="cov-barcode">' + barcode('motf-magazine-01') + '<span class="bnum">ISSUE 01 · MOTF</span></div>' +
      '<div class="cov-cta"><span>CLICK TO OPEN</span></div>' +
      '<div class="cov-groove" aria-hidden="true"></div>' +
      '<div class="cov-sheen" aria-hidden="true"></div>';
  }

  /* ---------- 스프레드 라우터 ---------- */
  function renderSpread(s) {
    if (s === 1) return spOpening(1);
    if (s >= 2 && s <= 25) {
      var p = POSTS[s - 2];
      var t = TPL[p.no] || 'serif';
      var noL = 2 * s, noR = 2 * s + 1;
      if (t === 'collage') return tplCollage(p, noL, noR);
      if (t === 'reel') return tplReel(p, noL, noR);
      if (t === 'full') return tplFull(p, noL, noR);
      if (t === 'poster') return tplPoster(p, noL, noR);
      return tplSerif(p, noL, noR);
    }
    if (s === 26) return spEnd();
    return '';
  }
  function halfHTML(s, side) {
    return '<div class="leaf-clip ' + (side === 'R' ? 'right' : 'left') + '">' + renderSpread(s) + '</div>';
  }

  /* ==========================================================================
     모바일 페이지 (390px) — 한 장씩, 큼직한 가독성
     페이지: 0 표지 · 1 목차 · 2..25 게시물 · 26 판권
     ========================================================================== */
  var M_TOTAL = N + 3; // 27

  function mCover() {
    var p = POSTS[0], cr = cropOf(1);
    return '<article class="mpage m-cover" data-flat="0">' +
      '<div class="mp-card">' +
        '<div class="mc-3d">' +
          '<div class="mc-band">' +
            '<img class="mc-logo" src="assets/motf-logo-ink.png" alt="MOTF" draggable="false">' +
            '<div class="mc-mast"><b>MAGAZINE</b><span>ISSUE 01 · ARCHIVE</span></div>' +
          '</div>' +
          '<div class="mc-photo"><img src="' + p.image + '" alt="MOTF MAGAZINE ISSUE 01 Cover — ' + esc(p.short) + '" style="object-position:' + cr.pos + '" draggable="false"></div>' +
          '<div class="mc-scrim"></div>' +
          '<div class="mc-story"><span class="k">COVER STORY · NO.01</span><h1>' + headHTML(p) + '</h1><span class="d">' + p.date_en + ' — ' + esc(p.kicker) + '</span></div>' +
          '<div class="mc-barcode">' + barcode('motf-magazine-01') + '<span>ISSUE 01 · MOTF</span></div>' +
        '</div>' +
        '<div class="mc-meta"><span>@motfmag</span><span>' + N + ' STORIES</span><span>2025.12 — 2026.11</span></div>' +
        '<div class="mc-cta">TAP TO OPEN →</div>' +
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
        '<div class="mp-rf"><span>NO.</span><span>STORY</span><span>PAGE</span></div>' +
      '</div>' +
      '</article>';
  }

  function mPost(p) {
    var b = parseBody(p), cr = cropOf(p.no);
    var dark = p.type === 'reel';
    var extra = (p.extra && p.extra.items && p.extra.items.length) ? extraHTML(p, 'm') : '';
    return '<article class="mpage m-post' + (dark ? ' dark' : '') + '" data-flat="' + (2 + p.no - 1) + '">' +
      '<div class="mp-card">' +
        '<div class="mp-rh"><span>MOTF MAGAZINE</span><span>NO.' + pad(p.no) + ' · ' + typeLabel(p.type) + '</span></div>' +
        '<figure class="mp-shot ' + (dark ? 'dark' : '') + '"><img src="' + p.image + '" alt="' + esc(p.artist + ' — ' + p.short) + '"' + (dark ? '' : ' style="object-position:' + cr.pos + '"') + ' draggable="false">' + (dark ? '<span class="mp-play"></span>' : '') + '</figure>' +
        '<div class="mp-kick"><span class="tag' + (dark ? ' dark' : '') + '">' + typeLabel(p.type) + '</span><span>' + esc(p.kicker) + ' — ' + p.date_kr + '</span></div>' +
        '<h1 class="mp-hl">' + headHTML(p) + '</h1>' +
        '<p class="mp-deck">' + esc(p.deck) + '</p>' +
        '<div class="mp-body">' + proseHTML(b.prose, { drop: true }) + creditsHTML(b.credits) + extra + '</div>' +
        '<dl class="mp-meta">' + postRows(p).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
        tagsHTML(p, 'm') +
        '<a class="ig-btn m" href="' + p.url + '" target="_blank" rel="noopener">VIEW ON INSTAGRAM ↗</a>' +
        '<div class="mp-rf mt"><span>MOTF MAGAZINE — NO.' + pad(p.no) + '</span><span>@motfmag</span></div>' +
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
          '<li><span class="k">텍스트</span><span class="v">각 게시물의 실제 캡션 원문 발췌. 헤드라인과 데크는 캡션·표지 문구에서 편집했습니다.</span></li>' +
          '<li><span class="k">권리</span><span class="v">모든 게시물과 이미지의 권리는 @motfmag와 원 아티스트에게 있습니다.</span></li>' +
        '</ul>' +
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
  var coverLayer = document.getElementById('coverLayer');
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
  var hint = document.getElementById('hint');

  var mqMobile = window.matchMedia('(max-width: 820px)');
  var SPREADS = 26, TOTAL = 53;
  var state = { open: false, spread: 1, busy: false, mflat: 0 };
  var TIMING = { openBook: 820, openFlip: 980, flip: 820, closeBook: 780, closeFlip: 820 };

  /* ---------- 종이 두께(page stack edges) 생성 ---------- */
  function buildStacks() {
    var NSTACK = 15, i, sh, t;
    var pal = ['#f6f2ea', '#ebe5d8', '#ddd6c6', '#f1ece1', '#d2cbb9', '#e8e2d4'];
    function sheetColor(k) { return pal[k % pal.length]; }
    stackL.innerHTML = ''; stackR.innerHTML = ''; stackB.innerHTML = '';
    for (i = 0; i < NSTACK; i++) {
      /* 왼쪽 바깥 스택 */
      sh = document.createElement('i'); sh.className = 'sheet';
      t = i + 1;
      sh.style.cssText = 'left:' + (-(t * 1.28)).toFixed(2) + 'px;top:' + (2.0 + t * 0.74).toFixed(2) + 'px;bottom:' + (2.2 + t * 0.6).toFixed(2) + 'px;width:' + (4.2 + i * 0.16).toFixed(2) + 'px;background:' + sheetColor(i) + ';z-index:' + (30 - i) + ';';
      stackL.appendChild(sh);
      /* 오른쪽 바깥 스택 */
      sh = document.createElement('i'); sh.className = 'sheet';
      sh.style.cssText = 'right:' + (-(t * 1.28)).toFixed(2) + 'px;top:' + (2.0 + t * 0.74).toFixed(2) + 'px;bottom:' + (2.2 + t * 0.6).toFixed(2) + 'px;width:' + (4.2 + i * 0.16).toFixed(2) + 'px;background:' + sheetColor(i + 1) + ';z-index:' + (30 - i) + ';';
      stackR.appendChild(sh);
      /* 아래쪽 스택 */
      sh = document.createElement('i'); sh.className = 'sheet';
      sh.style.cssText = 'bottom:' + (-(t * 1.05)).toFixed(2) + 'px;left:' + (3 + t * 0.42).toFixed(2) + 'px;right:' + (3 + t * 0.42).toFixed(2) + 'px;height:' + (3.4 + i * 0.14).toFixed(2) + 'px;background:' + sheetColor(i + 3) + ';z-index:' + (30 - i) + ';';
      stackB.appendChild(sh);
    }
  }

  /* ---------- 데스크톱 ---------- */
  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min((vw - 108) / 1216, (vh - 126) / 796);
    s = Math.max(0.32, Math.min(s, 1.08));
    document.documentElement.style.setProperty('--s', s.toFixed(4));
  }

  function desktopInit() {
    mwrap.innerHTML = '';
    mwrap.style.display = '';
    leaf.className = 'leaf';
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
  }
  /* 페이지 넘김 중 배경: 왼쪽 반은 한 스프레드, 오른쪽 반은 다른 스프레드 (진짜 책처럼) */
  function setMixedSpread(leftS, rightS) {
    spreadLayer.innerHTML =
      '<div class="mix-l">' + renderSpread(leftS) + '</div>' +
      '<div class="mix-r">' + renderSpread(rightS) + '</div>';
    spreadLayer.className = 'spread-layer mix';
  }

  function openBook(target) {
    if (state.open || state.busy) return;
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
    if (!state.open || state.busy) return;
    state.busy = true;
    // leaf 뒷면(= 스프레드 1 왼쪽 반) 이 왼쪽에 놓인 채로 시작 → 앞면(표지)이 오른쪽으로 덮는다
    setSpread(1);
    spreadLayer.classList.add('clip-l');
    leafF.innerHTML = '<div class="cover-art in-leaf">' + coverInner() + '</div>';
    leafB.innerHTML = halfHTML(1, 'L');
    leaf.className = 'leaf from-right';             // rotateY(-180deg) — 왼쪽 위에 놓임
    book.className = 'book closing';
    bookScale.className = 'book-scale closing';
    void leaf.offsetWidth;
    leaf.classList.add('flipping-back');            // rotateY -180 → 0
    updateUI();
    window.setTimeout(function () {
      leaf.className = 'leaf';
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
      // 오른쪽 면이 왼쪽으로 넘어감: leaf 앞면 = 현재 오른쪽 반, 뒷면 = 다음 스프레드 왼쪽 반
      leafF.innerHTML = halfHTML(cur, 'R');
      leafB.innerHTML = halfHTML(ns, 'L');
      leaf.className = 'leaf from-right';
      setMixedSpread(cur, ns);
      void leaf.offsetWidth;
      leaf.classList.add('flipping');
    } else {
      // 왼쪽 면이 오른쪽으로 되돌아감: leaf 앞면 = 이전 스프레드 오른쪽 반, 뒷면 = 현재 왼쪽 반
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
    if (state.busy) return;
    if (!state.open) { openBook(1); return; }
    if (state.spread >= SPREADS) return;
    flipTo(state.spread + 1, 1);
  }
  function prev() {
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
  function nextFlat() { mobileRender(state.mflat + 1, 1); }
  function prevFlat() { mobileRender(state.mflat - 1, -1); }
  function goFlat(n) { mobileRender(n, n >= state.mflat ? 1 : -1); }

  /* ---------- UI ---------- */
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
    }
    hint.style.opacity = (!mobile && !state.open) ? '1' : '0';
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
    if (state.busy) return;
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
  btnToc.addEventListener('click', function () {
    if (mqMobile.matches) goFlat(1); else jumpSpread(1);
  });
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
      mobileRender(state.mflat, 0);
    } else {
      desktopInit();
    }
  }
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onModeChange);
  else if (mqMobile.addListener) mqMobile.addListener(onModeChange);
  window.addEventListener('resize', function () { if (!mqMobile.matches) { fit(); updateUI(); } });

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
    tpl: TPL, crops: CROPS,
    next: next, prev: prev, open: openBook, close: closeBook,
    jumpSpread: jumpSpread, goFlat: goFlat, nextFlat: nextFlat, prevFlat: prevFlat,
    renderSpread: renderSpread, renderMobile: renderMobile, mobilePageNo: mobilePageNo,
    parseBody: function (no) { return parseBody(POSTS[no - 1]); }
  };
})();
