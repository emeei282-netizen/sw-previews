/* 백운당 내 보관함 — 이 기기에 남은 기록 목록 */
(function (global) {
  'use strict';

  var MAP = {
    sinnyeon: { href: 'sinnyeon.html', img: 'img/card-master.webp', kick: '신년' },
    reunion: { href: 'reunion.html', img: 'img/reunion/grandmother.webp', kick: '재회' },
    compat: { href: 'compat.html', img: 'img/characters/cheongram.webp', kick: '궁합' },
    wealth: { href: 'wealth.html', img: 'img/characters/hyeonmuk.webp', kick: '재물' },
    love: { href: 'love.html', img: 'img/characters/seorin.webp', kick: '연애' },
    lifetime: { href: 'lifetime.html', img: 'img/card-scene.webp', kick: '평생' },
    daily: { href: 'daily.html', img: 'img/story-face.webp', kick: '무료' }
  };

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function personLine(p) {
    if (!p) return '';
    var ds = (p.y && p.m && p.d) ? p.y + '.' + ('0' + p.m).slice(-2) + '.' + ('0' + p.d).slice(-2) : '생일 미상';
    return (p.name ? esc(p.name) : '이름 없음') + ' · ' + ds;
  }

  function render() {
    var list = global.BKStore ? global.BKStore.list() : [];
    var box = $('#libList');
    var empty = $('#libEmpty');
    var foot = $('#libFoot');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '';
      if (empty) empty.hidden = false;
      if (foot) foot.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    if (foot) foot.hidden = false;
    box.innerHTML = list.map(function (r) {
      var m = MAP[r.product] || { href: 'index.html', img: 'img/market-hero.webp', kick: '풀이' };
      var who = (r.people || []).map(personLine).join(' · ');
      var href = m.href + '?r=' + encodeURIComponent(r.id);
      return '<article class="lib-item" data-id="' + esc(r.id) + '">' +
        '<span class="lib-item__img"><img src="' + m.img + '" alt="" loading="lazy"></span>' +
        '<div class="lib-item__body">' +
        '<p class="lib-item__k">' + esc(m.kick) + ' · ' + (r.stamp || '') + '</p>' +
        '<p class="lib-item__t">' + esc(r.title || '') + '</p>' +
        '<p class="lib-item__m">' + who + '</p>' +
        '</div>' +
        '<div class="lib-item__side">' +
        '<span class="' + (r.unlocked ? 'lib-item__on' : 'lib-item__off') + '">' + (r.unlocked ? '열어 봄' : '미해제') + '</span>' +
        '<a class="lib-item__go" href="' + href + '">이어 보기 ›</a>' +
        '<button class="lib-item__del" type="button" data-del="' + esc(r.id) + '">지우기</button>' +
        '</div>' +
        '</article>';
    }).join('');

    Array.prototype.slice.call(box.querySelectorAll('[data-del]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-del');
        global.BKStore.remove(id);
        render();
        toast('기록을 지웠습니다');
      });
    });
  }

  /* ── 내 저장 사주 카드 ─────────────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }

  function hourOptions(sel) {
    var P = global.BKProfile;
    var out = '<option value=""' + (sel === null ? ' selected' : '') + '>시간 모름</option>';
    for (var i = 0; i < 12; i++) {
      var h = (i * 2) % 24;
      out += '<option value="' + h + '"' + (sel === h ? ' selected' : '') + '>' + P.hourKo(h) + '</option>';
    }
    return out;
  }

  function bindActs(box) {
    var edit = box.querySelector('[data-pf-edit]');
    if (edit) edit.addEventListener('click', function () { openEdit(global.BKProfile.get()); });
    var del = box.querySelector('[data-pf-del]');
    if (del) del.addEventListener('click', function () {
      if (!confirm('저장한 내 사주를 지울까요? 이 기기에서만 지워집니다.')) return;
      global.BKProfile.clear();
      renderProfile();
      toast('저장한 내 사주를 지웠습니다');
    });
  }

  function renderProfile() {
    var box = $('#pfCard');
    if (!box || !global.BKProfile) return;
    var p = global.BKProfile.get();
    if (!p) {
      box.innerHTML =
        '<p class="pf-card__k">내 저장 사주</p>' +
        '<p class="pf-card__empty">첫 운세를 보면 내 정보가 저장돼, 다음부터 이름과 생일을 다시 넣지 않아도 됩니다.</p>' +
        '<div class="pf-card__acts"><a href="daily.html">오늘의 운세로 저장하기</a></div>';
      return;
    }
    box.innerHTML =
      '<p class="pf-card__k">내 저장 사주</p>' +
      '<p class="pf-card__name">' + esc(p.name) + '</p>' +
      '<p class="pf-card__meta">' + esc(global.BKProfile.summary(p)) + '</p>' +
      '<div class="pf-card__acts">' +
        '<button type="button" data-pf-edit>수정</button>' +
        '<button type="button" data-pf-del>삭제</button>' +
      '</div>';
    bindActs(box);
  }

  function openEdit(p) {
    var box = $('#pfCard');
    if (!box || !p) return;
    var seg = function (attr, list, on) {
      return '<div class="pf-edit__seg" data-seg="' + attr + '">' + list.map(function (v) {
        return '<button type="button" data-v="' + v + '"' + (v === on ? ' class="is-on"' : '') + '>' + v + '</button>';
      }).join('') + '</div>';
    };
    box.innerHTML =
      '<p class="pf-card__k">내 저장 사주 · 수정</p>' +
      '<div class="pf-edit">' +
        '<input id="pfName" type="text" maxlength="12" placeholder="이름" autocomplete="off" value="' + esc(p.name) + '">' +
        seg('gender', ['남', '여'], p.gender) +
        '<div class="pf-edit__row">' +
          '<input class="date-in" id="pfY" type="text" inputmode="numeric" maxlength="4" placeholder="YYYY" aria-label="태어난 해" value="' + p.y + '">' +
          '<input class="date-in" id="pfM" type="text" inputmode="numeric" maxlength="2" placeholder="MM" aria-label="태어난 달" value="' + pad(p.m) + '">' +
          '<input class="date-in" id="pfD" type="text" inputmode="numeric" maxlength="2" placeholder="DD" aria-label="태어난 날" value="' + pad(p.d) + '">' +
        '</div>' +
        seg('cal', ['양력', '음력'], p.cal === 'lunar' ? '음력' : '양력') +
        '<select id="pfHour" aria-label="태어난 시간">' + hourOptions(p.hour) + '</select>' +
        '<p class="pf-edit__err" id="pfErr"></p>' +
        '<div class="pf-card__acts">' +
          '<button type="button" data-pf-save>저장</button>' +
          '<button type="button" data-pf-cancel>취소</button>' +
        '</div>' +
      '</div>';

    box.querySelectorAll('[data-seg]').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || !g.contains(b)) return;
        g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      });
    });
    ['pfY', 'pfM', 'pfD'].forEach(function (id, i) {
      var el = $('#' + id);
      if (!el) return;
      el.addEventListener('input', function () {
        var v = digits(el.value).slice(0, i === 0 ? 4 : 2);
        if (el.value !== v) el.value = v;
      });
    });

    var save = box.querySelector('[data-pf-save]');
    if (save) save.addEventListener('click', function () {
      var err = $('#pfErr');
      var name = ($('#pfName').value || '').trim();
      var y = digits($('#pfY').value), m = digits($('#pfM').value), d = digits($('#pfD').value);
      var g = box.querySelector('[data-seg="gender"] .is-on');
      var c = box.querySelector('[data-seg="cal"] .is-on');
      var hourEl = $('#pfHour');
      var msg = '';
      if (!name) msg = '이름을 넣어 주세요.';
      else if (!y || !m || !d) msg = '생년월일을 연·월·일 모두 넣어 주세요.';
      else if (+y < 1900 || +y > 2030) msg = '태어난 해는 1900년부터 2030년까지 넣을 수 있습니다.';
      else if (+m < 1 || +m > 12) msg = '달은 1월부터 12월까지입니다.';
      else if (+d < 1 || +d > 31) msg = '날은 1일부터 31일까지입니다.';
      if (msg) { if (err) err.textContent = msg; return; }
      var ok = global.BKProfile.set({
        name: name,
        gender: g ? g.getAttribute('data-v') : p.gender,
        cal: (c && c.getAttribute('data-v') === '음력') ? 'lunar' : 'solar',
        leap: false,
        y: +y, m: +m, d: +d,
        hour: hourEl.value === '' ? null : +hourEl.value
      });
      if (!ok) { if (err) err.textContent = '저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.'; return; }
      renderProfile();
      toast('내 사주를 저장했습니다');
    });

    var cancel = box.querySelector('[data-pf-cancel]');
    if (cancel) cancel.addEventListener('click', renderProfile);
  }

  var t;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(t);
    t = setTimeout(function () { el.hidden = true; }, 2000);
  }

  function init() {
    renderProfile();
    render();
    var clear = $('#clearAll');
    if (clear) clear.addEventListener('click', function () {
      if (!global.BKStore || !global.BKStore.count()) return;
      if (!confirm('보관함의 기록을 모두 지울까요? 이 기기에서만 지워집니다.')) return;
      global.BKStore.clear();
      render();
      toast('보관함을 비웠습니다');
    });
    if (global.BKStore && !global.BKStore.alive()) {
      var w = $('#libWarn');
      if (w) w.hidden = false;
    }
    var n = $('#libCount');
    if (n) n.textContent = global.BKStore ? global.BKStore.count() : 0;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
