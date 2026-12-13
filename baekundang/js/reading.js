/* 백운당 상품 페이지 공용 엔진 — 입력 검증 · 만세력 연동 · 판정 · 부분 가림 · 해제 · 보관함
   상품별 문장과 점수는 js/readings/{product}.js 의 window.BK_PRODUCT 가 만든다.
   잠금 상태에서는 유료 본문(#paidBody)에 아무것도 넣지 않는다. unlock() 에서만 조립한다. */
(function (global) {
  'use strict';

  var M = global.Manseryeok;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hasJong(s) {
    var t = String(s || '').trim();
    if (!t) return false;
    var c = t.charCodeAt(t.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return false;
    return (c - 0xAC00) % 28 !== 0;
  }
  function j(s, kind) {
    var t = String(s || '').trim();
    if (!t) return '';
    var jong = hasJong(t);
    switch (kind) {
      case 'eun': return t + (jong ? '은' : '는');
      case 'i': return t + (jong ? '이' : '가');
      case 'eul': return t + (jong ? '을' : '를');
      case 'gwa': return t + (jong ? '과' : '와');
      case 'a': return t + (jong ? '아' : '야');
      case 'ida': return t + (jong ? '이다' : '다');
      case 'ui': return t + (jong ? '의' : '의');
      default: return t;
    }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* 조사만 돌려준다 — <b>태그 뒤에 붙일 때 */
  function josa(word, kind) { return j(word, kind).slice(String(word == null ? '' : word).length); }
  function ganji(stem, branch) { return M.STEMS[stem] + M.BRANCHES[branch]; }
  function ganjiKo(stem, branch) { return M.STEMS_KO[stem] + M.BRANCHES_KO[branch]; }
  function elH(e) { return M.ELEMENTS_HANJA[e]; }
  var ELEM_ORDER = ['목', '화', '토', '금', '수'];
  var JISI = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];
  var JISI_HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var MON = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  var EL_COLOR = { '목': 'var(--mok)', '화': 'var(--hwa)', '토': 'var(--to)', '금': 'var(--geum)', '수': 'var(--su)' };
  var EL_WORD = {
    '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물'
  };

  /* ── 관계 계산 ─────────────────────────── */
  function stemRel(a, b) {
    /* a → b 의 관계를 a(내 일간) 기준으로 */
    if ((a + 5) % 10 === b || (b + 5) % 10 === a) return { key: '합', label: '천간합', point: 4 };
    if (a === b) return { key: '비', label: '같은 기운', point: 1 };
    var ea = M.STEM_ELEM[a], eb = M.STEM_ELEM[b];
    var ia = ELEM_ORDER.indexOf(ea), ib = ELEM_ORDER.indexOf(eb);
    if ((ia + 1) % 5 === ib) return { key: '생', dir: 'out', label: ea + '이 ' + eb + '를 낳는다', point: 2.5 };
    if ((ib + 1) % 5 === ia) return { key: '생', dir: 'in', label: eb + '이 ' + ea + '를 낳는다', point: 3 };
    if ((ia + 2) % 5 === ib) return { key: '극', dir: 'out', label: ea + '이 ' + eb + '를 누른다', point: -1 };
    if ((ib + 2) % 5 === ia) return { key: '극', dir: 'in', label: eb + '이 ' + ea + '를 누른다', point: -2.5 };
    return { key: '무', label: '무관', point: 0 };
  }

  function branchRel(a, b) {
    var r = M.branchRelation(a, b);
    return r || { type: 'none', label: '무관' };
  }
  var REL_POINT = {
    '합': 6, '삼합': 5, '충': -5, '형': -5.5, '원진': -5, '해': -2, 'none': 0, '무관': 0
  };

  function pillarList(chart) {
    return ['year', 'month', 'day', 'hour'].filter(function (k) { return chart.pillars[k]; });
  }
  function pillarsLine(chart) {
    return pillarList(chart).map(function (k) {
      return ganji(chart.pillars[k].stem, chart.pillars[k].branch);
    }).join(' ');
  }
  function birthLine(p) {
    return p.y + '.' + pad(p.m) + '.' + pad(p.d) + (p.hour !== null && p.hour !== undefined && p.hour !== '' ? ' ' + JISI[Math.floor(((+p.hour + 1) % 24) / 2)] : ' 시간 모름');
  }
  function jisiOf(chart) {
    if (!chart.hasTime) return null;
    return JISI[chart.pillars.hour.branch];
  }

  /* ── 오행 보완 ─────────────────────────── */
  function lacking(chart, n) {
    /* 글자 수가 가장 적은 오행부터 n개 — 단, 0개인 오행을 먼저 */
    var counts = chart.counts.counts;
    return ELEM_ORDER.slice().sort(function (a, b) {
      return counts[a] - counts[b] || ELEM_ORDER.indexOf(a) - ELEM_ORDER.indexOf(b);
    }).slice(0, n || 1);
  }
  function strongElem(chart) { return chart.counts.strongest; }
  function hasElem(chart, e) { return chart.counts.counts[e] > 0; }

  /* ── 십신 세기 ─────────────────────────── */
  function godCount(chart) {
    /* 천간 4 + 지지 본기 4 = 여덟 글자의 십신 분포 (일간 자신은 빼고 센다) */
    var out = {};
    pillarList(chart).forEach(function (k) {
      var p = chart.pillars[k];
      if (k !== 'day') {
        var sg = M.tenGod(chart.dayMaster.stem, p.stem);
        out[sg] = (out[sg] || 0) + 1;
      }
      var bg = M.tenGod(chart.dayMaster.stem, M.BRANCH_MAIN_STEM[p.branch]);
      out[bg] = (out[bg] || 0) + 1;
    });
    return out;
  }
  function godSum(chart, list) {
    var g = godCount(chart), n = 0;
    list.forEach(function (k) { n += (g[k] || 0); });
    return n;
  }

  /* ── 2027 세운·월운 ────────────────────── */
  function monthsOf(chart, year) { return M.monthCalendar(chart, year); }
  function saewoonOf(year) { return M.saewoon(year || 2027); }

  function monthName(m) { return MON[m - 1]; }
  function monthRangeOf(list) {
    if (!list || !list.length) return '';
    return list.map(function (m) { return monthName(m); }).join(' · ');
  }
  function pickMonths(list, test, n) {
    return list.filter(test).slice(0, n || 3);
  }

  /* ── 점수 밴드 ─────────────────────────── */
  function bandOf(score, bands) {
    for (var i = 0; i < bands.length; i++) if (score >= bands[i].min) return bands[i];
    return bands[bands.length - 1];
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* ── 공통 계산 묶음 ────────────────────── */
  function buildChartOf(p) {
    return M.buildChart({
      y: p.y, m: p.m, d: p.d,
      hour: (p.hour === '' || p.hour === null || p.hour === undefined) ? null : +p.hour,
      calendar: p.cal || 'solar',
      leap: !!p.leap
    });
  }

  function ctxFor(cfg, charts) {
    return {
      my: charts.my,
      ex: charts.ex || null,
      myName: charts.myName,
      exName: charts.exName || '',
      myGender: charts.myGender,
      exGender: charts.exGender || '',
      worry: state.worry || '',
      util: U
    };
  }

  /* ── DOM ───────────────────────────────── */
  var state = {
    cfg: null,
    gender: '남',
    exGender: '여',
    cal: 'solar',
    leap: false,
    exCal: 'solar',
    my: null,
    ex: null,
    myName: '',
    exName: '',
    analysis: null,
    unlocked: false,
    recId: null,
    worry: ''
  };
  var MIN_Y = 1900, MAX_Y = 2026;

  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  var GROUPS = [
    { ids: ['#birthY', '#birthM', '#birthD'], err: '#errDate' },
    { ids: ['#exY', '#exM', '#exD'], err: '#errExDate' }
  ];

  function initDateInputs() {
    GROUPS.forEach(function (g) {
      g.ids.forEach(function (sel, idx) {
        var el = $(sel);
        if (!el) return;
        var max = idx === 0 ? 4 : 2;
        el.addEventListener('focus', function () { el.select(); });
        el.addEventListener('input', function () {
          var v = digits(el.value).slice(0, max);
          if (el.value !== v) el.value = v;
          if (v.length >= max && g.ids[idx + 1]) $(g.ids[idx + 1]).focus();
          el.classList.remove('is-bad');
          el.removeAttribute('aria-invalid');
          var box = $(g.err);
          if (box) { box.hidden = true; box.textContent = ''; }
          var fe = $('#formError');
          if (fe) fe.hidden = true;
        });
        el.addEventListener('blur', function () {
          var v = digits(el.value);
          if (idx > 0 && v.length === 1) el.value = '0' + v;
        });
      });
    });
  }

  function readDate(g) {
    return {
      y: +digits($(g.ids[0]).value),
      m: +digits($(g.ids[1]).value),
      d: +digits($(g.ids[2]).value)
    };
  }

  function dateProblem(v, cal) {
    if (!v.y || !v.m || !v.d) return { msg: '생년월일을 모두 넣어 주세요. 연·월·일 세 칸입니다.', idx: !v.y ? 0 : (!v.m ? 1 : 2) };
    if (v.y < MIN_Y || v.y > MAX_Y) return { msg: MIN_Y + '년부터 ' + MAX_Y + '년까지 넣을 수 있습니다.', idx: 0 };
    if (v.m < 1 || v.m > 12) return { msg: '달은 1월부터 12월까지입니다. 두 자리로 넣어 주세요.', idx: 1 };
    var dayMax = cal === 'lunar' ? 30 : new Date(v.y, v.m, 0).getDate();
    if (v.d < 1 || v.d > dayMax) {
      return { msg: cal === 'lunar' ? '음력은 1일부터 30일까지 넣을 수 있습니다.' : v.m + '월은 ' + dayMax + '일까지 있습니다.', idx: 2 };
    }
    return null;
  }

  function bindSeg(sel, attr, cb) {
    $$(sel).forEach(function (b) {
      b.addEventListener('click', function () {
        $$(sel).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        cb(b.getAttribute(attr), b);
      });
    });
  }

  function clearErrors() {
    ['#errName', '#errDate', '#errExName', '#errExDate', '#formError'].forEach(function (id) {
      var el = $(id);
      if (el) { el.hidden = true; el.textContent = ''; }
    });
    ['#name', '#birthY', '#birthM', '#birthD', '#exName', '#exY', '#exM', '#exD'].forEach(function (id) {
      var el = $(id);
      if (el) { el.classList.remove('is-bad'); el.removeAttribute('aria-invalid'); }
    });
  }

  function fieldError(errSel, msg, target) {
    var box = $(errSel);
    if (box) { box.textContent = msg; box.hidden = false; }
    if (target) {
      target.classList.add('is-bad');
      target.setAttribute('aria-invalid', 'true');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function setFormError(msg, target) {
    var e = $('#formError');
    if (e) { e.textContent = msg; e.hidden = false; }
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* ── 폼 준비 ───────────────────────────── */
  function initForm() {
    initDateInputs();
    bindSeg('[data-gender]', 'data-gender', function (v) { state.gender = v; });
    bindSeg('[data-cal]', 'data-cal', function (v) {
      state.cal = v; state.leap = false;
      var leap = $('#leapBtn');
      if (leap) { leap.disabled = v !== 'lunar'; leap.classList.remove('is-on'); }
      var hint = $('#dateHint');
      if (hint) {
        hint.textContent = v === 'lunar'
          ? '음력으로 넣으면 한국천문연구원 기준으로 양력으로 바꿔 계산합니다.'
          : '양력으로 계산합니다. 연·월·일을 각각 숫자로 넣어 주세요.';
      }
    });
    var leapBtn = $('#leapBtn');
    if (leapBtn) {
      leapBtn.addEventListener('click', function () {
        if (this.disabled) return;
        state.leap = !state.leap;
        this.classList.toggle('is-on', state.leap);
      });
    }
    bindSeg('[data-ex-gender]', 'data-ex-gender', function (v) { state.exGender = v; });
    bindSeg('[data-ex-cal]', 'data-ex-cal', function (v) { state.exCal = v; });

    var exUnk = $('#exUnknown');
    if (exUnk) {
      exUnk.addEventListener('change', function () {
        var on = this.checked;
        if ($('#exDateField')) $('#exDateField').hidden = on;
        var cf = $('#exCalField');
        var calSel = 'seg';
        if (cf) cf.hidden = on;
        var wrap = exUnk.closest('.check');
        if (wrap) wrap.classList.toggle('is-on', on);
      });
    }

    var form = $('#sajuForm');
    if (form) {
      form.addEventListener('submit', onSubmit);
      form.addEventListener('input', function () { var e = $('#formError'); if (e) e.hidden = true; });
    }

    var openPay = $('#openPay');
    if (openPay) openPay.addEventListener('click', function () { openPayModal(); });
    var stickyBtn = $('#stickyBtn');
    if (stickyBtn) stickyBtn.addEventListener('click', function () { openPayModal(); });
    var agree = $('#payAgree');
    if (agree) {
      agree.addEventListener('change', function () {
        var btn = $('#payBtn');
        if (btn) btn.disabled = !this.checked;
      });
    }
    var payBtn = $('#payBtn');
    if (payBtn) payBtn.addEventListener('click', function () { unlock(); });
    $$('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        var m = $('#payModal');
        if (m) m.hidden = true;
      });
    });
    document.addEventListener('keydown', function (e) {
      var m = $('#payModal');
      if (e.key === 'Escape' && m && !m.hidden) m.hidden = true;
    });
    $$('.seg--pay .seg__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.seg--pay .seg__btn').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        var hint = $('#payHint');
        if (hint) {
          var map = {
            kakao: '카카오톡으로 결제창이 열립니다.',
            bank: '입금이 확인되면 풀이가 이 화면에 열립니다.',
            card: '국내 모든 카드사로 결제할 수 있습니다.'
          };
          hint.textContent = map[b.getAttribute('data-pay')] || '';
        }
      });
    });

    startTimer();
    initRecent();
    initStickyWatch();
    restoreFromUrl();
    var redo = $('#redoBtn');
    if (redo) redo.addEventListener('click', function () { location.href = location.pathname; });
  }

  function initRecent() {
    var box = $('#recentBox');
    if (!box || !global.BKStore) return;
    var rec = global.BKStore.latest(PRODUCT.id);
    if (!rec || !rec.people || !rec.people.length) return;
    var p = rec.people[0];
    box.innerHTML = '<span>지난번에 본 명식이 있습니다 · <b>' + esc(p.name) + '</b> ' +
      p.y + '.' + pad(p.m) + '.' + pad(p.d) + '</span>' +
      '<button type="button" id="recentFill">불러오기</button>';
    box.hidden = false;
    var btn = $('#recentFill');
    if (btn) btn.addEventListener('click', function () {
      fillForm(rec);
      var el = $('#sajuForm');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('지난 명식을 채웠습니다. 풀어보기를 눌러 주세요.');
    });
  }

  function fillForm(rec) {
    var p = rec.people[0];
    if (!p) return;
    if ($('#name')) $('#name').value = p.name || '';
    if ($('#birthY')) $('#birthY').value = p.y || '';
    if ($('#birthM')) $('#birthM').value = p.m ? pad(p.m) : '';
    if ($('#birthD')) $('#birthD').value = p.d ? pad(p.d) : '';
    if ($('#birthT')) $('#birthT').value = (p.hour === null || p.hour === undefined) ? '' : p.hour;
    if ($('#exName') && rec.people[1]) {
      $('#exName').value = rec.people[1].name || '';
      $('#exY').value = rec.people[1].y || '';
      $('#exM').value = rec.people[1].m ? pad(rec.people[1].m) : '';
      $('#exD').value = rec.people[1].d ? pad(rec.people[1].d) : '';
    }
  }

  function restoreFromUrl() {
    var id = new URLSearchParams(location.search).get('r');
    if (!id || !global.BKStore) return;
    var rec = global.BKStore.get(id);
    if (!rec) return;
    state.recId = id;
    fillForm(rec);
    if (rec.worry) {
      $$('.wchip').forEach(function (c) {
        c.classList.toggle('is-on', c.getAttribute('data-worry') === rec.worry);
      });
      state.worry = rec.worry;
    }
    var box = $('#reopenNote');
    if (box) {
      box.innerHTML = '보관함에서 연 기록입니다 · <b>' + esc(rec.people[0] ? rec.people[0].name : '') + '</b> ' +
        (rec.people[0] ? rec.people[0].y + '.' + pad(rec.people[0].m) + '.' + pad(rec.people[0].d) : '') +
        '<br>같은 명식으로 다시 펼칩니다.';
      box.hidden = false;
    }
    /* 저장된 명식은 바로 펼친다 */
    setTimeout(function () {
      var f = $('#sajuForm');
      if (!f) return;
      if (typeof f.requestSubmit === 'function') f.requestSubmit();
      else f.submit && f.submit();
    }, 420);
  }

  /* ── 제출 ─────────────────────────────── */
  function onSubmit(e) {
    if (e) e.preventDefault();
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'SELECT' || ae.tagName === 'TEXTAREA')) {
      try { ae.blur(); } catch (err) { }
    }
    clearErrors();

    var cfg = PRODUCT;
    var nameEl = $('#name');
    var name = (nameEl.value || '').trim();
    if (!name) {
      fieldError('#errName', '이름을 넣어 주세요.', nameEl);
      return;
    }
    if (name.length > 12) name = name.slice(0, 12);

    var d1 = readDate(GROUPS[0]);
    var p1 = dateProblem(d1, state.cal);
    if (p1) { fieldError('#errDate', p1.msg, $(GROUPS[0].ids[p1.idx])); return; }

    var tVal = $('#birthT') ? $('#birthT').value : '';
    var hour = tVal === '' ? null : +tVal;

    var my = buildChartOf({ y: d1.y, m: d1.m, d: d1.d, hour: hour, cal: state.cal, leap: state.leap });
    if (!my || my.error) {
      fieldError('#errDate', my && my.error === 'lunar_invalid'
        ? '그 음력 날짜는 달력에 없습니다. 윤달 표시나 날짜를 다시 확인해 주세요.'
        : '계산할 수 없는 날짜입니다. 생년월일을 다시 확인해 주세요.', $('#birthY'));
      return;
    }

    var exName = '', ex = null;
    if (cfg.people === 2) {
      var exNameEl = $('#exName');
      exName = ((exNameEl && exNameEl.value) || '').trim();
      if (!exName) {
        fieldError('#errExName', '상대방 이름을 넣어 주세요.', exNameEl);
        return;
      }
      if (exName.length > 12) exName = exName.slice(0, 12);
      var unknown = $('#exUnknown') && $('#exUnknown').checked;
      if (!unknown) {
        var d2 = readDate(GROUPS[1]);
        var p2 = dateProblem(d2, state.exCal);
        if (p2) {
          var hint = '상대방 생년월일을 넣거나, ‘정확히 모름’을 체크해 주세요. ' + p2.msg;
          var box = $('#errExDate');
          if (box) { box.textContent = hint; box.hidden = false; }
          var t = $(GROUPS[1].ids[p2.idx]);
          if (t) {
            t.classList.add('is-bad');
            t.setAttribute('aria-invalid', 'true');
            t.focus({ preventScroll: true });
            t.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }
        ex = buildChartOf({ y: d2.y, m: d2.m, d: d2.d, hour: null, cal: state.exCal, leap: false });
        if (!ex || ex.error) {
          setFormError(ex && ex.error === 'lunar_invalid'
            ? '그 음력 날짜는 달력에 없습니다. 상대방 날짜를 다시 확인해 주세요.'
            : '계산할 수 없는 날짜입니다. 상대방 생년월일을 확인해 주세요.', $('#exY'));
          return;
        }
      }
    }

    state.my = my; state.ex = ex;
    state.myName = name; state.exName = exName;

    /* 내 사주 프로필 — 이 기기에만 (localStorage). 다음부터 오늘의 운세는 바로, 다른 상품은 한 번에 채운다. */
    if (global.BKProfile) {
      global.BKProfile.set({
        name: name, gender: state.gender, cal: state.cal, leap: state.leap,
        y: d1.y, m: d1.m, d: d1.d, hour: hour
      });
    }

    var ctx = ctxFor(cfg, { my: my, ex: ex, myName: name, exName: exName, myGender: state.gender, exGender: state.exGender });
    var analysis;
    try {
      analysis = cfg.analyse(ctx);
    } catch (err) {
      if (global.console) console.error('[baekundang] analyse', err);
      setFormError('풀이를 만드는 중 문제가 생겼습니다. 날짜를 다시 확인해 주세요.');
      return;
    }
    state.analysis = analysis;

    var people = [{ role: '나', name: name, y: d1.y, m: d1.m, d: d1.d, hour: hour, cal: state.cal, leap: state.leap, gender: state.gender }];
    if (cfg.people === 2) {
      var pa = { role: '상대', name: exName, y: null, m: null, d: null, hour: null, cal: state.exCal, leap: false, gender: state.exGender };
      if (ex) { pa.y = ex.solar.y; pa.m = ex.solar.m; pa.d = ex.solar.d; }
      people.push(pa);
    }
    if (global.BKStore) {
      if (state.auto) {
        /* 저장된 정보로 바로 연 경우 — 같은 날 기록을 덮어쓴다(보관함이 쌓이지 않게) */
        var prevDay = global.BKStore.latest('daily');
        var todayStamp = global.BKStore.stamp(new Date().toISOString());
        if (prevDay && prevDay.stamp === todayStamp) state.recId = prevDay.id;
      }
      state.recId = global.BKStore.save({
        id: state.recId,
        product: cfg.id,
        title: cfg.title,
        master: cfg.master,
        kind: cfg.kind || '',
        people: people,
        worry: state.worry || '',
        unlocked: state.unlocked
      });
    }

    showLoading(function () {
      renderResult();
      var loading = $('#loading');
      if (loading) loading.hidden = true;
      var res = $('#result');
      if (res) { res.hidden = false; }
      document.body.classList.add('is-result');
      if (state.auto) renderProfileBar();
      window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(animateGauge, 140);
    });
  }

  /* ── 저장된 내 사주 (오늘의 운세 재방문) ── */
  function removeProfileBar() {
    var bar = $('#pfBar');
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
  }

  function switchToForm() {
    var res = $('#result');
    if (res) res.hidden = true;
    var loading = $('#loading');
    if (loading) loading.hidden = true;
    document.body.classList.remove('is-result');
    removeProfileBar();
    state.auto = false;
    /* 로딩 중 숨겼던 섹션을 되돌린다 */
    ['#formSec', '#introParts', '.pd-hero'].forEach(function (sel) {
      var el = $(sel);
      if (el && el.style) el.style.display = '';
    });
    if (global.BKProfile) global.BKProfile.fillForm();
    var sec = $('#formSec');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('이름과 생일을 고쳐 다시 볼 수 있습니다.');
  }

  function dropProfile() {
    if (global.BKProfile) global.BKProfile.clear();
    removeProfileBar();
    toast('저장한 정보를 지웠습니다. 다음부터는 직접 입력합니다.');
  }

  function renderProfileBar() {
    var res = $('#result');
    if (!res) return;
    removeProfileBar();
    var p = global.BKProfile && global.BKProfile.get();
    var meta = p ? (global.BKProfile.birth(p) + ' · ' + global.BKProfile.hourKo(p.hour)) : '';
    var bar = document.createElement('div');
    bar.className = 'pf-bar';
    bar.id = 'pfBar';
    bar.innerHTML = '<p class="pf-bar__k">저장된 내 정보로 바로 봤어요 — <b>' + esc(state.myName) + '</b>' +
      (meta ? ' · ' + esc(meta) : '') + '</p>' +
      '<span class="pf-bar__acts">' +
        '<button type="button" data-pf-edit>정보 바꾸기</button>' +
        '<button type="button" data-pf-del>저장 삭제</button>' +
      '</span>';
    var wrap = res.querySelector('.wrap');
    if (wrap) wrap.insertBefore(bar, wrap.firstChild);
    var edit = bar.querySelector('[data-pf-edit]');
    if (edit) edit.addEventListener('click', switchToForm);
    var del = bar.querySelector('[data-pf-del]');
    if (del) del.addEventListener('click', dropProfile);
  }

  function autoRun() {
    if (!PRODUCT || PRODUCT.id !== 'daily') return false;
    if (!inited) { state.autoPending = true; return false; }
    if (state.autoDone) return false;
    var p = global.BKProfile && global.BKProfile.get();
    if (!p) return false;
    if (!global.BKProfile.fillForm(p)) return false;
    state.autoDone = true;
    state.auto = true;
    state.worry = state.worry || '오늘 하루';
    var f = $('#sajuForm');
    if (!f) return false;
    try {
      if (typeof f.requestSubmit === 'function') f.requestSubmit();
      else f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    } catch (e) { }
    return true;
  }

  var loadTimer = null;
  function showLoading(done) {
    var box = $('#loading');
    if (!box) { done(); return; }
    box.hidden = false;
    var header = document.querySelector('.pd-hero');
    var intro = document.querySelector('#introParts');
    var form = document.querySelector('#formSec');
    if (header) header.style.display = 'none';
    if (intro) intro.style.display = 'none';
    if (form) form.style.display = 'none';
    var res = $('#result');
    if (res) res.hidden = true;
    window.scrollTo({ top: 0, behavior: 'auto' });

    var steps = PRODUCT.loadSteps || ['생년월일을 절기 시각에 맞추는 중', '명식의 오행을 세는 중', '풀이의 문장을 고르는 중'];
    var i = 0;
    var stepEl = $('#loadingStep');
    clearInterval(loadTimer);
    loadTimer = setInterval(function () {
      i = Math.min(i + 1, steps.length - 1);
      if (!stepEl) return;
      stepEl.style.opacity = '0';
      setTimeout(function () {
        stepEl.textContent = steps[i];
        stepEl.style.opacity = '1';
      }, 150);
    }, 640);
    setTimeout(function () {
      clearInterval(loadTimer);
      done();
    }, Math.min(3200, 900 + steps.length * 620));
  }

  /* ── 결과 그리기 ───────────────────────── */
  function gradeClass(grade) {
    if (!grade) return '';
    if (grade.key === 'low') return 'grade-pill--low';
    if (grade.key === 'mid') return 'grade-pill--mid';
    return '';
  }

  function renderResult() {
    var cfg = PRODUCT, a = state.analysis;
    var rhead = $('#resultTitle');
    if (rhead) rhead.innerHTML = a.title ? a.title : ('<b>' + esc(state.myName) + '</b>의 ' + esc(cfg.title));
    var meta = $('#resultMeta');
    if (meta) meta.innerHTML = a.meta || '';

    var v = $('#verdict');
    if (v) {
      var nums = (a.nums || []).slice(0, 3).map(function (n) {
        return '<div><span>' + esc(n.k) + '</span><b' + (n.gold ? ' class="is-gold"' : '') + '>' + esc(n.v) + '</b></div>';
      }).join('');
      v.innerHTML =
        '<div class="verdict__top">' +
        (a.grade ? '<span class="grade-pill ' + gradeClass(a.grade) + '">' + esc(a.grade.label) + '</span>' : '') +
        (a.badge ? '<span class="verdict__eyebrow">' + esc(a.badge) + '</span>' : '') +
        '</div>' +
        (a.who ? '<p class="verdict__who">' + a.who + (state.worry ? '<em class="verdict__worry">' + esc(state.worry) + '</em>' : '') + '</p>' : '') +
        '<h2 class="verdict__line">' + (a.verdictLine || '') + '</h2>' +
        (typeof a.score === 'number'
          ? '<div class="score-box"><div class="score-big">' + a.score + '<small>점</small></div>' +
            '<div class="gauge"><div class="gauge__bar"><span data-w="' + a.score + '"></span></div>' +
            '<div class="gauge__cap"><span>' + esc(a.gaugeLow || '25') + '</span><span>' + esc(a.gaugeHigh || '95') + '</span></div></div></div>'
          : '') +
        (nums ? '<div class="verdict__nums">' + nums + '</div>' : '');
      v.hidden = false;
    }

    var chartBox = $('#chartBox');
    if (chartBox) {
      if (a.chartHtml) { chartBox.innerHTML = a.chartHtml; chartBox.hidden = false; }
      else chartBox.hidden = true;
    }

    var free = $('#freeBody');
    if (free) free.innerHTML = a.freeHtml || '';

    var paid = $('#paid');
    if (cfg.people >= 1 && a.parts && a.parts.length) {
      if (paid) paid.hidden = false;
      var head = $('#paidTitle');
      if (head) head.innerHTML = a.paidTitle || (j(state.myName, 'a') + ', 여기서부터는 ' + cfg.master + '의 본 이야기다');
      var sub = $('#paidSub');
      if (sub) sub.textContent = a.paidSub || cfg.paidSub || '';
      renderTeaser(a.parts);
      var body = $('#paidBody');
      if (body) body.innerHTML = '';
      var done = $('#paidDone');
      if (done) done.hidden = true;
      var lock = $('#lock');
      if (lock) lock.classList.remove('is-open');
      if (paid) paid.classList.remove('is-open');
      var hint = $('#paidHint');
      if (hint) hint.textContent = cfg.teaserHint || '앞 문단은 그대로 읽힙니다. 달과 날짜, 이름만 가렸습니다.';
      var paidPrice = $('#paidPrice');
      if (paidPrice) paidPrice.textContent = cfg.price ? cfg.price.toLocaleString('ko-KR') + '원' : '';
      var paidWas = $('#paidWas');
      if (paidWas) paidWas.textContent = cfg.listPrice ? cfg.listPrice.toLocaleString('ko-KR') + '원' : '';
      if (state.unlocked) unlock(true);
    } else if (paid) {
      paid.hidden = true;
    }

    document.title = cfg.title + ' · ' + state.myName + ' — 백운당';
  }

  function renderTeaser(parts) {
    var box = $('#paidTeaser');
    if (!box) return;
    box.innerHTML = parts.map(function (p) {
      return '<div class="teaser-part">' +
        '<h4><span>' + esc(p.n) + '</span>' + esc(p.title) + '</h4>' +
        (p.badges && p.badges.length ? '<div class="badges">' + p.badges.map(function (b) { return '<span class="tag' + (b.k ? ' tag--' + b.k : '') + '">' + esc(b.t) + '</span>'; }).join('') + '</div>' : '') +
        '<p>' + (p.teaser || '') + '</p>' +
        '</div>';
    }).join('') + '<div class="teaser-fade"></div>';
  }

  function partHtml(p, idx) {
    return '<section class="part" id="part-' + (idx + 1) + '">' +
      '<span class="part__num">' + esc(p.n) + '</span>' +
      '<h4>' + esc(p.title) + '</h4>' +
      (p.sub ? '<p class="part__sub">' + esc(p.sub) + '</p>' : '') +
      (p.badges && p.badges.length ? '<div class="part__badges">' + p.badges.map(function (b) { return '<span class="tag' + (b.k ? ' tag--' + b.k : '') + '">' + esc(b.t) + '</span>'; }).join('') + '</div>' : '') +
      p.body +
      '</section>';
  }

  function unlock(fromRestore) {
    if (!state.analysis) return;
    if (state.unlocked && !fromRestore) return;
    state.unlocked = true;
    var modal = $('#payModal');
    if (modal) modal.hidden = true;
    var parts = state.analysis.parts || [];
    var body = $('#paidBody');
    if (body) body.innerHTML = parts.map(partHtml).join('');
    var paid = $('#paid');
    if (paid) paid.classList.add('is-open');
    var lock = $('#lock');
    if (lock) lock.classList.add('is-open');
    var done = $('#paidDone');
    if (done) done.hidden = false;
    var sticky = $('#sticky');
    if (sticky) sticky.hidden = true;
    if (global.BKStore && state.recId) global.BKStore.update(state.recId, { unlocked: true });
    if (!fromRestore) {
      toast('풀이가 열렸습니다');
      setTimeout(function () {
        var first = $('#part-1');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 160);
    }
  }

  function openPayModal() {
    if (!state.analysis) return;
    var m = $('#payModal');
    if (!m) return;
    var title = $('#payTitle');
    if (title) title.textContent = PRODUCT.payTitle || (PRODUCT.master + '의 ' + PRODUCT.title + ' 열기');
    var names = $('#payNames');
    if (names) names.textContent = state.exName ? state.myName + ' · ' + state.exName : state.myName;
    m.hidden = false;
    var agree = $('#payAgree');
    var btn = $('#payBtn');
    if (agree) agree.checked = false;
    if (btn) btn.disabled = true;
  }

  function animateGauge() {
    var bar = $('.gauge__bar span');
    if (bar) bar.style.width = bar.getAttribute('data-w') + '%';
  }

  function initStickyWatch() {
    var sticky = $('#sticky');
    var paid = $('#paid');
    if (!sticky || !paid || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (state.unlocked) return;
        sticky.hidden = !en.isIntersecting;
      });
    }, { rootMargin: '-20% 0px -30% 0px' });
    io.observe(paid);
  }

  var timerEnd = null;
  function startTimer() {
    var els = $$('.js-timer');
    if (!els.length) return;
    function msToMidnight() {
      var now = Date.now();
      var k = new Date(now + 9 * 3600 * 1000);
      var next = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + 1) - 9 * 3600 * 1000;
      return next - now;
    }
    timerEnd = Date.now() + msToMidnight();
    (function tick() {
      var d = timerEnd - Date.now();
      if (d <= 0) { timerEnd = Date.now() + msToMidnight() + 1000; d = timerEnd - Date.now(); }
      var txt = pad(Math.floor(d / 3600000)) + ':' + pad(Math.floor(d % 3600000 / 60000)) + ':' + pad(Math.floor(d % 60000 / 1000));
      els.forEach(function (el) { el.textContent = txt; });
      setTimeout(tick, 1000);
    })();
  }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2400);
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

  /* ── 공용 표 · 그래프 ──────────────────── */
  function chartTable(chart, title, sub) {
    var order = ['year', 'month', 'day', 'hour'];
    var labels = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    var cells = order.map(function (k) {
      var p = chart.pillars[k];
      if (!p) {
        return '<div class="chart-cell p-empty"><i>' + labels[k] + '</i><strong>—</strong><em>시간 모름</em></div>';
      }
      var e = M.STEM_ELEM[p.stem];
      var god = k === 'day' ? '일간' : M.tenGod(chart.dayMaster.stem, p.stem);
      return '<div class="chart-cell"><i>' + labels[k] + '</i><strong class="el-' + e + '">' + ganji(p.stem, p.branch) + '</strong><em>' + god + '</em></div>';
    }).join('');
    return '<div class="chart-wrap">' +
      (title ? '<p class="chart-name">' + title + (sub ? '<span>' + sub + '</span>' : '') + '</p>' : '') +
      '<div class="chart-grid">' + cells + '</div></div>';
  }

  function ohaengBars(chart) {
    var counts = chart.counts.counts;
    var max = 8;
    return '<div class="ohaeng">' + ELEM_ORDER.map(function (e) {
      var n = counts[e];
      var w = Math.round(n / max * 100);
      return '<div class="ohaeng__row"><i>' + e + '</i><span class="bar"><span style="width:' + w + '%;background:' + EL_COLOR[e] + '"></span></span><b>' + n + '</b></div>';
    }).join('') + '</div>';
  }

  /* ── 공용 유틸 묶음 ────────────────────── */
  var U = {
    esc: esc, j: j, josa: josa, pad: pad, ganji: ganji, ganjiKo: ganjiKo, elH: elH,
    STEMS: M.STEMS, STEMS_KO: M.STEMS_KO, BRANCHES: M.BRANCHES, BRANCHES_KO: M.BRANCHES_KO,
    STEM_ELEM: M.STEM_ELEM, BRANCH_ELEM: M.BRANCH_ELEM, BRANCH_MAIN_STEM: M.BRANCH_MAIN_STEM,
    ELEM_ORDER: ELEM_ORDER, EL_COLOR: EL_COLOR, EL_WORD: EL_WORD, MON: MON, JISI: JISI, JISI_HAN: JISI_HAN,
    tenGod: M.tenGod, branchRelation: M.branchRelation, stemRel: stemRel, branchRel: branchRel,
    REL_POINT: REL_POINT, pillarList: pillarList, pillarsLine: pillarsLine, birthLine: birthLine, jisiOf: jisiOf,
    lacking: lacking, strongElem: strongElem, hasElem: hasElem, godCount: godCount, godSum: godSum,
    monthsOf: monthsOf, saewoonOf: saewoonOf, monthName: monthName, monthRangeOf: monthRangeOf, pickMonths: pickMonths,
    relationsWith: M.relationsWith, jdn: M.jdn,
    bandOf: bandOf, clamp: clamp, chartTable: chartTable, ohaengBars: ohaengBars
  };

  var PRODUCT = null;
  var inited = false;

  function init() {
    PRODUCT = global.BK_PRODUCT;
    if (!PRODUCT) return;
    state.cfg = PRODUCT;
    if (PRODUCT.people === 2) {
      var exSeg = $('[data-ex-gender]');
      if (exSeg) state.exGender = exSeg.getAttribute('data-ex-gender');
    }
    initForm();
    initReveal();
    if (global.Funnel && ($('#formSec .funnel') || $('#formSec'))) {
      var froot = $('#formSec .funnel') || $('#formSec');
      global.Funnel.init({
        root: froot,
        form: $('#sajuForm'),
        say: PRODUCT.say,
        validate: PRODUCT.validateStep,
        onStep: function (i, v) { state.worry = v.worry || state.worry; }
      });
      state.worry = (global.Funnel.active && global.Funnel.active.values().worry) || '';
    }
    if (global.BKStore && !global.BKStore.alive()) {
      $$('.lib-unsupported').forEach(function (el) { el.hidden = false; });
    }
    if (PRODUCT.onReady) PRODUCT.onReady({ util: U, state: state, toast: toast });
    if (global.BKProfile) global.BKProfile.mountLoader();
    inited = true;
    if (state.autoPending) { state.autoPending = false; autoRun(); }
  }

  global.BKRead = {
    util: U,
    state: state,
    init: init,
    buildChartOf: buildChartOf,
    renderTeaser: renderTeaser,
    toast: toast,
    autoRun: autoRun,
    profileBar: renderProfileBar
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
