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
