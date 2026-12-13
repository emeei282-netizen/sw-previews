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

  var state = { gender: '남', calendar: 'solar', leap: false, hour: null, chart: null, summary: null, unlocked: false };

  var EL_CLASS = { '목': 'el-mok', '화': 'el-hwa', '토': 'el-to', '금': 'el-geum', '수': 'el-su' };
  var EL_COLOR = { '목': 'var(--mok)', '화': 'var(--hwa)', '토': 'var(--to)', '금': 'var(--geum)', '수': 'var(--su)' };
  var EL_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var PILLAR_LABEL = { year: '년주', month: '월주', day: '일주', hour: '시주' };
  var PILLAR_LABEL_H = { year: '年柱', month: '月柱', day: '日柱', hour: '時柱' };
  var BRANCH_POS = { year: '년지', month: '월지', day: '일지', hour: '시지' };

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
  function withJosa(text, reading, kind) {
    var pair = { 'i': ['이', '가'], 'e': ['은', '는'], 'g': ['과', '와'], 'eu': ['을', '를'], 'ida': ['이다', '다'] }[kind];
    return text + (hasJong(reading) ? pair[0] : pair[1]);
  }
  function branchRef(b) { return M.BRANCHES_KO[b] + '(' + M.BRANCHES[b] + ')'; }

  /* ── 초기화 ────────────────────────────── */
  function init() {
    var ySel = $('#birthY');
    var nowY = 2026;
    for (var y = nowY; y >= 1930; y--) {
      ySel.appendChild(new Option(y + '년', y));
    }
    ySel.value = '2000';

    var mSel = $('#birthM');
    for (var m = 1; m <= 12; m++) mSel.appendChild(new Option(m + '월', m));

    rebuildDays();
    mSel.addEventListener('change', rebuildDays);
    ySel.addEventListener('change', rebuildDays);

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
          : '양력으로 계산합니다.';
      });
    });

    $('#leapBtn').addEventListener('click', function () {
      if (this.disabled) return;
      state.leap = !state.leap;
      this.classList.toggle('is-on', state.leap);
    });

    $('#sajuForm').addEventListener('submit', onSubmit);
    $('#openPay').addEventListener('click', openPay);
    $('#stickyBtn').addEventListener('click', openPay);
    $('#payBtn').addEventListener('click', function () {
      $('#payModal').hidden = true;
      $('#demoModal').hidden = false;
    });
    $('#demoOpen').addEventListener('click', function () {
      $('#demoModal').hidden = true;
      unlock();
    });
    $$('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        $('#payModal').hidden = true;
        $('#demoModal').hidden = true;
      });
    });
    $$('.seg--pay .seg__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.seg--pay .seg__btn').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        var hint = { kakao: '카카오톡으로 결제창이 열립니다.', bank: '입금이 확인되면 5분 안에 풀이가 열립니다.', card: '국내 모든 카드사로 결제할 수 있습니다.' };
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

    renderReviews($('#reviews'), C.reviews.slice(0, 4));
    renderReviews($('#reviewsResult'), C.reviews.slice(1));
    renderFaq();
    startTimer();
    initReveal();
    initSticky();
    initHeroVideo();
    initVoice();
  }

  /* ── 도사 목소리 ─────────────────────── */
  var voice = { btn: null, audio: null, label: null, on: false };

  function initVoice() {
    voice.btn = $('#voiceBtn');
    voice.audio = $('#voiceAudio');
    voice.label = $('#voiceLabel');
    if (!voice.btn || !voice.audio) return;

    voice.audio.volume = 0.9;
    voice.btn.addEventListener('click', toggleVoice);
    voice.audio.addEventListener('ended', function () { setVoice(false); });
    voice.audio.addEventListener('error', function () {
      setVoice(false);
      voice.btn.hidden = true;
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && voice.on) setVoice(false);
    });
    window.addEventListener('pagehide', function () { pauseVoice(); });
  }

  function toggleVoice() {
    if (voice.on) { setVoice(false); return; }
    try {
      if (voice.audio.ended || voice.audio.currentTime > 0) voice.audio.currentTime = 0;
    } catch (e) {}
    var p = voice.audio.play();
    if (p && p.then) {
      p.then(function () { setVoice(true); }).catch(function () { setVoice(false); });
    } else {
      setVoice(true);
    }
  }

  function pauseVoice() {
    if (!voice.audio) return;
    voice.audio.pause();
    try { voice.audio.currentTime = 0; } catch (e) {}
  }

  function setVoice(on) {
    voice.on = !!on;
    if (!on) pauseVoice();
    if (voice.btn) {
      voice.btn.classList.toggle('is-on', !!on);
      voice.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      voice.btn.setAttribute('aria-label', on ? '도사 목소리 끄기' : '백운 도사 목소리 듣기');
    }
    if (voice.label) voice.label.textContent = on ? '소리 끄기' : '도사 목소리 듣기';
  }

  function stopVoice() {
    if (!voice.audio) return;
    setVoice(false);
  }

  function rebuildDays() {
    var y = +$('#birthY').value, m = +$('#birthM').value;
    var dSel = $('#birthD');
    var keep = dSel.value;
    var days = new Date(y, m, 0).getDate();
    dSel.innerHTML = '';
    for (var d = 1; d <= days; d++) dSel.appendChild(new Option(d + '일', d));
    if (keep && +keep <= days) dSel.value = keep;
    else dSel.value = 1;
  }

  function renderReviews(root, list) {
    if (!root) return;
    root.innerHTML = list.map(function (r) {
      return '<article class="review">' +
        '<div class="review__stars">' + '★'.repeat(r.stars) + '<span style="opacity:.25">' + '★'.repeat(5 - r.stars) + '</span></div>' +
        '<p class="review__text">' + esc(r.text) + '</p>' +
        '<div class="review__who"><b>' + esc(r.nick) + '</b><span>' + esc(r.meta) + '</span></div>' +
        '</article>';
    }).join('');
  }

  function renderFaq() {
    $('#faqList').innerHTML = C.faq.map(function (f) {
      return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>';
    }).join('');
  }

  /* ── 제출 ──────────────────────────────── */
  function onSubmit(e) {
    e.preventDefault();
    var y = +$('#birthY').value, m = +$('#birthM').value, d = +$('#birthD').value;
    var tVal = $('#birthT').value;
    var hour = tVal === '' ? null : +tVal;
    var input = { y: y, m: m, d: d, hour: hour, calendar: state.calendar, leap: state.leap };

    var err = $('#formError');
    err.hidden = true;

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
    state.name = ($('#name').value || '').trim();

    stopVoice();
    $('#landing') && $('#landing').remove();
    $$('.section--teaser .almanac').forEach(function (n) { n.style.display = 'none'; });
    document.title = '백운당 · ' + (state.name || '당신') + '의 2027 신년운세';

    showLoading(function () {
      renderResult(chart);
      $('#loading').hidden = true;
      $('#result').hidden = false;
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  function showLoading(done) {
    var steps = [
      '생년월일을 절기 시각에 맞추는 중',
      '여덟 글자의 오행을 세는 중',
      '2027 정미년과 마주 세우는 중',
      '백운 도사의 문장을 고르는 중'
    ];
    var box = $('#loading');
    box.hidden = false;
    $('#top') && ($('#top').style.display = 'none');
    $$('.section').forEach(function (s) { s.style.display = 'none'; });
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

    renderChart(chart);
    renderIlgan(chart);
    renderOhaeng(chart);
    var summary = M.summarizeYear(chart, YEAR);
    state.summary = summary;
    renderSaewoon(chart, summary);
    renderThree(summary);
    renderPaid(chart, summary);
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
    lines.push('여덟 글자 가운데 ' + iga(strong) + ' ' + c.counts[strong] + '개로 가장 두텁다. ' + C.elements[strong].nature);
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
    $('#ohaengCap').textContent = chart.counts.letters === 8 ? '여덟 글자 기준' : '여섯 글자 기준';
  }

  function renderSaewoon(chart, s) {
    var sw = s.saewoon;
    var tg = s.tenGod, bg = s.branchGod;
    var keys = [C.tenGods[tg].keyword, C.tenGods[bg].keyword];
    s.relations.forEach(function (r) { keys.push(relKeyword(r.type)); });
    $('#saewoonKeys').innerHTML = keys.slice(0, 4).map(function (k, i) {
      return '<span class="key' + (i === 0 ? ' key--jusa' : '') + '">' + esc(k) + '</span>';
    }).join('');

    $('#myeonggu').textContent = C.myeonggu[tg];

    var dm = chart.dayMaster.stem;
    var p1 = YEAR + '년 ' + C.yearName + '의 하늘에는 ' + M.STEMS[sw.stem] + '(' + M.STEMS_KO[sw.stem] + ')' + M.STEM_ELEM[sw.stem] + '가 앉고, ' +
      '땅에는 ' + M.BRANCHES[sw.branch] + '(' + M.BRANCHES_KO[sw.branch] + ')' + M.BRANCH_ELEM[sw.branch] + '가 깔린다. ' +
      '네 일간 ' + M.STEMS[dm] + M.ELEMENTS_HANJA[chart.dayMaster.element] + '(' + M.STEMS_KO[dm] + chart.dayMaster.element + ')' + (hasJong(chart.dayMaster.element) ? '과는 ' : '와는 ') + tg + '의 자리에서 만난다. ' +
      C.tenGods[tg].work;
    var p2 = '';
    if (s.relations.length) {
      p2 = '땅에서 미' + "(未)토가 " + s.relations.map(function (r) {
        return withJosa(BRANCH_POS[r.pillar] + ' ' + branchRef(r.branch), M.BRANCHES_KO[r.branch], 'g') + ' ' + r.label;
      }).join(', ') + '으로 얽힌다. ' + C.relations[s.relations[0].type].line;
    } else {
      p2 = '땅에서는 크게 부딪히는 자리가 없다. 판을 새로 벌이기보다 이미 잡은 것을 다지는 쪽이 맞다.';
    }
    var p3 = '미토 속의 기운은 ' + ida(bg) + '. ' + C.tenGods[bg].month + '이라, ' + C.tenGods[tg].keyword + '과 ' + C.tenGods[bg].keyword + '이 한 해의 두 축이 된다. ' +
      firstHalf(chart, s);
    $('#saewoonBody').innerHTML = [p1, p2, p3].map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
  }

  function relKeyword(type) {
    return { '충': '변화', '합': '인연', '형': '매듭', '원진': '감정 정리', '삼합': '판', '해': '뒷정리' }[type] || '';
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

    var rows = [
      { m: s.moneyTop.month + '월', t: '돈이 들어오는 달', d: ganjiKo(s.moneyTop.stem, s.moneyTop.branch) + '월 · ' + C.tenGods[s.moneyTop.tenGod].month },
      { m: s.worst.month + '월', t: '가장 조심할 달', d: ganjiKo(s.worst.stem, s.worst.branch) + '월 · ' + C.tenGods[s.worst.tenGod].month },
      { wide: true, m: move.length ? move.map(function (x) { return x.month; }).join(' · ') + '월' : '뚜렷한 때 없음', t: '움직여도 되는 때 · 이직·이사', d: move.length ? move.map(function (x) { return ganjiKo(x.stem, x.branch) + '월'; }).join(' · ') + ' — 충이 걸린 달. 옮기고 바꾸는 일이 생긴다.' : '충이 걸린 달이 없다. 무리한 이동은 피하라.' }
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

  /* ── 유료 영역 ─────────────────────────── */
  function worstRelation(rels) {
    var order = ['형', '충', '원진', '해', '합', '삼합'];
    return rels.slice().sort(function (a, b) { return order.indexOf(a.type) - order.indexOf(b.type); })[0];
  }

  function renderPaid(chart, s) {
    var tg = s.tenGod;
    var money = s.months.slice().sort(function (a, b) { return b.money - a.money || b.score - a.score; });
    var top = money[0], second = money[1], low = money[money.length - 1];

    $('#moneyP1').textContent = '2027년 재물운의 결은 ' + ida(tg) + '. ' + C.tenGods[tg].money;
    $('#moneyP2').textContent = leakLine(chart, s);
    $('#moneyP3').textContent = '돈이 붙는 달은 ' + top.month + '월(' + ganjiKo(top.stem, top.branch) + '월)이다. ' +
      C.tenGods[top.tenGod].month + '이라, 이 달에 들어온 돈은 묶어 두어라. ' +
      '그다음으로 돈이 붙는 달은 ' + money.slice(1, 3).map(function (m) { return m.month + '월'; }).sort().join(', ') + '. ' +
      '반대로 ' + low.month + '월(' + ganjiKo(low.stem, low.branch) + '월)은 ' + C.tenGods[low.tenGod].month +
      '이라, 큰 지출과 보증은 이 달을 피해라.';

    var workBest = s.months.slice().sort(function (a, b) {
      var w = { '정관': 3, '편관': 2, '정인': 2, '정재': 2, '편재': 1 }[b.tenGod] || 0;
      var w2 = { '정관': 3, '편관': 2, '정인': 2, '정재': 2, '편재': 1 }[a.tenGod] || 0;
      return (w + b.score * .4) - (w2 + a.score * .4);
    })[0];
    $('#workP1').textContent = '직업운의 결도 ' + ida(tg) + '. ' + C.tenGods[tg].work;
    $('#workP2').textContent = '자리를 세우기 좋은 달은 ' + workBest.month + '월(' + ganjiKo(workBest.stem, workBest.branch) + '월)이다. ' +
      C.tenGods[workBest.tenGod].month + '이니, 문서와 계약, 면접은 이 달에 몰아 잡아라. ' +
      (s.best ? '한 해 가운데 가장 트이는 달은 ' + s.best.month + '월이다. ' + s.best.month + '월에 시작한 일은 연말까지 끌고 갈 힘이 있다.' : '');

    var guiin = guiinAnimals(chart, s.saewoon.branch);
    var dm = chart.dayMaster.stem;
    $('#loveP1').textContent = '연애의 결은 ' + C.tenGods[tg].love;
    $('#loveP2').textContent = '2027년 네 귀인은 ' + guiin.animals + '. ' + guiin.note +
      (s.relations.length
        ? C.relations[s.relations[0].type].love
        : '세운과 크게 얽히는 자리가 없으니, 인연은 앉아서 기다리지 말고 만나러 나가야 한다.');

    $('#monthCalendar').innerHTML = s.months.map(function (m) {
      var rels = m.relations.map(function (x) { return C.relations[x.type].short; });
      var rel = rels.length ? rels.filter(function (v, i) { return rels.indexOf(v) === i; }).slice(0, 2).join(' · ') : '걸리는 자리 없음';
      return '<li><span class="cal__m">' + m.month + '월<small>' + ganjiKo(m.stem, m.branch) + '월</small></span>' +
        '<span class="cal__t"><b>' + esc(C.tenGods[m.tenGod].month) + '</b><span>' + esc(rel) + '</span></span>' +
        '<span class="grade grade--' + m.grade + '">' + m.grade + '</span></li>';
    }).join('');

    $('#avoidP').textContent = '가장 조심할 달은 ' + s.worst.month + '월(' + ganjiKo(s.worst.stem, s.worst.branch) + '월)이다. ' +
      C.tenGods[s.worst.tenGod].month + '이고, ' +
      (s.worst.relations.length ? s.worst.relations.map(function (r) { return withJosa(BRANCH_POS[r.pillar] + ' ' + branchRef(r.branch), M.BRANCHES_KO[r.branch], 'g') + ' ' + r.label; }).join(', ') + '이 걸린다. ' + C.relations[worstRelation(s.worst.relations).type].line : '크게 얽히는 자리는 없지만 기운이 비어 있다. ') +
      ' 이 달에는 새 계약, 보증, 큰 이동을 미뤄라. 대신 안 쓰는 것을 정리하고 몸을 쉬게 하면 액을 줄인다.';

    var lackEl = chart.counts.missing.length ? chart.counts.missing[0] : chart.counts.weakest;
    $('#gaewoonList').innerHTML = C.elements[lackEl].gaewoon.map(function (g) {
      return '<li>' + esc(g) + '</li>';
    }).join('') + '<li>' + esc(C.elements[lackEl].name + '의 기운이 약한 해다. ' + s.months.filter(function (m) { return m.grade === '길'; }).slice(0, 2).map(function (m) { return m.month + '월'; }).join(', ') + '에 이 셋을 특히 지켜라.') + '</li>';
  }

  function leakLine(chart, s) {
    var bad = s.relations.filter(function (r) { return r.type === '형' || r.type === '원진' || r.type === '충'; });
    var dm = M.STEMS[chart.dayMaster.stem];
    if (bad.length) {
      var b = bad[0];
      return '네 여덟 글자에서 돈이 새는 자리는 ' + withJosa(BRANCH_POS[b.pillar] + ' ' + branchRef(b.branch), M.BRANCHES_KO[b.branch], 'ida') + '. ' +
        '세운 미토와 ' + eul(b.label) + ' 이루니, ' + C.relations[b.type].line + ' 돈이 나가는 일은 사람과 약속을 통해 들어온다. 보증과 공동 지출에서 내 몫을 먼저 적어 두어라.';
    }
    var lack = chart.counts.missing[0] || chart.counts.weakest;
    return '네 여덟 글자에 ' + lack + '의 기운이 얇다. ' + C.elements[lack].lack +
      ' 돈이 들어와도 붙잡는 힘이 약하니, 들어온 날 바로 나눠 담아라. 통장을 하나 더 만들어 묶어 두는 것만으로 새는 돈이 줄어든다.';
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
      ? '이미 네 곁에 ' + already.map(function (b) { return M.ANIMALS[b]; }).join('·') + '띠가 있다. 그 사람의 말을 먼저 들어라. '
      : partners.length
        ? '새로 만나는 사람 가운데 이 띠가 있으면 오래 두어라. '
        : '올해는 띠보다 사람의 됨됨이를 보아라. ';
    if (!partners.length) animals = '토(土)의 기운을 가진 사람';
    return { animals: animals, note: note };
  }

  /* ── 해제 · 결제 ───────────────────────── */
  function openPay() {
    $('#payModal').hidden = false;
  }

  function unlock() {
    state.unlocked = true;
    $('#paidStage').classList.add('is-open');
    $('#paidDone').hidden = false;
    $('#sticky').hidden = true;
    toast('풀이가 열렸습니다');
    var head = $('.paid__head');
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

  function startTimer() {
    var end = new Date('2027-01-01T00:00:00+09:00').getTime();
    var els = $$('.js-timer');
    if (!els.length) return;
    function tick() {
      var d = end - Date.now();
      var txt;
      if (d <= 0) txt = '마감';
      else {
        var days = Math.floor(d / 86400000);
        var h = Math.floor(d % 86400000 / 3600000);
        var m = Math.floor(d % 3600000 / 60000);
        var s = Math.floor(d % 60000 / 1000);
        txt = days + '일 ' + pad(h) + ':' + pad(m) + ':' + pad(s);
      }
      els.forEach(function (el) { el.textContent = txt; });
      if (d > 0) setTimeout(tick, 1000);
    }
    tick();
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
    var paid = $('#paid');
    if (!paid || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var show = en.isIntersecting && !state.unlocked && $('#result').hidden === false;
        $('#sticky').hidden = !show;
      });
    }, { threshold: .08 });
    io.observe(paid);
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
