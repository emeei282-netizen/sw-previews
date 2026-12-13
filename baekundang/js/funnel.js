/* 백운당 1문 1답 퍼널 — 웹툰 컷 한 장씩 넘기는 스텝 컨트롤러
   페이지가 그린 .step[data-q] 들을 하나씩 보여 주고, 단계별 검증을 통과해야 다음 컷으로 넘긴다.
   마지막 컷에서 폼을 제출한다. (제출·계산은 각 페이지의 엔진이 맡는다) */
(function (global) {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function dig(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  /* 모바일 소프트 키보드 닫기 — 입력칸에 포커스가 남아 있으면 blur */
  function closeKeyboard() {
    var el = document.activeElement;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA')) {
      try { el.blur(); } catch (e) { }
    }
  }

  var API = { active: null };

  function values(form, state) {
    var v = {};
    var g = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
    v.name = (g('name') || g('myName') || '').trim();
    v.exName = (g('exName') || '').trim();
    v.y = +dig('' + (g('birthY') || g('myY')));
    v.m = +dig('' + (g('birthM') || g('myM')));
    v.d = +dig('' + (g('birthD') || g('myD')));
    var hRaw = g('birthT') || g('myT');
    v.hour = hRaw === '' ? null : +hRaw;
    v.exY = +dig('' + g('exY'));
    v.exM = +dig('' + g('exM'));
    v.exD = +dig('' + g('exD'));
    v.cal = (state && state.cal) || 'solar';
    v.leap = !!(state && state.leap);
    v.exCal = (state && state.exCal) || 'solar';
    var w = form.querySelector('.wchip.is-on');
    v.worry = w ? (w.getAttribute('data-worry') || '') : '';
    return v;
  }

  function init(opt) {
    var root = opt.root;
    var form = opt.form;
    if (!root || !form) return null;
    var steps = $$('.step', form);
    if (!steps.length) return null;

    var elQ = $('[data-q]', root);
    var elReact = $('[data-react]', root);
    var elCur = $('[data-cur]', root);
    var elTotal = $('[data-total]', root);
    var elBar = $('[data-bar]', root);
    var elErr = $('.funnel__err', form);
    var btnBack = $('[data-back]', form);
    var btnNext = $('[data-next]', form);
    var art = $('.funnel__art img', root);
    var idx = 0;
    var total = steps.length;

    if (elTotal) elTotal.textContent = total;
    if (!form.querySelector('button[type=submit]')) {
      var sb = document.createElement('button');
      sb.type = 'submit';
      sb.hidden = true;
      sb.setAttribute('aria-hidden', 'true');
      form.appendChild(sb);
    }

    function state() { return (global.BKRead && global.BKRead.state) || {}; }

    function show(i, reactText) {
      idx = Math.max(0, Math.min(total - 1, i));
      steps.forEach(function (s, k) { s.hidden = k !== idx; });
      var step = steps[idx];
      var q = step.getAttribute('data-q') || '';
      if (elQ) elQ.innerHTML = q;
      if (elReact) {
        elReact.innerHTML = reactText || '';
        elReact.style.display = reactText ? '' : 'none';
      }
      if (elCur) elCur.textContent = idx + 1;
      if (elBar) elBar.style.width = Math.round((idx + 1) / total * 100) + '%';
      if (art) {
        var crop = step.getAttribute('data-crop');
        art.style.objectPosition = crop || '50% 18%';
        art.style.transform = 'scale(' + (step.getAttribute('data-zoom') || 1) + ')';
      }
      if (btnBack) btnBack.disabled = idx === 0;
      if (btnNext) {
        var label = step.getAttribute('data-final');
        btnNext.textContent = label || '다음';
        btnNext.classList.toggle('btn--primary', true);
      }
      if (elErr) { elErr.hidden = true; elErr.textContent = ''; }
      /* 컷이 넘어갈 때는 어떤 칸에도 포커스를 주지 않는다 — 모바일 키보드가 잘못 올라오지 않게 */
      if (opt.onStep) opt.onStep(idx, values(form, state()));
    }

    function err(msg, el) {
      if (elErr) { elErr.textContent = msg; elErr.hidden = false; }
      if (el) {
        el.classList.add('is-bad');
        try { el.focus({ preventScroll: true }); } catch (e) { }
        if (el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function clearErr() {
      if (elErr) { elErr.hidden = true; elErr.textContent = ''; }
      $$('.is-bad', form).forEach(function (el) { el.classList.remove('is-bad'); });
    }

    function skipped(step) {
      var sel = step.getAttribute('data-skip-when');
      if (!sel) return false;
      var el = document.querySelector(sel);
      return !!(el && el.checked);
    }

    function validate(step) {
      if (skipped(step)) return null;
      /* 1) 고민 칩 */
      var wg = step.querySelector('[data-worry-group]');
      if (wg && !wg.querySelector('.wchip.is-on')) {
        return { msg: wg.getAttribute('data-worry-msg') || '하나 골라 주세요.', el: wg.querySelector('.wchip') };
      }
      /* 2) 필수 글자 */
      var texts = $$('input[type=text][data-req], input[type=text][required]', step);
      for (var i = 0; i < texts.length; i++) {
        if (!(texts[i].value || '').trim()) {
          return { msg: texts[i].getAttribute('data-req-msg') || '빈칸을 채워 주세요.', el: texts[i] };
        }
      }
      /* 3) 날짜 세 칸 */
      var trio = $$('.date-in', step);
      if (trio.length === 3) {
        var y = +dig(trio[0].value), m = +dig(trio[1].value), d = +dig(trio[2].value);
        var isEx = step.getAttribute('data-who') === 'ex';
        var cal = isEx ? state().exCal : state().cal;
        if (!y || !m || !d) {
          return { msg: '연·월·일 세 칸을 모두 넣어 주세요.', el: !y ? trio[0] : (!m ? trio[1] : trio[2]) };
        }
        if (y < 1900 || y > 2026) return { msg: '태어난 해는 1900년부터 2026년까지 넣을 수 있습니다.', el: trio[0] };
        if (m < 1 || m > 12) return { msg: '달은 1월부터 12월까지입니다. 두 자리로 넣어 주세요.', el: trio[1] };
        var max = cal === 'lunar' ? 30 : new Date(y, m, 0).getDate();
        if (d < 1 || d > max) {
          return { msg: cal === 'lunar' ? '음력은 1일부터 30일까지 넣을 수 있습니다.' : m + '월은 ' + max + '일까지 있습니다.', el: trio[2] };
        }
        if (isEx && step.querySelector('[data-skip]:checked')) {
          /* 상대 생일 모름 — 검증 통과 */
        }
      }
      if (opt.validate) {
        var custom = opt.validate(idx, values(form, state()));
        if (custom) return custom;
      }
      return null;
    }

    function advance() {
      closeKeyboard();
      clearErr();
      var step = steps[idx];
      if (step.querySelector('[data-skip]') && step.querySelector('[data-skip]').checked) {
        /* 상대 생일 모름 체크 시 날짜 검증 생략 */
      } else {
        var bad = validate(step);
        if (bad) { err(bad.msg, bad.el); return; }
      }
      var v = values(form, state());
      var react = '';
      if (opt.say) {
        try { react = opt.say(idx, v) || ''; } catch (e) { react = ''; }
      }
      var next = idx + 1;
      while (next < total && skipped(steps[next])) next += 1;
      if (next >= total) {
        clearErr();
        if (opt.onStep) opt.onStep(idx, v);
        form.requestSubmit();
        return;
      }
      /* 반응을 다음 컷 말풍선 위에 남기고 넘어간다 */
      show(next, react);
      if (opt.scroll !== false && root.scrollIntoView) {
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    if (btnNext) btnNext.addEventListener('click', advance);
    if (btnBack) btnBack.addEventListener('click', function () {
      closeKeyboard();
      clearErr();
      show(idx - 1, '');
    });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT' && !e.target.closest('button')) {
        e.preventDefault();
        advance();
      }
    });
    $$('.wchip', form).forEach(function (c) {
      c.addEventListener('click', function () {
        closeKeyboard();
        var group = c.getAttribute('data-group') || '';
        $$('.wchip', form).forEach(function (x) {
          if ((x.getAttribute('data-group') || '') === group) x.classList.toggle('is-on', x === c);
        });
        clearErr();
      });
    });

    $$('.seg__btn', form).forEach(function (b) {
      b.addEventListener('click', closeKeyboard);
    });

    show(0, '');
    API.active = { show: show, advance: advance, values: function () { return values(form, state()); }, total: total };
    return API.active;
  }

  /* 버튼·링크를 누를 때 입력칸에 남은 포커스를 풀어 모바일 키보드를 닫는다 (모든 페이지 공통) */
  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document.body) {
      if (t.tagName === 'BUTTON' || t.tagName === 'A') { closeKeyboard(); return; }
      t = t.parentNode;
    }
  }, true);

  global.Funnel = { init: init, values: values, get active() { return API.active; } };
})(window);
