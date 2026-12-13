/* 백운당 진입 랜딩 · 웹툰 프롤로그 — 전 상품 공용
   마켓에서 항목을 누르면 ① 풀스크린 9:16 포스터 → ② 상품별 4컷 프롤로그 → ③ 1문 1답.
   · ?r=<id>  보관함에서 다시 열 때: 랜딩·웹툰을 건너뛰고 바로 결과로 (기록이 없으면 랜딩을 보여 준다)
   · ?entry=0 랜딩 없이 폼부터 (검수용)
   카피는 js/entries.js 가 상품별로 갖는다. */
(function (global) {
  'use strict';

  var DOC = document;

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(global.location.search || '');
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }
  function hasParam(name) {
    return new RegExp('[?&]' + name + '=').test(global.location.search || '');
  }
  function pad2(n) { n = +n || 0; return (n < 10 ? '0' : '') + n; }

  var page = (global.location.pathname.split('/').pop() || 'index').replace(/\.html?$/i, '') || 'index';
  var reopen = hasParam('r');
  var noEntry = param('entry') === '0';
  var forceForm = hasParam('form');

  /* 저장된 내 사주가 있으면 오늘의 운세는 포스터·웹툰·폼을 건너뛰고 바로 결과로 (2026-12-14) */
  var storedProfile = null;
  try { storedProfile = (global.BKProfile && global.BKProfile.get()) || null; } catch (e) { }
  var resumeDaily = page === 'daily' && !!storedProfile && !reopen && !noEntry && !forceForm;

  /* 첫 페인트 전에 페이지 본문을 가려 둔다 — 포스터가 늦게 떠도 내용이 비치지 않게 */
  var armed = !reopen && !noEntry && !resumeDaily;
  if (armed) DOC.documentElement.classList.add('entry-on');

  var CFG = null;
  var box = null, frame = null;
  var elPoster = null, elToon = null, cuts = [], ticks = [];
  var whoEl = null, lineEl = null, numEl = null, backBtn = null, nextBtn = null;
  var ci = 0, closed = false;

  /* ── 보관함 → 바로 결과 (이 페이지 전용 엔진이 없는 경우) ── */
  function setVal(ids, v) {
    for (var i = 0; i < ids.length; i++) {
      var el = DOC.getElementById(ids[i]);
      if (el) { el.value = (v === null || v === undefined) ? '' : String(v); return true; }
    }
    return false;
  }
  function pick(sel, attr, val) {
    var list = DOC.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute(attr) === val) { list[i].click(); return true; }
    }
    return false;
  }
  function submitForm(f) {
    if (!f) return;
    try {
      if (typeof f.requestSubmit === 'function') f.requestSubmit();
      else f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    } catch (e) { }
  }
  function restoreDirect() {
    if (global.BKRead) return true;                 /* 상품 페이지 엔진이 같은 일을 한다 */
    var id = param('r');
    if (!id || !global.BKStore) return false;
    var rec = null;
    try { rec = global.BKStore.get(id); } catch (e) { }
    if (!rec || !rec.people || !rec.people.length) return false;
    var me = rec.people[0] || {}, ex = rec.people[1];

    setVal(['name', 'myName'], me.name);
    setVal(['birthY', 'myY'], me.y);
    setVal(['birthM', 'myM'], pad2(me.m));
    setVal(['birthD', 'myD'], pad2(me.d));
    setVal(['birthT', 'myT'], (me.hour === null || me.hour === undefined) ? '' : me.hour);
    if (me.gender) {
      if (!pick('[data-gender]', 'data-gender', me.gender)) pick('[data-my-gender]', 'data-my-gender', me.gender);
    }
    if (me.cal === 'lunar') {
      if (!pick('[data-cal]', 'data-cal', 'lunar')) pick('[data-my-cal]', 'data-my-cal', 'lunar');
    }
    if (ex) {
      setVal(['exName'], ex.name);
      if (ex.y) {
        setVal(['exY'], ex.y); setVal(['exM'], pad2(ex.m)); setVal(['exD'], pad2(ex.d));
      } else {
        var unk = DOC.getElementById('exUnknown');
        if (unk && !unk.checked) { unk.checked = true; unk.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      if (ex.gender) pick('[data-ex-gender]', 'data-ex-gender', ex.gender);
    }
    if (rec.worry) pick('[data-worry]', 'data-worry', rec.worry);

    var f = DOC.getElementById('sajuForm') || DOC.getElementById('reunionForm') || DOC.querySelector('form.funnel__panel');
    setTimeout(function () { submitForm(f); }, 340);
    return true;
  }

  /* ── 마크업 ─────────────────────────────── */
  function pitchHtml(c) {
    var k = c.pitch;
    if (!k || !k.lines || !k.lines.length) return '';
    var lis = k.lines.map(function (t, i) {
      return '<li><b>' + ('0' + (i + 1)).slice(-2) + '</b><span>' + t + '</span></li>';
    }).join('');
    return '<div class="ep__pitch" id="epPitch">' +
        (k.kicker ? '<p class="ep__pitchk">' + k.kicker + '</p>' : '') +
        '<ol class="ep__pitchlist">' + lis + '</ol>' +
        (k.punch ? '<p class="ep__punch">' + k.punch + '</p>' : '') +
        (k.fine ? '<p class="ep__pitchfine">' + k.fine + '</p>' : '') +
      '</div>';
  }

  function posterHtml(c) {
    var p = c.poster;
    return '<section class="ep" id="epPoster">' +
        '<div class="ep__scroll" id="epScroll">' +
          '<div class="ep__hero">' +
            '<img class="ep__img" src="' + p.img + '" alt="" fetchpriority="high" decoding="async">' +
            '<span class="ep__shade" aria-hidden="true"></span>' +
            '<header class="ep__top">' +
              '<span class="ep__brand">' +
                '<span class="ep__seal" aria-hidden="true"><span>白</span><span>雲</span><span>堂</span><span>印</span></span>' +
                '<span class="ep__name">백운당</span>' +
              '</span>' +
              '<button class="ep__jump" type="button" id="epJump">바로 보기</button>' +
            '</header>' +
            '<div class="ep__foot">' +
              (p.mark ? '<p class="ep__mark">' + p.mark + '</p>' : '') +
              '<p class="ep__kick">' + p.kicker + '</p>' +
              '<h1 class="ep__title">' + p.title + '</h1>' +
              '<p class="ep__q">' + p.q + '</p>' +
            '</div>' +
          '</div>' +
          pitchHtml(c) +
        '</div>' +
        '<div class="ep__dock">' +
          '<button class="ep__btn" type="button" id="epGo">' + p.cta + '</button>' +
          (p.fine ? '<p class="ep__fine">' + p.fine + '</p>' : '') +
        '</div>' +
      '</section>';
  }

  function toonHtml(c) {
    if (!c.cuts || !c.cuts.length) return '';
    var marks = c.cuts.map(function (k, i) {
      var st = 'object-position:' + (k.pos || '50% 42%') + ';' +
        (k.zoom ? 'transform:scale(' + k.zoom + ');transform-origin:' + (k.origin || '50% 30%') + ';' : '');
      return '<div class="et__cut' + (i === 0 ? ' is-on' : '') + '" data-cut="' + i + '">' +
          '<img src="' + k.img + '" alt="" style="' + st + '"' +
          (i === 0 ? ' fetchpriority="high"' : '') + ' decoding="async">' +
          '<span class="et__veil"></span>' +
        '</div>';
    }).join('');
    var dots = c.cuts.map(function () { return '<i></i>'; }).join('');
    return '<section class="et" id="etToon" hidden>' +
        '<div class="et__cuts">' + marks + '</div>' +
        '<button class="et__tap" type="button" id="etTap" aria-label="다음 컷"></button>' +
        '<div class="et__top"><button class="et__skip" type="button" id="etSkip">건너뛰기</button></div>' +
        '<div class="et__box">' +
          '<p class="et__who" id="etWho"></p>' +
          '<p class="et__line" id="etLine"></p>' +
        '</div>' +
        '<div class="et__bar">' +
          '<button class="et__back" type="button" id="etBack" aria-label="이전 컷">‹</button>' +
          '<span class="et__count"><b id="etNum">1</b> / ' + c.cuts.length +
            '<span class="et__ticks" id="etTicks">' + dots + '</span></span>' +
          '<button class="et__next" type="button" id="etNext">다음</button>' +
        '</div>' +
        '<div class="et__end" id="etEnd" hidden>' +
          '<button class="et__endbtn" type="button" id="etEndBtn">' + (c.endLabel || '사주 넣기') + '</button>' +
          '<p class="et__endfine">' + (c.endFine || '이름과 태어난 날만 있으면 된다') + '</p>' +
        '</div>' +
      '</section>';
  }

  /* ── 동작 ───────────────────────────────── */
  function renderCut() {
    var k = CFG.cuts[ci];
    var endBox = DOC.getElementById('etEnd');
    if (endBox) endBox.hidden = true;
    cuts.forEach(function (el, i) {
      el.classList.toggle('is-on', i === ci);
      el.classList.toggle('is-prev', i < ci);
    });
    whoEl.textContent = k.who || '';
    lineEl.textContent = k.line || '';
    lineEl.className = 'et__line' + (k.narr ? ' is-narr' : '');
    void lineEl.offsetWidth;
    lineEl.classList.add('is-in');
    if (numEl) numEl.textContent = String(ci + 1);
    ticks.forEach(function (t, i) { t.classList.toggle('is-on', i <= ci); });
    if (backBtn) backBtn.disabled = ci === 0;
    if (nextBtn) nextBtn.textContent = ci === CFG.cuts.length - 1 ? '질문으로' : '다음';
    if (elToon) elToon.classList.remove('has-end');
  }

  function next() {
    if (!elToon || elToon.hidden) return;
    if (elToon.classList.contains('has-end')) { finish(); return; }
    if (ci < CFG.cuts.length - 1) { ci += 1; renderCut(); return; }
    var endBox = DOC.getElementById('etEnd');
    if (endBox) endBox.hidden = false;
    elToon.classList.add('has-end');
  }

  function prev() {
    if (!elToon || elToon.hidden) return;
    if (elToon.classList.contains('has-end')) {
      var endBox = DOC.getElementById('etEnd');
      if (endBox) endBox.hidden = true;
      elToon.classList.remove('has-end');
      return;
    }
    if (ci === 0) return;
    ci -= 1;
    renderCut();
  }

  function showToon() {
    if (!CFG.cuts || !CFG.cuts.length) { finish(CFG.onStart); return; }
    if (elPoster) {
      elPoster.classList.add('is-gone');
      setTimeout(function () { if (elPoster) elPoster.hidden = true; }, 340);
    }
    elToon.hidden = false;
    ci = 0;
    renderCut();
    if (box && box.focus) box.focus({ preventScroll: true });
  }

  function toForm() {
    var target = CFG.scroll === false ? null : (CFG.target || '#formSec');
    var el = target ? (DOC.querySelector(target) || DOC.getElementById('form')) : null;
    if (!el) return;
    try {
      global.scrollTo({ top: el.getBoundingClientRect().top + global.pageYOffset, behavior: 'instant' });
    } catch (e) {
      global.scrollTo(0, el.getBoundingClientRect().top + global.pageYOffset);
    }
  }

  function finish(hook) {
    if (!box || closed) return;
    closed = true;
    box.classList.add('is-out');
    DOC.documentElement.classList.remove('entry-on');
    if (typeof hook === 'function') setTimeout(function () { try { hook(); } catch (e) { } }, 40);
    setTimeout(function () {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      box = null;
      toForm();
    }, 440);
  }

  function onKey(e) {
    if (!box) return;
    if (e.key === 'Escape') { finish(); return; }
    if (!elToon || elToon.hidden) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  }

  function bind() {
    elPoster = DOC.getElementById('epPoster');
    elToon = DOC.getElementById('etToon');

    var jump = DOC.getElementById('epJump');
    if (jump) jump.addEventListener('click', function () { finish(); });
    var go = DOC.getElementById('epGo');
    if (go) go.addEventListener('click', function () {
      if (CFG.cuts && CFG.cuts.length) showToon();
      else finish(CFG.onStart);
    });

    if (elToon) {
      cuts = Array.prototype.slice.call(elToon.querySelectorAll('.et__cut'));
      ticks = Array.prototype.slice.call(elToon.querySelectorAll('.et__ticks i'));
      whoEl = DOC.getElementById('etWho');
      lineEl = DOC.getElementById('etLine');
      numEl = DOC.getElementById('etNum');
      backBtn = DOC.getElementById('etBack');
      nextBtn = DOC.getElementById('etNext');
      var tap = DOC.getElementById('etTap');
      var skip = DOC.getElementById('etSkip');
      var endBtn = DOC.getElementById('etEndBtn');
      if (tap) tap.addEventListener('click', function (e) {
        /* 오른쪽·가운데 탭은 다음 컷, 왼쪽 26%는 이전 컷 */
        var r = (frame || tap).getBoundingClientRect();
        var x = (e && typeof e.clientX === 'number' ? e.clientX : r.left + r.width) - r.left;
        if (x >= 0 && x < r.width * 0.26) prev();
        else next();
      });
      if (skip) skip.addEventListener('click', function () { finish(); });
      if (backBtn) backBtn.addEventListener('click', function () { prev(); });
      if (nextBtn) nextBtn.addEventListener('click', function () { next(); });
      if (endBtn) endBtn.addEventListener('click', function () { finish(); });
    }
    DOC.addEventListener('keydown', onKey);
  }

  function build() {
    var c = CFG;
    box = DOC.createElement('div');
    box.className = 'entry' + (c.theme === 'rose' ? ' entry--rose' : '');
    box.id = 'bkEntry';
    box.tabIndex = -1;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', (c.poster.title || '백운당') + ' 시작 화면');
    frame = DOC.createElement('div');
    frame.className = 'entry__frame';
    frame.innerHTML = posterHtml(c) + toonHtml(c);
    box.appendChild(frame);
    DOC.body.appendChild(box);
    bind();
    global.requestAnimationFrame(function () { if (box) box.classList.add('is-in'); });
    if (box.focus) { try { box.focus({ preventScroll: true }); } catch (e) { } }
  }

  /* 저장된 사주로 오늘의 운세를 바로 연다 */
  function resumeRun() {
    if (!global.BKRead || !global.BKRead.autoRun) return;
    try { global.BKRead.autoRun(); } catch (e) { }
  }

  function mount(cfg) {
    CFG = cfg || (global.BK_ENTRIES && global.BK_ENTRIES[page]) || null;
    if (resumeDaily) {
      DOC.documentElement.classList.remove('entry-on');
      if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', resumeRun);
      else setTimeout(resumeRun, 30);
      return;
    }
    if (reopen && restoreDirect()) return;      /* 보관함 재열람 → 바로 결과 */
    if (!armed && !reopen) return;              /* ?entry=0 */
    if (!CFG || !CFG.poster) return;
    if (DOC.body) build();
    else DOC.addEventListener('DOMContentLoaded', build);
  }

  global.BKEntry = {
    mount: mount,
    get armed() { return armed; }
  };

  if (DOC.currentScript && DOC.currentScript.getAttribute('data-auto') === '1') mount();
})(window);
