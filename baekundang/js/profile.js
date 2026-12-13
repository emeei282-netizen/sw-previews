/* 백운당 · 내 사주 프로필 — 이 기기에만 남는 최근 사주 (localStorage)
   이름·성별·달력·생년월일·시진만 담는다. 서버로 보내지 않는다.
   · 한 번 넣으면 오늘의 운세는 다음부터 바로 결과로 열린다.
   · 다른 상품은 1문 1답 1단계에서 ‘저장된 내 정보 불러오기’ 한 번으로 채운다.
   · 보관함에서 확인·수정·삭제한다. */
(function (global) {
  'use strict';

  var KEY = 'baekundang_my_profile';
  var JISI = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  function num(v) { var n = parseInt(digits(v), 10); return isNaN(n) ? null : n; }

  function alive() {
    try {
      var k = KEY + '.probe';
      global.localStorage.setItem(k, '1');
      global.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  }

  /* ── 읽기 / 쓰기 ─────────────────────────── */
  function sane(p) {
    if (!p || typeof p !== 'object') return null;
    var name = String(p.name == null ? '' : p.name).trim().slice(0, 12);
    var y = num(p.y), m = num(p.m), d = num(p.d);
    if (!name || !y || !m || !d) return null;
    if (y < 1900 || y > 2030 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    var hour = (p.hour === null || p.hour === undefined || p.hour === '') ? null : num(p.hour);
    if (hour !== null && (hour < 0 || hour > 22)) hour = null;
    return {
      name: name,
      gender: p.gender === '여' ? '여' : '남',
      cal: p.cal === 'lunar' ? 'lunar' : 'solar',
      leap: !!p.leap,
      y: y, m: m, d: d, hour: hour,
      at: p.at || ''
    };
  }

  function get() {
    if (!alive()) return null;
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return null;
      return sane(JSON.parse(raw));
    } catch (e) { return null; }
  }

  function set(p) {
    var v = sane(p);
    if (!v || !alive()) return false;
    v.at = new Date().toISOString();
    try { global.localStorage.setItem(KEY, JSON.stringify(v)); return true; }
    catch (e) { return false; }
  }

  function clear() {
    try { global.localStorage.removeItem(KEY); } catch (e) { }
  }

  /* ── 표기 ───────────────────────────────── */
  function birth(p) {
    p = p || get();
    if (!p) return '';
    return p.y + '.' + pad(p.m) + '.' + pad(p.d);
  }
  function hourKo(h) {
    if (h === null || h === undefined || h === '') return '시간 모름';
    var n = num(h);
    if (n === null) return '시간 모름';
    var i = Math.floor(((n + 1) % 24) / 2);
    return JISI[i] + ' (' + pad((n + 23) % 24) + ':00–' + pad((n + 1) % 24) + ':00)';
  }
  function calKo(p) {
    p = p || get();
    if (!p) return '';
    if (p.cal !== 'lunar') return '양력';
    return p.leap ? '음력 윤달' : '음력';
  }
  function label(p) {
    p = p || get();
    if (!p) return '';
    return p.name + ' · ' + birth(p) + ' · ' + hourKo(p.hour);
  }
  function summary(p) {
    p = p || get();
    if (!p) return '';
    return birth(p) + ' · ' + calKo(p) + ' · ' + hourKo(p.hour) + ' · ' + p.gender;
  }

  /* ── 폼 채우기 (상품 페이지 두 엔진 공용) ── */
  function firstOf(ids) {
    for (var i = 0; i < ids.length; i++) {
      var el = global.document.getElementById(ids[i]);
      if (el) return el;
    }
    return null;
  }
  function put(el, v) {
    if (!el) return false;
    el.value = (v === null || v === undefined) ? '' : String(v);
    try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { }
    return true;
  }
  function pick(selectors, attr, val) {
    for (var i = 0; i < selectors.length; i++) {
      var list = global.document.querySelectorAll(selectors[i]);
      for (var k = 0; k < list.length; k++) {
        if (list[k].getAttribute(attr) === val) {
          if (!list[k].classList.contains('is-on')) list[k].click();
          return true;
        }
      }
    }
    return false;
  }

  function fillForm(p) {
    p = p || get();
    if (!p) return false;
    var nameEl = firstOf(['name', 'myName']);
    if (!nameEl) return false;
    put(nameEl, p.name);
    put(firstOf(['birthY', 'myY']), p.y);
    put(firstOf(['birthM', 'myM']), pad(p.m));
    put(firstOf(['birthD', 'myD']), pad(p.d));
    var t = firstOf(['birthT', 'myT']);
    if (t) put(t, p.hour === null ? '' : p.hour);
    if (!pick(['[data-gender]'], 'data-gender', p.gender)) {
      pick(['[data-my-gender]'], 'data-my-gender', p.gender);
    }
    if (p.cal === 'lunar') {
      if (!pick(['[data-my-cal]'], 'data-my-cal', 'lunar')) pick(['[data-cal]'], 'data-cal', 'lunar');
      if (p.leap) {
        var leap = firstOf(['myLeapBtn', 'leapBtn']);
        if (leap && !leap.disabled && !leap.classList.contains('is-on')) leap.click();
      }
    } else {
      if (!pick(['[data-my-cal]'], 'data-my-cal', 'solar')) pick(['[data-cal]'], 'data-cal', 'solar');
    }
    return true;
  }

  /* ── 1단계 위에 ‘저장된 내 정보 불러오기’ ── */
  function mountLoader() {
    var p = get();
    if (!p) return false;
    var doc = global.document;
    var host = doc.querySelector('[data-step="1"]') || doc.querySelector('#formSec .funnel__panel') || doc.querySelector('#formSec');
    if (!host || host.querySelector('.pf-load')) return false;
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'pf-load';
    b.innerHTML = '<span class="pf-load__k">저장된 내 정보 불러오기</span>' +
      '<span class="pf-load__m"><b>' + esc(p.name) + '</b> · ' + esc(birth(p)) + '</span>';
    b.addEventListener('click', function () {
      if (!fillForm()) return;
      b.classList.add('is-done');
      b.innerHTML = '<span class="pf-load__k">저장된 내 정보를 채웠습니다</span>' +
        '<span class="pf-load__m"><b>' + esc(p.name) + '</b> · ' + esc(birth(p)) + '</span>';
      var t = global.BKRead && global.BKRead.toast;
      if (t) t('저장된 사주로 채웠습니다. 다음을 눌러 주세요.');
      var dateEl = firstOf(['birthY', 'myY']);
      if (dateEl) dateEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    host.insertBefore(b, host.firstChild);
    return true;
  }

  global.BKProfile = {
    KEY: KEY,
    alive: alive,
    get: get,
    set: set,
    clear: clear,
    sane: sane,
    birth: birth,
    hourKo: hourKo,
    calKo: calKo,
    label: label,
    summary: summary,
    pad: pad,
    jisi: JISI,
    fillForm: fillForm,
    mountLoader: mountLoader
  };
})(window);
