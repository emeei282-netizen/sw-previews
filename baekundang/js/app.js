/* 백운당 2027 신년운세 — 화면 조립 */
(function () {
  'use strict';

  var M = window.Manseryeok;
  var C = window.BAEGUN;
  var YEAR = C.year;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var state = { gender: '남', calendar: 'solar', leap: false, hour: null, chart: null, summary: null, name: '', unlocked: false };

  var EL_CLASS = { '목': 'el-mok', '화': 'el-hwa', '토': 'el-to', '금': 'el-geum', '수': 'el-su' };
  var EL_COLOR = { '목': 'var(--mok)', '화': 'var(--hwa)', '토': 'var(--to)', '금': 'var(--geum)', '수': 'var(--su)' };
  var EL_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var PILLAR_LABEL = { year: '년주', month: '월주', day: '일주', hour: '시주' };
  var PILLAR_LABEL_H = { year: '年柱', month: '月柱', day: '日柱', hour: '時柱' };
  var BRANCH_POS = { year: '년지', month: '월지', day: '일지', hour: '시지' };
  var POS_NAME = { year: '년지', month: '월지', day: '일지', hour: '시지' };
  var POS_MEAN = { year: '초년과 집안', month: '부모와 직장', day: '배우자와 내 몸', hour: '자식과 말년' };

  function ganji(stem, branch) { return M.STEMS[stem] + M.BRANCHES[branch]; }
  function ganjiKo(stem, branch) { return M.STEMS_KO[stem] + M.BRANCHES_KO[branch]; }

  /* 받침에 맞춘 조사 */
  function hasJong(s) {
    var ch = String(s).charCodeAt(String(s).length - 1);
    if (ch >= 0xAC00 && ch <= 0xD7A3) return (ch - 0xAC00) % 28 !== 0;
    return false;
  }
  function iga(s) { return s + (hasJong(s) ? '이' : '가'); }
  function eun(s) { return s + (hasJong(s) ? '은' : '는'); }
  function eul(s) { return s + (hasJong(s) ? '을' : '를'); }
  function gwa(s) { return s + (hasJong(s) ? '과' : '와'); }
  function ida(s) { return s + (hasJong(s) ? '이다' : '다'); }
  function elEun(e) { return e + (hasJong(e) ? '은' : '는'); }
  function elI(e) { return e + (hasJong(e) ? '이' : '가'); }
  function eulEl(e) { return e + (hasJong(e) ? '을' : '를'); }
  function withJosa(text, reading, kind) {
    var pair = { 'i': ['이', '가'], 'e': ['은', '는'], 'g': ['과', '와'], 'eu': ['을', '를'], 'ida': ['이다', '다'] }[kind];
    return text + (hasJong(reading) ? pair[0] : pair[1]);
  }
  function branchRef(b) { return M.BRANCHES_KO[b] + '(' + M.BRANCHES[b] + ')'; }

  /* 글자 수 — 시주를 모르면 여섯 글자다. '여덟 글자'를 고정하지 않는다. */
  function letterWord(chart) { return chart.counts.letters === 8 ? '여덟' : '여섯'; }

  /* ── 초기화 ────────────────────────────── */
  function init() {
    initStory();
    initForm();

    ['#name', '#birthY', '#birthM', '#birthD', '#birthT'].forEach(function (sel) {
      var f = $(sel);
      if (!f) return;
      var clear = function () {
        f.classList.remove('is-bad');
        f.removeAttribute('aria-invalid');
        var box = sel === '#name' ? $('#errName') : (sel === '#birthT' ? null : $('#errDate'));
        if (box) { box.hidden = true; box.textContent = ''; }
        $('#formError').hidden = true;
      };
      f.addEventListener('input', clear);
      f.addEventListener('change', clear);
    });

    $('#openPay').addEventListener('click', openPay);
    $('#stickyBtn').addEventListener('click', openPay);
    $('#payAgree').addEventListener('change', function () {
      $('#payBtn').disabled = !this.checked;
    });
    $('#payBtn').addEventListener('click', function () {
      if (!state.chart) return;
      $('#payModal').hidden = true;
      unlock();
    });
    $$('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { $('#payModal').hidden = true; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#payModal').hidden) $('#payModal').hidden = true;
    });
    $$('.seg--pay .seg__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.seg--pay .seg__btn').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        var hint = { kakao: '카카오톡으로 결제창이 열립니다.', naver: '네이버페이로 결제창이 열립니다.', toss: '토스 앱으로 결제창이 열립니다.', card: '국내 모든 카드사로 결제할 수 있습니다.' };
        $('#payHint').textContent = hint[b.getAttribute('data-pay')];
      });
    });

    $$('[data-scroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-scroll');
        if (t === 'top') {
          if ($('#result').hidden === false) { window.location.reload(); return; }
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        var el = document.getElementById(t);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    renderFaq();
    startTimer();
    initReveal();
    initSticky();
    initHeroVideo();
    if (window.BKProfile) window.BKProfile.mountLoader();
  }

  /* ══════════════════════════════════════════
     5컷 스토리 인트로 — 진입을 막지 않는다
     ══════════════════════════════════════════ */
  var STORY = [
    {
      img: 'img/story-scene.webp', pos: '34% 30%',
      lines: [
        { who: '내레이션', narr: true, text: '동짓달, 해가 짧아지면 백운당의 문이 먼저 열린다.' },
        { who: '백운 도사', text: '“어허, 들어오게. 올해 네가 어디서 막혔는지부터 보자꾸나.”' }
      ]
    },
    {
      img: 'img/story-face.webp', pos: '50% 16%',
      lines: [
        { who: '백운 도사', text: '“2027년은 정미년. 들판의 흙이 다시 무르는 해야.”' },
        { who: '내레이션', narr: true, text: '말은 짧았는데, 방 안의 촛불이 한 번 흔들렸다.' }
      ]
    },
    {
      img: 'img/story-scene.webp', pos: '38% 84%',
      lines: [
        { who: '내레이션', narr: true, text: '부채를 펴자 향 연기가 한 줄로 섰다. 연기가 멈춘 자리가, 그 해의 답이었다.' }
      ]
    },
    {
      img: 'img/story-face.webp', pos: '50% 34%',
      lines: [
        { who: '백운 도사', text: '“네 사주에서 문이 열리는 달은 딱 셋. 그 셋만 알아도 반은 이긴 해야.”' },
        { who: '내레이션', narr: true, text: '손끝이 명식의 한 칸을 짚었다. 거기서 내내 멈춰 있었다.' }
      ]
    },
    {
      img: 'img/story-scene.webp', pos: '22% 60%',
      lines: [
        { who: '백운 도사', text: '“겁내지 말게. 때를 알면 기다림도 겁이 아니야.”' },
        { who: '내레이션', narr: true, text: '명식은 여기 두겠네. 네가 펴 보게.' }
      ]
    }
  ];

  var story = { i: 0, li: 0, typing: false, timer: null, auto: null, full: '', shown: 0, done: false };

  function initStory() {
    var cutsEl = $('#storyCuts');
    if (!cutsEl) return;

    cutsEl.innerHTML = STORY.map(function (c, i) {
      return '<div class="story__cut' + (i === 0 ? ' is-on' : '') + '" data-cut="' + i + '">' +
        '<img src="' + c.img + '" alt="" style="object-position:' + c.pos + '"' +
        (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
        '</div>';
    }).join('');
    $('#storyTicks').innerHTML = STORY.map(function () { return '<i></i>'; }).join('');

    $('#storyTap').addEventListener('click', nextStoryLine);
    $('#storyNext').addEventListener('click', nextStoryLine);
    $('#storyBack').addEventListener('click', prevStoryLine);
    $('#storySkip').addEventListener('click', skipStory);

    document.addEventListener('keydown', function (e) {
      var stage = $('#story');
      if (!stage) return;
      var r = stage.getBoundingClientRect();
      var visible = r.bottom > 80 && r.top < window.innerHeight * .6;
      if (!visible) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); nextStoryLine(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prevStoryLine(); }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) clearTimeout(story.auto);
          else if (!story.typing && !story.done) scheduleAuto();
        });
      }, { threshold: .25 }).observe($('#story'));
    }

    typeStory();
  }

  function showStoryCut(i, li) {
    story.i = i;
    story.li = li || 0;
    $$('.story__cut').forEach(function (c, k) {
      c.classList.toggle('is-on', k === i);
    });
    $('#storyNum').textContent = String(i + 1);
    $$('#storyTicks i').forEach(function (t, k) { t.classList.toggle('is-on', k <= i); });
    $('#storyEnd').classList.remove('is-on');
    var nx = $('#storyNext');
    if (nx) nx.disabled = false;
    story.done = false;
    typeStory();
  }

  function typeStory() {
    var cut = STORY[story.i];
    if (!cut) return;
    var line = cut.lines[story.li];
    clearTimeout(story.timer);
    clearTimeout(story.auto);

    story.full = line.text;
    story.shown = 0;
    story.typing = true;

    var who = $('#storyWho');
    var el = $('#storyLine');
    who.textContent = line.who;
    who.classList.toggle('is-master', line.who !== '내레이션');
    el.className = 'story__line' + (line.narr ? ' is-narr' : '');
    el.textContent = '';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { finishStoryLine(); return; }

    var step = line.narr ? 15 : 23;
    (function tick() {
      story.shown += 1;
      el.textContent = story.full.slice(0, story.shown);
      if (story.shown >= story.full.length) { finishStoryLine(); return; }
      story.timer = setTimeout(tick, step);
    })();
  }

  function finishStoryLine() {
    story.typing = false;
    clearTimeout(story.timer);
    $('#storyLine').textContent = story.full;
    if (isStoryLast()) {
      story.done = true;
      $('#storyEnd').classList.add('is-on');
      var nx = $('#storyNext');
      if (nx) nx.disabled = true;
    } else {
      scheduleAuto();
    }
  }

  function isStoryLast() {
    var cut = STORY[story.i];
    return story.i === STORY.length - 1 && story.li === cut.lines.length - 1;
  }

  function scheduleAuto() {
    clearTimeout(story.auto);
    story.auto = setTimeout(function () {
      if (!story.typing && !story.done) nextStoryLine();
    }, 4400);
  }

  function nextStoryLine() {
    if (story.typing) { finishStoryLine(); return; }
    if (story.done) return;
    var cut = STORY[story.i];
    if (story.li + 1 < cut.lines.length) { story.li += 1; typeStory(); return; }
    if (story.i + 1 < STORY.length) { showStoryCut(story.i + 1, 0); return; }
    finishStoryLine();
  }

  function prevStoryLine() {
    clearTimeout(story.auto);
    if (story.typing) { finishStoryLine(); return; }
    if (story.li > 0) { story.li -= 1; typeStory(); return; }
    if (story.i > 0) {
      var p = story.i - 1;
      showStoryCut(p, STORY[p].lines.length - 1);
    }
  }

  function skipStory() {
    clearTimeout(story.timer);
    clearTimeout(story.auto);
    if (story.typing) {
      story.typing = false;
      $('#storyLine').textContent = story.full;
    }
    var f = $('#form');
    if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ── 폼 ─────────────────────────────────── */
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  var DATE_IDS = ['#birthY', '#birthM', '#birthD'];

  function initForm() {
    DATE_IDS.forEach(function (sel, idx) {
      var el = $(sel);
      if (!el) return;
      var max = idx === 0 ? 4 : 2;
      el.addEventListener('focus', function () { el.select(); });
      el.addEventListener('input', function () {
        var v = digits(el.value).slice(0, max);
        if (el.value !== v) el.value = v;
        if (v.length >= max) {
          var next = DATE_IDS[idx + 1];
          if (next) $(next).focus();
        }
      });
      el.addEventListener('blur', function () {
        var v = digits(el.value);
        if (idx > 0 && v.length === 1) el.value = '0' + v;
      });
    });

    $$('[data-gender]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.gender = b.getAttribute('data-gender');
        $$('[data-gender]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      });
    });

    $$('[data-cal]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.calendar = b.getAttribute('data-cal');
        state.leap = false;
        $$('[data-cal]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        var leapBtn = $('#leapBtn');
        leapBtn.disabled = state.calendar !== 'lunar';
        leapBtn.classList.remove('is-on');
        $('#dateHint').textContent = state.calendar === 'lunar'
          ? '음력으로 넣으면 한국천문연구원 기준으로 양력으로 바꿔 계산합니다.'
          : '양력으로 계산합니다. 연·월·일을 각각 숫자로 넣어 주세요. (예: 1995 / 03 / 21)';
      });
    });

    $('#leapBtn').addEventListener('click', function () {
      if (this.disabled) return;
      state.leap = !state.leap;
      this.classList.toggle('is-on', state.leap);
    });

    $('#sajuForm').addEventListener('submit', onSubmit);
  }

  function readBirth() {
    var y = +digits($('#birthY').value);
    var m = +digits($('#birthM').value);
    var d = +digits($('#birthD').value);
    return { y: y, m: m, d: d };
  }

  /* 칸별 안내 — 제출을 막고 해당 입력칸에 붙인다 */
  function clearFieldErrors() {
    ['#errName', '#errDate', '#formError'].forEach(function (id) {
      var el = $(id);
      if (el) { el.hidden = true; el.textContent = ''; }
    });
    ['#name', '#birthY', '#birthM', '#birthD'].forEach(function (id) {
      var el = $(id);
      if (el) el.classList.remove('is-bad');
    });
  }

  function fieldError(errSel, msg, targetSel) {
    var box = $(errSel);
    if (box) { box.textContent = msg; box.hidden = false; }
    var t = $(targetSel);
    if (t) {
      t.classList.add('is-bad');
      t.setAttribute('aria-invalid', 'true');
      t.focus({ preventScroll: true });
      t.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* ── 제출 ──────────────────────────────── */
  function onSubmit(e) {
    e.preventDefault();
    clearFieldErrors();

    var nameEl = $('#name');
    var name = (nameEl.value || '').trim();
    if (!name) {
      fieldError('#errName', '이름을 넣어 주세요.', '#name');
      return;
    }

    var b = readBirth();
    if (!b.y || !b.m || !b.d) {
      fieldError('#errDate', '생년월일을 모두 넣어 주세요. 연·월·일 세 칸입니다.', !b.y ? '#birthY' : (!b.m ? '#birthM' : '#birthD'));
      return;
    }
    if (b.y < 1900 || b.y > 2026) {
      fieldError('#errDate', '태어난 해는 1900년부터 2026년까지 넣을 수 있습니다.', '#birthY');
      return;
    }
    if (b.m < 1 || b.m > 12) {
      fieldError('#errDate', '달은 1월부터 12월까지입니다. 두 자리로 넣어 주세요.', '#birthM');
      return;
    }
    var dayMax = state.calendar === 'lunar' ? 30 : new Date(b.y, b.m, 0).getDate();
    if (b.d < 1 || b.d > dayMax) {
      fieldError('#errDate', state.calendar === 'lunar'
        ? '음력은 1일부터 30일까지 넣을 수 있습니다.'
        : b.m + '월은 ' + dayMax + '일까지 있습니다.', '#birthD');
      return;
    }

    var tVal = $('#birthT').value;
    var hour = tVal === '' ? null : +tVal;
    var input = { y: b.y, m: b.m, d: b.d, hour: hour, calendar: state.calendar, leap: state.leap };

    var chart = M.buildChart(input);
    if (!chart || chart.error) {
      err.hidden = false;
      err.textContent = chart && chart.error === 'lunar_invalid'
        ? '그 음력 날짜는 달력에 없습니다. 윤달 표시나 날짜를 다시 확인해 주세요.'
        : '계산할 수 없는 날짜입니다. 생년월일을 다시 확인해 주세요.';
      return;
    }

    state.chart = chart;
    state.hour = hour;
    state.name = name;
    state.worry = window.__bk_worry || '';
    /* 내 사주 프로필 — 이 기기에만 (localStorage) */
    if (window.BKProfile) {
      window.BKProfile.set({
        name: name, gender: state.gender, cal: state.calendar, leap: state.leap,
        y: b.y, m: b.m, d: b.d, hour: hour
      });
    }
    if (window.BKStore) {
      state.recId = window.BKStore.save({
        product: 'sinnyeon', title: '2027 신년운세', master: '백운 도사',
        people: [{ role: '나', name: name, y: b.y, m: b.m, d: b.d, hour: hour, cal: state.cal, leap: state.leap, gender: state.gender }],
        unlocked: !!state.unlocked
      });
    }
    document.title = '백운당 · ' + (state.name || '당신') + '의 2027 신년운세';

    showLoading(function () {
      renderResult(chart);
      $('#loading').hidden = true;
      var res = $('#result');
      res.style.display = '';
      res.hidden = false;
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  function showLoading(done) {
    var _ae = document.activeElement;
    if (_ae && (_ae.tagName === 'INPUT' || _ae.tagName === 'SELECT' || _ae.tagName === 'TEXTAREA')) { try { _ae.blur(); } catch (e) { } }
    var steps = [
      '생년월일을 절기 시각에 맞추는 중',
      '명식의 오행을 세는 중',
      '2027 정미년과 마주 세우는 중',
      '백운 도사의 문장을 고르는 중'
    ];
    var box = $('#loading');
    box.hidden = false;
    $$('main > section').forEach(function (s) {
      if (s.id !== 'loading' && s.id !== 'result') s.style.display = 'none';
    });
    $('#result').style.display = 'none';
    $('#result').hidden = true;
    window.scrollTo({ top: 0, behavior: 'auto' });

    var i = 0;
    var timer = setInterval(function () {
      i = Math.min(i + 1, steps.length - 1);
      var el = $('#loadingStep');
      el.style.opacity = '0';
      setTimeout(function () {
        el.textContent = steps[i];
        el.style.opacity = '1';
      }, 160);
    }, 700);

    setTimeout(function () {
      clearInterval(timer);
      done();
    }, 3050);
  }

  function renderFaq() {
    $('#faqList').innerHTML = C.faq.map(function (f) {
      return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>';
    }).join('');
  }

  /* ── 결과 렌더 ─────────────────────────── */
  function renderResult(chart) {
    var name = state.name;
    $('#resultName').textContent = name ? name + '님의 명식' : '당신의 명식';

    var p = chart.pillars;
    var line1 = [p.year, p.month, p.day, p.hour].filter(Boolean).map(function (x) { return ganji(x.stem, x.branch); }).join(' · ');
    var dateStr = (chart.solar.y) + '.' + pad(chart.solar.m) + '.' + pad(chart.solar.d);
    var JISI = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];
    var timeStr = ' 시간 모름';
    if (chart.hasTime) {
      var hb = chart.pillars.hour.branch;
      var hStart = (hb * 2 + 23) % 24;
      var hEnd = (hStart + 2) % 24;
      timeStr = ' ' + JISI[hb] + '(' + pad(hStart) + ':00~' + pad(hEnd) + ':00)';
    }
    var line2 = '양력 ' + dateStr + timeStr;
    if (chart.lunar) line2 += ' · 음력 ' + chart.lunar.y + '.' + pad(chart.lunar.m) + '.' + pad(chart.lunar.d) + (chart.lunar.leap ? ' (윤달)' : '');
    $('#resultMeta').innerHTML = '<span class="result__meta-h">' + esc(line1) + '</span><span>' + esc(line2) + '</span>';

    var wl = $('#worryLine');
    if (wl) {
      var w = state.worry || window.__bk_worry || '';
      wl.textContent = w ? '고민 · ' + w : '';
      wl.hidden = !w;
    }

    var summary = M.summarizeYear(chart, YEAR);
    state.summary = summary;

    renderVerdict(chart, summary);
    renderChart(chart);
    renderIlgan(chart);
    renderOhaeng(chart);
    renderSaewoon(chart, summary);
    renderThree(summary);
    renderTeaser(chart, summary);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function formatMonths(months) {
    if (!months.length) return '뚜렷한 때 없음';
    var out = [], start = months[0], prev = months[0];
    for (var i = 1; i <= months.length; i++) {
      var cur = months[i];
      if (cur !== undefined && cur === prev + 1) { prev = cur; continue; }
      out.push(start === prev ? start + '월' : start + '월~' + prev + '월');
      start = prev = cur;
    }
    return out.join(', ');
  }

  /* ── 판정 ──────────────────────────────── */
  var RANK_TG = { '비견': 0.6, '겁재': -1, '식신': 2, '상관': 0.6, '편재': 1, '정재': 2, '편관': -1, '정관': 1.5, '편인': -0.4, '정인': 1.2 };
  var RANK_REL = { '충': -1.5, '합': 1.5, '형': -1.5, '원진': -1, '해': -0.5, '삼합': 2 };
  var GRADES = [
    { key: '대길', min: 3.2, cls: 'grade-pill--top' },
    { key: '길', min: 1.5, cls: '' },
    { key: '중길', min: -0.2, cls: '' },
    { key: '소길', min: -1.9, cls: 'grade-pill--low' },
    { key: '평', min: -99, cls: 'grade-pill--low' }
  ];

  function rankOf(s) {
    var v = RANK_TG[s.tenGod] || 0;
    var seen = {};
    s.relations.forEach(function (r) {
      if (seen[r.type]) return;
      seen[r.type] = 1;
      v += (RANK_REL[r.type] || 0);
    });
    var good = 0, bad = 0;
    s.months.forEach(function (m) {
      if (m.grade === '길') good += 1;
      else if (m.grade === '주의') bad += 1;
    });
    return v + (good - bad) * 0.16;
  }

  function renderVerdict(chart, s) {
    var r = rankOf(s);
    var grade = GRADES[GRADES.length - 1];
    for (var i = 0; i < GRADES.length; i++) {
      if (r >= GRADES[i].min) { grade = GRADES[i]; break; }
    }
    var gEl = $('#verdictGrade');
    gEl.textContent = grade.key;
    gEl.className = 'grade-pill ' + (grade.cls || '');
    $('#verdictYear').textContent = YEAR + ' ' + C.yearName + ' · 세운 ' + ganji(s.saewoon.stem, s.saewoon.branch);

    var dm = chart.dayMaster.stem;
    $('#verdictWho').textContent = (state.name ? state.name + '님' : '당신') + ' · ' + M.STEMS[dm] + EL_HANJA[chart.dayMaster.element] + ' 일간 · ' + C.ilgan[M.STEMS[dm]].title;
    $('#verdictLine').textContent = YEAR + '년, ' + (C.verdict[s.tenGod] || C.tenGods[s.tenGod].keyword + '의 해');

    var nums = [
      { l: '문이 열리는 달', v: s.best.month + '월' },
      { l: '숨을 고를 달', v: s.worst.month + '월' },
      { l: '올해의 결', v: C.tenGods[s.tenGod].keyword }
    ];
    $('#verdictNums').innerHTML = nums.map(function (n) {
      return '<div class="verdict__num"><span>' + esc(n.l) + '</span><b>' + esc(n.v) + '</b></div>';
    }).join('');
  }

  function renderChart(chart) {
    var order = ['year', 'month', 'day', 'hour'].filter(function (k) { return chart.pillars[k]; });
    var root = $('#chart');
    root.className = 'chart' + (order.length === 3 ? ' is-three' : '');
    root.innerHTML = order.map(function (k) {
      var p = chart.pillars[k];
      var lab = chart.labels[k];
      var god = k === 'day' ? '일간' : lab.stemGod;
      return '<div class="pillar">' +
        '<div class="pillar__label">' + PILLAR_LABEL_H[k] + ' ' + PILLAR_LABEL[k] + '</div>' +
        '<div class="pillar__god">' + esc(god) + '</div>' +
        '<span class="pillar__char">' + M.STEMS[p.stem] + '</span>' +
        '<span class="pillar__ko">' + M.STEMS_KO[p.stem] + '</span>' +
        '<span class="pillar__el ' + EL_CLASS[M.STEM_ELEM[p.stem]] + '">' + EL_HANJA[M.STEM_ELEM[p.stem]] + '</span>' +
        '<span class="pillar__char">' + M.BRANCHES[p.branch] + '</span>' +
        '<span class="pillar__ko">' + M.BRANCHES_KO[p.branch] + '</span>' +
        '<span class="pillar__el ' + EL_CLASS[M.BRANCH_ELEM[p.branch]] + '">' + EL_HANJA[M.BRANCH_ELEM[p.branch]] + '</span>' +
        '<div class="pillar__god" style="margin:8px 0 0;color:var(--muted-2)">' + esc(lab.branchGod) + '</div>' +
        '</div>';
    }).join('');
    $('#chartNote').textContent = chart.hasTime
      ? '입춘과 12절의 절입 시각으로 연주·월주를 세우고, 일진은 1900년 기준으로 역산했습니다. 작은 글씨는 일간과의 십신입니다.'
      : '태어난 시간을 몰라 시주를 비우고 세 기둥으로 보았습니다. 시간을 알면 풀이가 한 겹 더 깊어집니다.';
  }

  function renderIlgan(chart) {
    var dm = chart.dayMaster.stem;
    var info = C.ilgan[M.STEMS[dm]];
    var el = chart.dayMaster.element;
    $('#ilganHanja').textContent = M.STEMS[dm];
    $('#ilganEl').textContent = M.STEMS[dm] + EL_HANJA[el] + ' · ' + info.title;
    $('#ilganKeys').textContent = info.keys.join(' · ');
    $('#ilganBody').innerHTML = info.lines.map(function (l, i) {
      var t = (i === 0 && state.name) ? state.name + '님은 ' + l : l;
      return '<p>' + esc(t) + '</p>';
    }).join('');
  }

  function renderOhaeng(chart) {
    var c = chart.counts;
    var L = letterWord(chart);
    var bar = $('#ohaengBar');
    bar.innerHTML = M.ELEMENTS.map(function (e) {
      var pct = c.ratio[e] * 100;
      if (pct === 0) return '';
      return '<span class="ohaeng__seg" style="width:' + pct + '%;background:' + EL_COLOR[e] + '"></span>';
    }).join('');
    $('#ohaengLegend').innerHTML = M.ELEMENTS.map(function (e) {
      return '<div class="ohaeng__item"><b class="' + EL_CLASS[e] + '">' + EL_HANJA[e] + '</b>' +
        '<span>' + e + ' ' + c.counts[e] + ' · ' + Math.round(c.ratio[e] * 100) + '%</span></div>';
    }).join('');

    var strong = c.strongest, weak = c.weakest;
    var lines = [];
    lines.push(L + ' 글자 가운데 ' + iga(strong) + ' ' + c.counts[strong] + '개로 가장 두텁다. ' + C.elements[strong].nature);
    if (c.counts[strong] >= 3) lines.push(C.elements[strong].over);
    if (c.missing.length) {
      lines.push('빈 자리는 ' + ida(c.missing.join(', ')) + '. ' + C.elements[c.missing[0]].lack);
    } else {
      lines.push('다섯 기운이 모두 갖춰져 있다. 크게 기우는 데가 없으니, 때에 따라 골라 쓰면 된다.');
    }
    if (c.missing.indexOf(weak) < 0) {
      lines.push('가장 얇은 기운도 ' + weak + '. ' + C.elements[weak].lack);
    }
    $('#ohaengRead').textContent = lines.join(' ');
    $('#ohaengCap').textContent = L + ' 글자 기준';
  }

  function renderSaewoon(chart, s) {
    var sw = s.saewoon;
    var tg = s.tenGod, bg = s.branchGod;
    var keys = [C.tenGods[tg].keyword, C.tenGods[bg].keyword];
    s.relations.forEach(function (r) {
      var k = relKeyword(r.type);
      if (k && keys.indexOf(k) < 0) keys.push(k);
    });
    $('#saewoonKeys').innerHTML = keys.slice(0, 4).map(function (k, i) {
      return '<span class="key' + (i === 0 ? ' key--jusa' : '') + '">' + esc(k) + '</span>';
    }).join('');

    $('#myeonggu').textContent = C.myeonggu[tg];

    var dm = chart.dayMaster.stem;
    var p1 = YEAR + '년 ' + C.yearName + '의 하늘에는 ' + M.STEMS[sw.stem] + '(' + M.STEMS_KO[sw.stem] + ')' + M.STEM_ELEM[sw.stem] + '가 앉고, ' +
      '땅에는 ' + M.BRANCHES[sw.branch] + '(' + M.BRANCHES_KO[sw.branch] + ')' + M.BRANCH_ELEM[sw.branch] + '가 깔린다. ' +
      '네 일간 ' + M.STEMS[dm] + M.ELEMENTS_HANJA[chart.dayMaster.element] + '(' + M.STEMS_KO[dm] + chart.dayMaster.element + ')' + (hasJong(chart.dayMaster.element) ? '과는 ' : '와는 ') + tg + '의 자리에서 만난다. ' +
      C.tenGods[tg].work;
    var p2;
    if (s.relations.length) {
      p2 = '땅에서 미' + '(未)토가 ' + relationPhrase(s.relations) + '으로 얽힌다. ' + C.relations[s.relations[0].type].line;
    } else {
      p2 = '땅에서는 크게 부딪히는 자리가 없다. 판을 새로 벌이기보다 이미 잡은 것을 다지는 쪽이 맞다.';
    }
    var p3 = '미토 속의 기운은 ' + ida(bg) + '. ' + C.tenGods[bg].month + '이라, ' + withJosa(C.tenGods[tg].keyword, C.tenGods[tg].keyword, 'g') + ' ' + withJosa(C.tenGods[bg].keyword, C.tenGods[bg].keyword, 'i') + ' 한 해의 두 축이 된다. ' +
      firstHalf(chart, s);
    $('#saewoonBody').innerHTML = [p1, p2, p3].map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
  }

  function relKeyword(type) {
    return { '충': '변화', '합': '인연', '형': '매듭', '원진': '감정 정리', '삼합': '판', '해': '뒷정리' }[type] || '';
  }

  function relWhere(r) {
    var keys = r.pillars || [r.pillar];
    var names = keys.map(function (k) { return POS_NAME[k]; });
    return (names.length > 1 ? names.join('·') + '의 ' : names[0] + ' ') + branchRef(r.branch);
  }

  /* 같은 관계·같은 지지는 한 번만 말한다 (삼합 3중 반복 방지) */
  function relationPhrase(rels) {
    var order = [], map = {};
    rels.forEach(function (r) {
      var k = r.type + '|' + r.label;
      if (!map[k]) {
        map[k] = { label: r.label, reading: M.BRANCHES_KO[r.branch], wheres: [] };
        order.push(k);
      }
      map[k].wheres.push(relWhere(r));
    });
    return order.map(function (k) {
      var g = map[k];
      return g.wheres.join(', ') + (hasJong(g.reading) ? '과 ' : '와 ') + g.label;
    }).join(', ');
  }

  function relPosList(rels) {
    var out = [];
    rels.forEach(function (r) {
      (r.pillars || [r.pillar]).forEach(function (k) {
        var p = POS_MEAN[k];
        if (out.indexOf(p) < 0) out.push(p);
      });
    });
    return out.join('·');
  }

  function firstHalf(chart, s) {
    var h1 = s.months.slice(0, 6);
    var good = h1.filter(function (m) { return m.grade === '길'; }).map(function (m) { return m.month; });
    var bad = h1.filter(function (m) { return m.grade === '주의'; }).map(function (m) { return m.month; });
    var t = '상반기(1~6월)는 ';
    if (good.length) t += good.join('·') + '월에 문이 열리고, ';
    else t += '뚜렷하게 트이는 달은 없고, ';
    if (bad.length) t += bad.join('·') + '월에 숨을 고르는 흐름이다. ';
    else t += '크게 막히는 달도 없다. ';
    t += '트이는 달에 미뤄 둔 일을 꺼내고, 막히는 달에는 새 판을 벌이지 마라.';
    return t;
  }

  function renderThree(s) {
    var move = s.moveMonths;
    var moveTxt = formatMonths(move.map(function (x) { return x.month; }));

    var warm = s.months.filter(function (m) {
      return m.relations.some(function (r) { return r.type === '합' || r.type === '삼합'; });
    }).sort(function (a, b) { return b.score - a.score; });
    var warmPick = warm.filter(function (m) { return m.month !== s.moneyTop.month; })[0] || warm[0] || null;

    var rows = [
      { m: s.moneyTop.month + '월', t: '돈이 붙는 달', d: ganjiKo(s.moneyTop.stem, s.moneyTop.branch) + '월 · ' + C.tenGods[s.moneyTop.tenGod].month },
      { wide: true, m: move.length ? move.map(function (x) { return x.month; }).join(' · ') + '월' : '뚜렷한 때 없음', t: '움직여도 되는 때 · 이직·이사', d: move.length ? move.map(function (x) { return ganjiKo(x.stem, x.branch) + '월'; }).join(' · ') + ' — 충이 걸린 달. 옮기고 바꾸는 일이 생긴다.' : '충이 걸린 달이 없다. 무리한 이동은 피하라.' },
      warmPick
        ? { m: warmPick.month + '월', t: '사람이 붙는 달', d: ganjiKo(warmPick.stem, warmPick.branch) + '월 · ' + C.relations[warmPick.relations.filter(function (r) { return r.type === '합' || r.type === '삼합'; })[0].type].short }
        : { m: '스스로 만들어야', t: '사람이 붙는 달', d: '합이나 삼합이 걸린 달이 없다. 만나러 나가야 인연이 붙는다.' }
    ];
    $('#threeList').innerHTML = rows.map(function (r) {
      if (r.wide) {
        return '<li class="is-wide"><div class="three__t"><b>' + esc(r.t) + '</b>' +
          '<span class="three__wide-val">' + esc(r.m) + '</span>' +
          '<span>' + esc(r.d) + '</span></div></li>';
      }
      return '<li><span class="three__m">' + esc(r.m) + '</span><div class="three__t"><b>' + esc(r.t) + '</b><span>' + esc(r.d) + '</span></div></li>';
    }).join('');

    var tm = $('#tease-money'), tc = $('#tease-care'), tv = $('#tease-move');
    if (tm) tm.textContent = s.moneyTop.month + '월';
    if (tc) tc.textContent = s.worst.month + '월';
    if (tv) tv.textContent = moveTxt;
  }

  /* ══════════════════════════════════════════
     유료 — 잠금 상태에서는 본문을 DOM에 넣지 않는다
     ══════════════════════════════════════════ */
  var GODS = window.PAID_GODS || {};
  var STEMS_BANK = window.PAID_STEMS || {};
  var TITLE_NUM = ['一', '二', '三', '四', '五', '六', '七'];
  var MK = '<b class="mask">●</b>';
  var MKW = '<b class="mask">●월</b>';
  var MKP = '<b class="mask">●월(●)</b>';
  var MKP_D = '<b class="mask">●월(●)이고</b>';
  var MKW_E = '<b class="mask">●월은</b>';

  function tePart(num, title, paras, more) {
    return '<section class="teaser-sec">' +
      '<header class="teaser-sec__head">' +
        '<span class="teaser-sec__num">' + num + '</span>' +
        '<h4 class="teaser-sec__title">' + title + '</h4>' +
      '</header>' +
      '<div class="teaser-sec__body">' + paras.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>' +
      '<p class="teaser-sec__more">' + more + '</p>' +
    '</section>';
  }

  function renderTeaser(chart, s) {
    var root = $('#paidTeaser');
    if (!root) return;
    var S = STEMS_BANK[M.STEMS[chart.dayMaster.stem]] || STEMS_BANK['甲'] || {};
    var tg = s.tenGod;
    var money = s.months.slice().sort(function (a, b) { return b.money - a.money || b.score - a.score; });
    var low = money.slice().reverse().filter(function (m) { return m.month !== s.worst.month; })[0] || money[money.length - 1];

    var w = { '정관': 4, '편관': 3, '정인': 3, '정재': 2, '편재': 1.5, '식신': 1.5, '상관': 1 };
    var workRank = s.months.slice().sort(function (a, b) {
      return ((w[b.tenGod] || 0) + b.score * .3) - ((w[a.tenGod] || 0) + a.score * .3);
    });

    root.innerHTML = [
      tePart('一', '2027 정미년 신년 총운', [
        S.nature[0],
        S.nature[1],
        YEAR + ' ' + C.yearName + ', ' + esc(C.tenGods[tg].keyword) + '의 결이 들어온다. 네게 문이 열리는 달은 ' + MKW + ', 숨을 고를 달은 ' + MKW + '이다. ' +
        '그 두 달을 어떻게 쓰느냐가 한 해를 가른다.'
      ], '남은 다섯 문단 · 올해의 세 관문'),

      tePart('二', '재물운', [
        S.money[0],
        '돈이 가장 붙는 달은 ' + MKP_D + ', ' + MKW + '·' + MKW + '도 뒤를 받친다. 반대로 ' + MKW_E + ' ' + esc(C.tenGods[low.tenGod].month) +
        '. 큰 지출과 보증, 새 결제를 이 달로 미루지 마라.'
      ], '남은 네 문단 · 재물 수칙 네 가지'),

      tePart('三', '직업 · 사업운', [
        S.work[0],
        '자리가 가장 잘 서는 달은 ' + MKP + ', 옮겨도 되는 때는 ' + MKW + '·' + MKW + '이다. 올해 네 귀인은 ' + MK + '이다. ' +
        '계약서에서 반드시 볼 세 줄은 기한, 대가, 해지 조건이다.'
      ], '남은 네 문단 · 직장에서 지킬 것 네 가지')
    ].join('') +
      '<ul class="teaser-rest">' +
        '<li><b>四 · 연애 · 결혼 · 인연운</b><span>잠김</span></li>' +
        '<li><b>五 · 건강 · 사고운</b><span>잠김</span></li>' +
        '<li><b>六 · 1~12월 월별 상세</b><span>잠김</span></li>' +
        '<li><b>七 · 백운 도사의 마지막 당부</b><span>잠김</span></li>' +
      '</ul>';
  }

  function pa(t, cls) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</p>'; }
  function pb(t, tone) { return '<span class="paid-badge' + (tone ? ' paid-badge--' + tone : '') + '">' + t + '</span>'; }
  function pList(items) {
    return '<ul class="paid-list">' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
  }
  function pQuote(t) { return '<blockquote class="paid-quote">' + t + '</blockquote>'; }

  function paidSec(num, id, title, sub, badges, inner) {
    return '<article class="paid-sec" id="' + id + '">' +
      '<header class="paid-sec__head">' +
        '<span class="paid-sec__num">' + num + '</span>' +
        '<div class="paid-sec__title-wrap">' +
          '<h4 class="paid-sec__title">' + title + '</h4>' +
          '<p class="paid-sec__sub">' + sub + '</p>' +
        '</div>' +
      '</header>' +
      '<div class="paid-sec__badges">' + badges.join('') + '</div>' +
      '<div class="paid-sec__body">' + inner + '</div>' +
    '</article>';
  }

  function masterSay(line) {
    return '<figure class="say">' +
      '<img src="img/story-scene.webp" alt="부채를 펴 든 백운 도사" loading="lazy" decoding="async">' +
      '<figcaption><b>白雲 道士</b>' + line + '</figcaption>' +
      '</figure>';
  }

  function tgCategory(tg) {
    return { '비견': '비겁', '겁재': '비겁', '식신': '식상', '상관': '식상', '편재': '재성', '정재': '재성', '편관': '관성', '정관': '관성', '편인': '인성', '정인': '인성' }[tg] || '재성';
  }

  function paidHtml(chart, s) {
    var stem = M.STEMS[chart.dayMaster.stem];
    var S = STEMS_BANK[stem] || STEMS_BANK['甲'] || {};
    var tg = s.tenGod;
    var G = (GODS.god || {})[tg] || {};
    var Y = (GODS.year || {})[tg] || [];
    return [
      secOverview(chart, s, S, Y, tg),
      secMoney(chart, s, S, G, tg),
      secWork(chart, s, S, G),
      secLove(chart, s, S, G, tg),
      masterSay('“재물은 어디서 새는지 아는 것만으로 반은 지킨다네.”'),
      secHealth(chart, s, S, G),
      secMonths(s),
      secFinal(chart, s, S, G, tg)
    ].join('');
  }

  /* 1. 총운 */
  function secOverview(chart, s, S, Y, tg) {
    var dry = s.months.filter(function (m) { return m.month !== s.worst.month; })
      .sort(function (a, b) { return a.money - b.money || a.score - b.score; })[0] || s.months[0];
    var ps = [];
    ps.push(pa(S.nature[0]));
    ps.push(pa(S.nature[1]));
    ps.push(pa(S.nature[2]));
    ps.push(pa(Y[0]));
    ps.push(pa(Y[1]));
    ps.push(pa(elementYearLine(chart, s)));
    ps.push(pa(relationLine(chart, s)));
    var inner = ps.join('') +
      pQuote(S.motto) +
      '<h5 class="paid-h5">올해의 세 관문</h5>' +
      pList([
        '<b>문이 열리는 달 · ' + s.best.month + '월</b> (' + ganjiKo(s.best.stem, s.best.branch) + '월) — ' + C.tenGods[s.best.tenGod].month + '. 미뤄 둔 일은 이 달에 꺼내라.',
        '<b>숨을 고를 달 · ' + s.worst.month + '월</b> (' + ganjiKo(s.worst.stem, s.worst.branch) + '월) — ' + C.tenGods[s.worst.tenGod].month + '. 새 계약과 큰 이동을 이 달에 잡지 마라.',
        '<b>돈이 얇은 달 · ' + dry.month + '월</b> (' + ganjiKo(dry.stem, dry.branch) + '월) — ' + C.tenGods[dry.tenGod].month + '. 이 달은 들어오는 돈이 얇다. 큰 지출과 보증을 피하고 현금을 지켜라.'
      ]);
    return paidSec(TITLE_NUM[0], 'paid-sec-1', '2027 정미년 신년 총운', '한 해의 큰 흐름과 네 명식이 만나는 자리', [
      pb(YEAR + ' ' + C.yearName), pb('올해의 결 · ' + C.tenGods[tg].keyword, 'gold'),
      pb('핵심 달 ' + s.best.month + '월', 'good'), pb('주의 달 ' + s.worst.month + '월', 'warn')
    ], inner);
  }

  function elementYearLine(chart, s) {
    var c = chart.counts;
    var L = letterWord(chart);
    var yEl = M.STEM_ELEM[s.saewoon.stem], yBrEl = M.BRANCH_ELEM[s.saewoon.branch];
    var strong = c.strongest, weak = c.weakest;
    var incoming = [];
    [yEl, yBrEl].forEach(function (e) { if (incoming.indexOf(e) < 0) incoming.push(e); });
    var missIn = incoming.filter(function (e) { return c.missing.indexOf(e) >= 0; });
    var t = '네 ' + L + ' 글자에서 가장 두터운 기운은 ' + strong + '(' + c.counts[strong] + '개)이고, 가장 얇은 기운은 ' + weak + '(' + c.counts[weak] + '개)이다. ' + C.elements[strong].nature + ' ';
    if (c.counts[strong] >= 3) t += C.elements[strong].over + ' ';
    if (missIn.length) {
      t += '2027년에 들어오는 ' + incoming.join('·') + '의 기운 가운데 ' + elEun(missIn.join('·')) + ' 네게 없던 것이다. ' + C.elements[missIn[0]].lack + ' 올해 그 빈 자리가 조금 채워지니, 없던 힘이 생기는 해로 보아라. 다만 한 해로 뿌리를 내리지는 못하니, 채워진 동안에 써 두어라.';
    } else if (c.counts[yEl] >= 3) {
      t += '2027년에 ' + elI(yEl) + ' 다시 얹히면 이미 두터운 기운이 넘친다. ' + C.elements[yEl].over + ' 올해는 그 넘침을 다스리는 일이 곧 운을 다스리는 일이다.';
    } else {
      t += '2027년에 ' + incoming.join('·') + '의 기운이 보태진다. 크게 넘치지도 비지도 않으니, 때에 따라 골라 쓰면 된다.';
    }
    if (c.missing.length && missIn.length !== c.missing.length) t += ' 다만 ' + elI(c.missing.join('·')) + ' 비어 있으니, 그 기운이 드는 달에는 몸과 마음이 먼저 흔들린다.';
    return t;
  }

  function relationLine(chart, s) {
    var L = letterWord(chart);
    if (!s.relations.length) {
      return '2027년 미토(未)와 네 ' + L + ' 글자 사이에 크게 부딪히거나 묶이는 자리가 없다. 그런 해는 밖에서 일이 들어오기보다 네가 움직여야 일이 생긴다. 앉아서 기다리면 한 해가 조용히 지나가고, 먼저 연락하고 먼저 지원하고 먼저 말을 걸면 그만큼 돌아온다. 조용한 해일수록 네 발이 운을 만든다.';
    }
    return '세운 미토(未)가 ' + relationPhrase(s.relations) + '으로 얽힌다. ' +
      relPosList(s.relations) + ' 자리에 ' + elI(relKeyword(s.relations[0].type)) + ' 걸린다. ' +
      C.relations[s.relations[0].type].line + ' ' +
      (((GODS.relations || {})[s.relations[0].type] || {}).people || '');
  }

  function halfYearLine(s) {
    var h1 = s.months.slice(0, 6), h2 = s.months.slice(6);
    function names(list) { return list.map(function (m) { return m.month + '월'; }).join('·'); }
    function side(h) {
      var good = h.filter(function (m) { return m.grade === '길'; });
      var bad = h.filter(function (m) { return m.grade === '주의'; });
      return (good.length ? names(good) + '에 문이 열리고, ' : '뚜렷하게 트이는 달 없이 ') +
        (bad.length ? names(bad) + '에 숨을 고르는 흐름이다.' : '크게 막히는 달도 없다.');
    }
    var goodAll = s.months.filter(function (m) { return m.grade === '길'; }).length;
    var badAll = s.months.filter(function (m) { return m.grade === '주의'; }).length;
    return '상반기는 ' + side(h1) + ' 하반기는 ' + side(h2) + ' 열두 달 가운데 문이 열리는 달이 ' + goodAll +
      '번, 숨을 고를 달이 ' + badAll + '번이다. 트이는 달에 미뤄 둔 일을 꺼내고, 막히는 달에는 새 판을 벌이지 마라. 좋은 달에 아무것도 하지 않으면 좋은 달도 지나가고, 막힌 달에 무리하면 그 달이 한 해를 잡는다.';
  }

  /* 2. 재물운 */
  function secMoney(chart, s, S, G, tg) {
    var ranked = s.months.slice().sort(function (a, b) { return b.money - a.money || b.score - a.score; });
    var top = ranked[0], low = ranked.slice().reverse().filter(function (m) { return m.month !== s.worst.month; })[0] || ranked[ranked.length - 1];
    var cat = tgCategory(tg);
    var rules = (GODS.moneyRules || {})[cat] || [];
    var lack = chart.counts.missing[0] || chart.counts.weakest;
    var ps = [
      S.money[0], S.money[1], G.money,
      '돈이 가장 붙는 달은 ' + top.month + '월(' + ganjiKo(top.stem, top.branch) + ')이고, ' + ranked.slice(1, 3).map(function (m) { return m.month + '월'; }).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); }).join('·') + '도 뒤를 받친다. ' + C.tenGods[top.tenGod].month + '이라, 이 달에 들어온 돈은 나가는 쪽으로 돌리지 말고 묶어 두어라. 이 두세 달에 받을 돈과 미뤄 둔 청구를 몰아라.',
      '반대로 ' + low.month + '월(' + ganjiKo(low.stem, low.branch) + '월)은 ' + C.tenGods[low.tenGod].month + '이다. 큰 지출과 보증, 새 결제를 이 달로 미루지 마라. 미룰 수 없으면 금액을 정해 두고 그 이상은 쓰지 마라. 이 달에 산 물건 가운데 절반은 한 달 뒤 후회한다.',
      leakLine(chart, s),
      '올해 통장은 셋으로 나눠라. 들어오는 돈이 한 곳으로만 들어와도 비율로 나누면 된다. 생활비 통장에 절반, 지키는 통장에 30%, 기회 통장에 20%를 넣어라. 기회 통장은 아껴 두었다가 네가 확신하는 일에만 써라. 기회 통장이 비어 있으면 좋은 기회가 와도 손을 못 대고, 기회 통장이 넘치면 쓰지 않을 것에 쓴다.'
    ];
    if (chart.counts.missing.length) {
      ps.push('그 기운이 드는 달에는 충동 지출이 는다. 그 달만 카드를 집에 두어라. 카드가 없으면 사지 않고, 사지 않으면 후회할 일도 없다.');
    }
    var inner = ps.map(function (t) { return pa(t); }).join('') +
      '<h5 class="paid-h5">2027년 재물 수칙 · ' + cat + '</h5>' + pList(rules);
    return paidSec(TITLE_NUM[1], 'paid-sec-2', '재물운', '돈이 들어오는 시기와 새는 자리', [
      pb('수입이 붙는 달 · ' + top.month + '월', 'good'), pb('돈이 얇은 달 · ' + low.month + '월', 'warn'), pb('새는 자리 · ' + lack)
    ], inner);
  }

  /* 3. 직업·사업운 */
  function secWork(chart, s, S, G) {
    var w = { '정관': 4, '편관': 3, '정인': 3, '정재': 2, '편재': 1.5, '식신': 1.5, '상관': 1 };
    var ranked = s.months.slice().sort(function (a, b) {
      return ((w[b.tenGod] || 0) + b.score * .3) - ((w[a.tenGod] || 0) + a.score * .3);
    });
    var best3 = ranked.slice(0, 3);
    var guiin = guiinAnimals(chart, s.saewoon.branch);
    var ps = [S.work[0], S.work[1], G.work];
    ps.push('자리가 가장 잘 서는 달은 ' + best3[0].month + '월(' + ganjiKo(best3[0].stem, best3[0].branch) + ')이고, ' + best3.slice(1).map(function (m) { return m.month + '월'; }).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); }).join('·') + '도 좋다. ' + C.tenGods[best3[0].tenGod].month + '. 문서와 계약, 면접과 보고는 이 달에 몰아 잡아라. 같은 준비도 이 달에 내놓으면 두 배로 읽힌다.');
    var move = s.moveMonths.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 2)
      .sort(function (a, b) { return a.month - b.month; });
    ps.push(move.length
      ? '옮겨도 되는 때는 ' + move.map(function (m) { return m.month + '월'; }).join(' · ') + '이다. 올해는 세운과 얽히는 자리가 있어 이사, 이직, 자리 이동이 실제로 일어나는 달이다. 결정은 그 전 달에 하고 실행은 이 달에 해라. 결정과 실행을 같은 달에 하면 대개 급하게 틀어진다.'
      : '올해는 충이 걸린 달이 없어 큰 이동의 때가 뚜렷하지 않다. 옮기고 싶다면 상반기에 준비하고 하반기에 조용히 움직여라. 급히 옮기면 산이 물 위에 뜬 꼴이 된다.');
    ps.push('올해 네 귀인은 ' + guiin.animals + '. ' + guiin.note + ' 직장에서는 말 잘하는 사람보다 일을 끝내는 사람을 곁에 두어라. 그런 사람이 네 이름을 대신 말해 준다.');
    ps.push('계약서에서 반드시 볼 세 줄은 기한, 대가, 해지 조건이다. 이 세 줄이 없으면 나중에 네가 손해를 봐도 말할 자리가 없다. 수정이 필요하면 서명 전에 말하고, 서명 뒤에는 말하지 마라. 읽지 않은 계약서는 남의 계약서다.');
    var inner = ps.map(function (t) { return pa(t); }).join('') +
      '<h5 class="paid-h5">직장에서 지킬 것</h5>' +
      pList([
        '보고는 결론부터, 이유는 그다음에. 순서를 바꾸면 같은 내용도 다르게 들린다.',
        '네가 한 일은 주간 기록으로 남겨라. 말로 한 성과는 기억에서 사라지고, 적은 성과는 남는다.',
        '상사와 다툴 일이 생기면 사람 많은 자리를 피하고, 문서로 정리해 따로 만나라.',
        '이직은 공고에 나온 자리로 가라. 연결로 들어간 자리는 그 연결이 끊기면 함께 흔들린다.'
      ]);
    return paidSec(TITLE_NUM[2], 'paid-sec-3', '직업 · 사업운', '자리와 이름, 계약과 귀인', [
      pb('자리 잡는 달 · ' + best3[0].month + '월', 'good'),
      pb(move.length ? '이동 · ' + move.map(function (m) { return m.month + '월'; }).join('·') : '이동 · 뚜렷한 때 없음'),
      pb('귀인 · ' + guiin.animals)
    ], inner);
  }

  /* 4. 연애·결혼·인연운 */
  function secLove(chart, s, S, G, tg) {
    var warm = s.months.filter(function (m) {
      return m.relations.some(function (r) { return r.type === '합' || r.type === '삼합'; });
    }).sort(function (a, b) { return b.score - a.score; });
    var relLine = s.relations.length
      ? C.relations[s.relations[0].type].love
      : '세운과 크게 얽히는 자리가 없으니, 인연은 앉아서 기다리지 말고 만나러 나가야 한다. 나가지 않으면 인연도 오지 않는다.';
    var ps = [S.love[0], S.love[1], G.love, relLine];
    ps.push(warm.length
      ? '인연이 붙는 달은 ' + warm.slice(0, 3).map(function (m) { return m.month + '월(' + ganjiKo(m.stem, m.branch) + ')'; }).join(', ') + '이다. ' + warm[0].month + '월은 ' + C.relations[warm[0].relations.filter(function (r) { return r.type === '합' || r.type === '삼합'; })[0].type].short + '이라, 소개와 모임에서 만남이 붙는다. 그 달에 나가자는 연락을 미루지 마라.'
      : '올해는 인연이 붙는 자리가 뚜렷하지 않다. 그런 해는 사람을 만나는 자리를 스스로 만들어야 한다. 한 달에 두 번, 아는 사람의 모임에 얼굴을 내밀어라. 인연은 대개 세 번째 소개에서 온다.');
    ps.push((tg === '정관' || tg === '정재')
      ? '올해는 정관과 정재의 결이 들어와 있다. 결혼을 생각한다면 이 해가 말을 꺼내기 좋다. 다만 결혼은 감정과 생활을 함께 계산하는 일이니, 돈과 집, 가족 이야기를 피하지 마라. 그 이야기를 못 하는 사이는 결혼한 뒤에 더 크게 부딪힌다.'
      : '올해는 관계의 깊이를 묻는 해다. 결혼을 서두르기보다 서로의 생활을 한 번 함께 겪어 보아라. 여행 한 번, 돈 문제 하나, 힘든 날 하루. 그 셋을 겪으면 이 사람과 오래 갈지가 보인다.');
    var inner = ps.map(function (t) { return pa(t); }).join('') +
      '<h5 class="paid-h5">관계에서 지킬 것</h5>' +
      pList([
        '좋으면 좋다고 그날 말해라. 아껴 둔 마음은 상대에게 무관심으로 보인다.',
        '서운한 것은 그날 말하되, 목소리를 낮춰라. 같은 말도 낮은 목소리면 들린다.',
        '상대의 흠을 고치려 하기 전에 네가 고칠 것을 하나 말해라. 그 한마디가 문을 연다.',
        '확신이 서지 않으면 캐묻지 말고 기다려라. 캐묻는 순간 신뢰가 먼저 흔들린다.'
      ]);
    return paidSec(TITLE_NUM[3], 'paid-sec-4', '연애 · 결혼 · 인연운', '새로운 만남과 오래 가는 관계', [
      pb(warm.length ? '인연 붙는 달 · ' + warm[0].month + '월' : '인연 · 스스로 만들어야'),
      pb(s.relations.length ? '관계의 결 · ' + s.relations[0].label : '관계의 결 · 고요함'),
      pb('올해의 결 · ' + C.tenGods[tg].keyword)
    ], inner);
  }

  /* 5. 건강·사고운 */
  function secHealth(chart, s, S, G) {
    var c = chart.counts;
    var strong = c.strongest, weak = c.weakest;
    var chung = s.months.filter(function (m) {
      return m.relations.some(function (r) { return r.type === '충'; });
    });
    var ps = [];
    ps.push('<b class="paid-lbl">취약 부위</b> ' + S.health.organ + '. ' + S.health.lines[0]);
    ps.push(S.health.lines[1]);
    ps.push('네 기운에서 ' + elI(strong) + ' 두텁고 ' + elI(weak) + ' 얇다. ' + ((GODS.elements || {})[strong] || '') + ' ' + ((GODS.elements || {})[weak] || ''));
    ps.push('올해 몸이 먼저 신호를 보내는 달은 ' + s.worst.month + '월이다. ' + C.tenGods[s.worst.tenGod].month + '. 이 달에는 잠과 밥이 먼저 무너진다. 일이 몰리면 잠을 줄이기 쉬운데, 그렇게 번 시간은 두 배로 갚게 된다. 이 달만은 자정 전에 눕고 아침을 거르지 마라.');
    ps.push(chung.length
      ? '충이 걸린 ' + chung.map(function (m) { return m.month + '월'; }).join('·') + '에는 이동과 사고를 조심하라. 차를 몰거나 밤에 움직이는 일이 몰리는 달이다. 속도를 줄이고, 술을 마신 날은 운전대를 잡지 마라. 몸이 굳은 날에는 무거운 것을 들지 마라.'
      : '큰 충이 없어 사고의 때는 뚜렷하지 않다. 다만 몸이 굳은 날 갑자기 무리하는 것이 이 해의 사고다. 운동 전에 십 분을 풀어라. 그 십 분이 한 달을 지킨다.');
    var inner = ps.map(function (t) { return pa(t); }).join('') +
      '<h5 class="paid-h5">2027년 몸 관리 수칙</h5>' + pList(GODS.healthRules || []);
    return paidSec(TITLE_NUM[4], 'paid-sec-5', '건강 · 사고운', '취약한 부위와 컨디션 관리 시기', [
      pb('취약 · ' + S.health.organ), pb('조심할 달 · ' + s.worst.month + '월', 'warn'),
      pb(chung.length ? '이동 주의 · ' + chung.map(function (m) { return m.month + '월'; }).join('·') : '이동 · 큰 충 없음')
    ], inner);
  }

  /* 6. 월별 상세 */
  function secMonths(s) {
    var good = s.months.filter(function (m) { return m.grade === '길'; }).length;
    var warn = s.months.filter(function (m) { return m.grade === '주의'; }).length;
    var inner = pa('한 해 열두 달을 달마다 짚었다. 절기 기준이라 달력의 1일과는 며칠 어긋나니, 그 며칠 차이를 감안해 읽어라. 각 달의 앞부분은 그달의 기운, 뒤는 사람과 처세, 마지막은 피할 날이다.') +
      '<div class="month-list">' + s.months.map(monthCard).join('') + '</div>';
    return paidSec(TITLE_NUM[5], 'paid-sec-6', '1~12월 월별 상세 운세', '달마다 오는 기운과 피할 날', [
      pb('열두 달 전부'), pb('길 ' + good + ' · 주의 ' + warn, 'gold')
    ], inner);
  }

  function monthCard(m) {
    var G = (((GODS.god || {})[m.tenGod] || {}).month) || {};
    var a = 2 + (m.branch * 3) % 9;
    var b = 15 + (m.stem * 2) % 9;
    var dateText;
    if (m.grade === '길') {
      dateText = '이달 ' + a + '~' + (a + 3) + '일과 ' + b + '~' + (b + 3) + '일에 문이 열린다. 미뤄 둔 연락과 서류를 그 며칠에 몰아라.';
    } else if (m.grade === '주의') {
      dateText = '이달 ' + a + '~' + (a + 3) + '일, ' + b + '~' + (b + 3) + '일에 말과 돈이 거칠어지기 쉬우니 그 며칠은 새 약속을 잡지 마라.';
    } else {
      dateText = '이달 ' + a + '~' + (a + 3) + '일은 정리에, ' + b + '~' + (b + 3) + '일은 확인에 쓰면 좋다.';
    }
    var relSeen = {}, relTxt = '걸리는 자리 없음';
    if (m.relations.length) {
      relTxt = m.relations.filter(function (r) {
        if (relSeen[r.type]) return false;
        relSeen[r.type] = true;
        return true;
      }).map(function (r) { return r.label + ' · ' + C.relations[r.type].short; }).join(', ');
    }
    var p1 = '<b class="paid-lbl">이달의 기운</b> ' + ((GODS.monthFlavor || {})[m.month] || '') + ' ' + ganjiKo(m.stem, m.branch) + '월, ' + eulEl(m.term) + ' 지나 ' + (G.flow || '') + ' ' + (((GODS.branchNote || {})[m.branch]) || '') + ' <b class="paid-lbl">돈과 일</b> ' + (G.money || '');
    var p2 = '<b class="paid-lbl">사람과 처세</b> ' + (G.people || '') + ' 이달의 자리 — ' + relTxt + '. <b class="paid-lbl">주의</b> ' + (G.warn || '') + ' ' + dateText;
    return '<article class="month-card month-card--' + m.grade + '">' +
      '<header class="month-card__head">' +
        '<span class="month-card__m">' + m.month + '<small>월</small></span>' +
        '<span class="month-card__g">' + ganjiKo(m.stem, m.branch) + '월 · ' + m.term + '</span>' +
        '<span class="grade grade--' + m.grade + '">' + m.grade + '</span>' +
      '</header>' +
      '<div class="month-card__body">' + pa(p1) + pa(p2) + pa(((GODS.monthTone || {})[m.month] || ''), 'month-card__grade') + '</div>' +
    '</article>';
  }

  /* 7. 마지막 당부 */
  function secFinal(chart, s, S, G, tg) {
    var low = s.months.slice().sort(function (a, b) { return a.money - b.money || a.score - b.score; })
      .filter(function (m) { return m.month !== s.worst.month; })[0] || s.months[0];
    var rel = s.relations.length ? s.relations[0] : null;
    var avoidRel = {
      '충': '충이 걸린 달의 말과 이동. 그 달에는 새 약속과 밤 운전을 잡지 마라.',
      '형': '동업과 공동 지출의 셈. 셈을 적지 않으면 가까운 사이가 가장 멀어진다.',
      '원진': '감정이 상한 날의 결제와 말. 하루만 묵히면 절반은 하지 않게 된다.',
      '해': '뒷정리 미루기. 미룬 서류와 약속이 뒤에서 새는 돈이 된다.',
      '합': '좋은 소식에 들뜬 즉석 결정. 묶이는 자리일수록 조건을 먼저 적어라.',
      '삼합': '사람이 모이는 자리에서의 즉석 보증. 판이 클수록 몫을 먼저 정하라.'
    }[rel ? rel.type : ''] || '기다리다 때를 놓치는 것. 조용한 해일수록 먼저 움직여야 문이 열린다.';
    var lackEl = chart.counts.missing[0] || chart.counts.weakest;
    var gain = (C.elements[lackEl].gaewoon || []).slice(0, 3).concat([
      '한 달에 한 번, 벌여 둔 일 하나를 끝내라. 끝낸 것이 다음 일의 밑천이 된다.',
      '아침에 물 한 잔, 저녁에 십 분 걷기. 몸이 버텨야 한 해가 버틴다.'
    ]);
    var ps = [
      '2027년을 한 문장으로 줄이면 이렇다. 2027 ' + C.yearName + ', ' + C.tenGods[tg].keyword + '의 해. ' + s.best.month + '월에 문이 열리고 ' + s.worst.month + '월에 숨을 고른다. 그 두 달을 어떻게 쓰느냐가 한 해를 가른다. 좋은 달에 아무것도 하지 않으면 좋은 달도 지나가고, 막힌 달에 무리하면 그 달이 한 해를 잡는다.',
      G.advice || '',
      '마지막으로 한 가지만 더 하라. 한 달에 하루, 아무 약속도 잡지 않는 날을 남겨라. 그 하루에 한 해를 돌아보면 다음 달에 무엇을 접어야 할지 보인다. 접는 것을 아는 사람이 오래 간다. 네 명식은 접는 법을 배우면 강해지는 명식이다.'
    ];
    var inner = ps.map(function (t) { return pa(t); }).join('') +
      '<h5 class="paid-h5">2027년 꼭 피해야 할 세 가지</h5>' +
      pList([
        s.worst.month + '월(' + ganjiKo(s.worst.stem, s.worst.branch) + '월)의 새 계약, 보증, 큰 이동. ' + C.tenGods[s.worst.tenGod].month + '. 이 달에 잡은 일은 연말까지 끌고 간다.',
        low.month + '월(' + ganjiKo(low.stem, low.branch) + '월)의 큰 지출과 새 결제. 이 달에 산 물건은 한 달 뒤 후회한다.',
        avoidRel
      ]) +
      '<h5 class="paid-h5">행운을 부르는 다섯 가지</h5>' + pList(gain) +
      pQuote(S.motto) +
      '<p class="paid-sign">白雲堂 · 白雲 道士</p>';
    return paidSec(TITLE_NUM[6], 'paid-sec-7', '백운 도사의 마지막 당부', '2027년 피할 것과 행운을 부르는 법', [
      pb('개운법 · ' + lackEl), pb('피할 것 3 · 부를 것 5', 'gold')
    ], inner);
  }

  function leakLine(chart, s) {
    var L = letterWord(chart);
    var bad = s.relations.filter(function (r) { return r.type === '형' || r.type === '원진' || r.type === '충'; });
    if (bad.length) {
      var b = bad[0];
      return '네 ' + L + ' 글자에서 돈이 새는 자리는 ' + withJosa(relWhere(b), M.BRANCHES_KO[b.branch], 'ida') + '. 세운 미토와 ' + eul(b.label) + ' 이루니, ' + C.relations[b.type].line + ' 돈이 나가는 일은 사람과 약속을 통해 들어온다. 보증, 공동 지출, 대신 내주는 돈. 그 자리에서 내 몫을 먼저 적어 두어라. 적지 않으면 네가 낸 돈이 남의 공이 된다.';
    }
    var lack = chart.counts.missing[0] || chart.counts.weakest;
    return '네 ' + L + ' 글자에 ' + lack + '의 기운이 얇다. ' + C.elements[lack].lack + ' 돈이 들어와도 붙잡는 힘이 약하니, 들어온 날 바로 나눠 담아라. 통장을 하나 더 만들어 묶어 두는 것만으로 새는 돈이 줄어든다. 현금을 들고 다니는 습관도 줄여라. 현금은 어디로 갔는지 남지 않는다.';
  }

  function guiinAnimals(chart, branch) {
    var partners = [];
    for (var b = 0; b < 12; b++) {
      var r = M.branchRelation(branch, b);
      if (r && (r.type === '합' || r.type === '삼합')) partners.push(b);
    }
    var natal = ['year', 'month', 'day', 'hour'].map(function (k) { return chart.pillars[k] ? chart.pillars[k].branch : null; }).filter(function (x) { return x !== null; });
    var already = partners.filter(function (b) { return natal.indexOf(b) >= 0; });
    var animals = partners.map(function (b) { return M.ANIMALS[b] + '띠'; }).join('·');
    var note = already.length
      ? '이미 네 곁에 ' + already.map(function (b) { return M.ANIMALS[b]; }).join('·') + '띠가 있다. 그 사람의 말을 먼저 들어라. 올해 네 판을 키우는 말은 그쪽에서 나온다. '
      : partners.length
        ? '새로 만나는 사람 가운데 이 띠가 있으면 오래 두어라. 처음에는 평범해 보여도 한 해를 함께 가면 그 사람이 네 편이 된다. '
        : '올해는 띠보다 사람의 됨됨이를 보아라. 말이 앞서는 사람보다 끝까지 남는 사람이 귀인이다. ';
    if (partners.length) note += '귀인은 대개 네가 먼저 도운 사람에게서 돌아온다. 올해는 먼저 손을 내밀어라.';
    if (!partners.length) animals = '토(土)의 기운을 가진 사람';
    return { animals: animals, note: note };
  }

  /* ── 해제 · 결제 ───────────────────────── */
  function openPay() {
    $('#payModal').hidden = false;
    var close = $('.modal__close');
    if (close) close.focus({ preventScroll: true });
  }

  function unlock() {
    if (state.unlocked || !state.chart) return;
    state.unlocked = true;
    var body = $('#paidBody');
    body.innerHTML = paidHtml(state.chart, state.summary);
    body.hidden = false;
    $('#paid').classList.add('is-open');
    $('#paidDone').hidden = false;
    $('#sticky').hidden = true;
    if (window.BKStore && state.recId) window.BKStore.update(state.recId, { unlocked: true });
    toast('풀이가 열렸습니다');
    var head = $('#paidDone') || $('.paid__head');
    if (head) head.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2200);
  }

  function msToKstMidnight() {
    var now = Date.now();
    var k = new Date(now + 9 * 3600 * 1000);
    var next = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + 1) - 9 * 3600 * 1000;
    return next - now;
  }

  function startTimer() {
    var els = $$('.js-timer');
    if (!els.length) return;
    var end = Date.now() + msToKstMidnight();
    function tick() {
      var d = end - Date.now();
      if (d <= 0) { end = Date.now() + msToKstMidnight() + 1000; d = end - Date.now(); }
      var txt = pad(Math.floor(d / 3600000)) + ':' + pad(Math.floor(d % 3600000 / 60000)) + ':' + pad(Math.floor(d % 60000 / 1000));
      els.forEach(function (el) { el.textContent = txt; });
    }
    tick();
    setInterval(tick, 1000);
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  }

  function initSticky() {
    var paid = $('#paid'), lock = $('#lockCard');
    if (!paid || !('IntersectionObserver' in window)) return;
    var inPaid = false, lockOn = false;
    function sync() {
      var show = inPaid && !lockOn && !state.unlocked && $('#result').hidden === false;
      $('#sticky').hidden = !show;
    }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { inPaid = en.isIntersecting; });
      sync();
    }, { threshold: .04 }).observe(paid);
    if (lock) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { lockOn = en.isIntersecting; });
        sync();
      }, { threshold: .15 }).observe(lock);
    }
  }

  function initHeroVideo() {
    var v = $('.hero__video');
    if (!v) return;
    function ready() { v.classList.add('is-ready'); }
    if (v.readyState >= 2) ready();
    v.addEventListener('playing', ready);
    v.addEventListener('loadeddata', ready);
    v.addEventListener('error', function () { v.classList.remove('is-ready'); });
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
