/* ============================================================================
   결 GYEOL 스킨 스크립트
   · 방(공간) 전환 + 오브제 핫스팟 → 오브제 카드
   · 공간 제안 섹션 스크롤 연동
   · 모바일 메뉴 · 검색 · 토스트
   · 상품 상세(썸네일·옵션·수량·아코디언) · 장바구니 · 공방 FAQ
   · ?edit=1 미리보기 인라인 편집
   카페24 스마트디자인은 스크립트를 head 에서 부르므로 DOM 준비 후 실행합니다.
   ============================================================================ */
(function () {
  'use strict';

  var PREVIEW = !!window.GYEOL_PREVIEW;

  function boot() {
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var won = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };
    var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); };
    var mq = function (q) { return window.matchMedia(q).matches; };

    /* ── 토스트 ──────────────────────────────────────────────────────────── */
    var toastEl = $('#toast'), toastT;
    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
    }

    /* ── 헤더 : 스크롤 시 배경 / 현재 메뉴 표시 ─────────────────────────── */
    (function () {
      var hdr = $('#hdr');
      if (!hdr) return;
      var mark = function () {
        if (window.scrollY > 8) hdr.classList.add('solid'); else hdr.classList.remove('solid');
      };
      mark();
      window.addEventListener('scroll', mark, { passive: true });

      var path = location.pathname;
      var key = /company\.html/.test(path) ? 'brand'
        : /(list|detail|basket|search)\.html/.test(path) ? 'shop'
        : 'home';
      $$('.hdr__nav a').forEach(function (a) {
        if (a.getAttribute('data-nav') === key) a.classList.add('on');
      });
    })();

    /* ── 레이어 (모바일 메뉴 · 검색) ────────────────────────────────────── */
    function openLayer(id) {
      var el = $('#layer-' + id);
      if (!el) return;
      el.classList.add('is-open');
      el.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      var input = $('input', el);
      if (input) setTimeout(function () { input.focus(); }, 320);
    }
    function closeLayers() {
      $$('.layer').forEach(function (l) {
        l.classList.remove('is-open');
        l.setAttribute('aria-hidden', 'true');
      });
      document.body.style.overflow = '';
    }
    $$('[data-open]').forEach(function (b) {
      on(b, 'click', function () {
        openLayer(b.getAttribute('data-open'));
        b.setAttribute('aria-expanded', 'true');
      });
    });
    $$('[data-close]').forEach(function (b) { on(b, 'click', closeLayers); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLayers(); });

    /* ── 스크롤 등장 ────────────────────────────────────────────────────── */
    (function () {
      var els = $$('[data-rv]');
      if (!els.length || !('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (r) {
          if (r.isIntersecting) { r.target.classList.add('rv-in'); io.unobserve(r.target); }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });
      els.forEach(function (el) { io.observe(el); });
    })();

    /* ══════════════════════════════════════════════════════════════════════
       01. 공간(방) 히어로
       ══════════════════════════════════════════════════════════════════════ */
    var hero = $('#hero');
    if (hero) {
      var media = $('#heroMedia');
      var card = $('#objcard');
      var dim = $('#heroDim');
      var rooms = $$('.room', media);
      var groups = $$('.spots', media);
      var tabs = $$('.roomtab');
      var cur = 'living';
      var map = null;

      var ocCat = $('#ocCat'), ocName = $('#ocName'), ocEn = $('#ocEn'), ocPrice = $('#ocPrice'),
        ocDesc = $('#ocDesc'), ocSpec = $('#ocSpec'), ocLink = $('#ocLink'), ocPno = $('#ocPno'),
        ocForm = $('#ocForm');

      function curRoom() {
        for (var i = 0; i < rooms.length; i++) if (rooms[i].classList.contains('on')) return rooms[i];
        return null;
      }
      function curGroup() {
        for (var i = 0; i < groups.length; i++) if (!groups[i].hidden) return groups[i];
        return null;
      }

      /* 사진이 잘려 보여도(.object-fit:cover) 오브제 위치가 정확히 맞도록
         사진의 실제 표시 영역을 계산해 % 로 다시 배치합니다. */
      function layoutSpots() {
        var room = curRoom(), g = curGroup();
        if (!room || !g || !media) return;
        var img = $('img', room);
        var cw = media.clientWidth, ch = media.clientHeight;
        if (!cw || !ch) return;
        var iw = img.naturalWidth || 1500, ih = img.naturalHeight || 844;
        var s = Math.max(cw / iw, ch / ih);
        var dw = iw * s, dh = ih * s;
        var ox = (cw - dw) / 2, oy = (ch - dh) / 2;
        map = { cw: cw, ch: ch, dw: dw, dh: dh, ox: ox, oy: oy };
        $$('.spot', g).forEach(function (b) {
          var x = parseFloat(b.getAttribute('data-x')) / 100;
          var y = parseFloat(b.getAttribute('data-y')) / 100;
          b.style.left = ((ox + dw * x) / cw * 100).toFixed(3) + '%';
          b.style.top = ((oy + dh * y) / ch * 100).toFixed(3) + '%';
        });
      }

      function setRoom(name, keepCard) {
        cur = name;
        rooms.forEach(function (r) { r.classList.toggle('on', r.getAttribute('data-room') === name); });
        groups.forEach(function (g) { g.hidden = g.getAttribute('data-room') !== name; });
        tabs.forEach(function (t) {
          var isOn = t.getAttribute('data-goto') === name;
          t.classList.toggle('on', isOn);
          t.setAttribute('aria-selected', isOn ? 'true' : 'false');
        });
        var room = curRoom();
        if (room) {
          $('#roomNo').textContent = room.getAttribute('data-no');
          $('#roomName').textContent = room.getAttribute('data-name');
          $('#roomEn').textContent = room.getAttribute('data-en');
        }
        if (!keepCard) closeCard();
        layoutSpots();
      }

      function openCard(btn) {
        var d = btn.dataset;
        var px = parseFloat(btn.style.left);
        var py = parseFloat(btn.style.top);
        hero.style.setProperty('--fx', px + '%');
        hero.style.setProperty('--fy', py + '%');
        hero.classList.add('is-focus');
        $$('.spot', curGroup()).forEach(function (b) { b.classList.toggle('is-on', b === btn); });

        ocCat.textContent = d.cat || '';
        ocName.textContent = d.name || '';
        ocPrice.textContent = won(d.price);
        ocEn.textContent = d.en || '';
        ocDesc.textContent = d.desc || '';
        ocSpec.innerHTML = (d.spec || '').split(',').filter(Boolean)
          .map(function (s) { return '<span>' + s.trim() + '</span>'; }).join('');

        var link = PREVIEW ? ('detail.html?product_no=' + (d.pno || ''))
          : (d.link || ('/product/detail.html?product_no=' + (d.pno || '')));
        ocLink.setAttribute('href', link);
        if (ocPno) ocPno.value = d.pno || '';
        if (card) {
          /* 오브제가 왼쪽에 있으면 카드는 오른쪽으로 (사진을 가리지 않게) */
          var right = px < 45;
          card.classList.toggle('side-r', right);
          card.classList.add('on');
          card.setAttribute('aria-hidden', 'false');
        }
        /* 모바일 : 사진이 보이도록 위로 살짝 올립니다 */
        if (mq('(max-width:720px)')) {
          var top = media.getBoundingClientRect().top + window.scrollY;
          var hdrH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 56;
          window.scrollTo({ top: Math.max(0, top - hdrH - 8), behavior: 'smooth' });
        }
      }

      function closeCard() {
        if (card) { card.classList.remove('on'); card.setAttribute('aria-hidden', 'true'); }
        hero.classList.remove('is-focus');
        var g = curGroup();
        if (g) $$('.spot', g).forEach(function (b) { b.classList.remove('is-on'); });
      }

      tabs.forEach(function (t) {
        on(t, 'click', function () { setRoom(t.getAttribute('data-goto')); });
      });

      /* 핫스팟은 매번 새로 그려지므로 위임으로 처리 */
      media.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.spot') : null;
        if (btn) { e.preventDefault(); openCard(btn); }
      });
      on($('#ocClose'), 'click', closeCard);
      on(dim, 'click', closeCard);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && hero.classList.contains('is-focus')) closeCard();
      });

      /* 카페24 실제 몰에서는 그대로 전송, 미리보기에서는 안내만 */
      if (PREVIEW && ocForm) {
        ocForm.addEventListener('submit', function (e) { e.preventDefault(); toast('장바구니에 담았습니다 (미리보기)'); });
      }

      /* 좌우 스와이프로 방 이동 (모바일) */
      (function () {
        var x0 = null, y0 = null;
        media.addEventListener('touchstart', function (e) {
          if (e.touches.length !== 1 || hero.classList.contains('is-focus')) return;
          x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
        }, { passive: true });
        media.addEventListener('touchend', function (e) {
          if (x0 === null) return;
          var dx = e.changedTouches[0].clientX - x0;
          var dy = e.changedTouches[0].clientY - y0;
          x0 = null;
          if (Math.abs(dx) < 46 || Math.abs(dy) > 40) return;
          var order = tabs.map(function (t) { return t.getAttribute('data-goto'); });
          var i = order.indexOf(cur);
          var n = dx < 0 ? (i + 1) % order.length : (i - 1 + order.length) % order.length;
          setRoom(order[n]);
        }, { passive: true });
      })();

      var rt;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { layoutSpots(); }, 120);
      });
      window.addEventListener('load', layoutSpots);
      setRoom('living', true);
    }

    /* ══════════════════════════════════════════════════════════════════════
       02. 공간 제안 (스크롤 연동)
       ══════════════════════════════════════════════════════════════════════ */
    (function () {
      var figs = $$('#seqFigs figure');
      var chapters = $$('#seqChapters .chapter');
      if (!figs.length || !chapters.length) return;
      if (!('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (r) {
          if (!r.isIntersecting) return;
          var i = parseInt(r.target.getAttribute('data-i'), 10);
          figs.forEach(function (f, k) { f.classList.toggle('on', k === i); });
          chapters.forEach(function (c, k) { c.classList.toggle('on', k === i); });
        });
      }, { rootMargin: '0px 0px -68% 0px', threshold: 0 });
      chapters.forEach(function (c) { io.observe(c); });
    })();

    /* ══════════════════════════════════════════════════════════════════════
       03. 상품 상세
       ══════════════════════════════════════════════════════════════════════ */
    (function () {
      var main = $('#pdpImg');
      if (!main) return;

      /* 썸네일 */
      var thumbs = $$('.pdp__thumbs button');
      thumbs.forEach(function (b) {
        on(b, 'click', function () {
          thumbs.forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          main.style.opacity = '0';
          setTimeout(function () {
            main.src = b.getAttribute('data-src');
            main.alt = b.getAttribute('data-alt') || main.alt;
            main.style.opacity = '1';
          }, 160);
        });
      });

      /* 옵션 : 카페24가 넣어 준 select 값을 읽어 알약 버튼으로 바꿉니다 */
      var sel = $('#pdpOpt');
      var chips = $('#pdpChips');
      var optVal = '';
      if (sel && chips) {
        var opts = Array.prototype.slice.call(sel.options).filter(function (o) { return o.value; });
        chips.innerHTML = opts.map(function (o) {
          var out = /품절|soldout/i.test(o.text);
          var label = o.text.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
          return '<button type="button" data-v="' + o.value + '"' + (out ? ' class="out" aria-disabled="true"' : '') + '>' + label + '</button>';
        }).join('');
        sel.classList.add('opt__select--hide');
        $$('button', chips).forEach(function (b) {
          on(b, 'click', function () {
            if (b.classList.contains('out')) { toast('품절된 옵션입니다'); return; }
            $$('button', chips).forEach(function (x) { x.classList.remove('on'); });
            b.classList.add('on');
            sel.value = b.getAttribute('data-v');
            optVal = b.textContent.trim();
            recalc();
          });
        });
        on(sel, 'change', function () {
          optVal = sel.value;
          $$('button', chips).forEach(function (x) {
            x.classList.toggle('on', x.getAttribute('data-v') === sel.value);
          });
          recalc();
        });
      }

      /* 수량 · 합계 */
      var price = parseInt(($('#pdpPrice') || {}).getAttribute ? $('#pdpPrice').getAttribute('data-price') : 0, 10) || 0;
      var qtyInput = $('#pdpQty');
      var totalEl = $('#pdpTotal');
      function qty() { return Math.max(1, parseInt(qtyInput && qtyInput.value, 10) || 1); }
      function recalc() {
        if (totalEl) totalEl.textContent = won(price * qty());
        var optLine = $('#pdpSelected');
        if (optLine) {
          optLine.textContent = optVal ? optVal + ' / ' + qty() + '개' : '옵션을 선택해 주세요';
          optLine.classList.toggle('on', !!optVal);
        }
      }
      $$('.stepper [data-step]').forEach(function (b) {
        on(b, 'click', function () {
          var v = qty() + parseInt(b.getAttribute('data-step'), 10);
          if (qtyInput) qtyInput.value = Math.max(1, Math.min(99, v));
          recalc();
        });
      });
      on(qtyInput, 'change', recalc);
      recalc();

      /* 장바구니 · 바로구매 */
      $$('[data-cart]').forEach(function (b) {
        on(b, 'click', function (e) {
          if (sel && sel.options.length > 1 && !sel.value) { e.preventDefault(); toast('옵션을 먼저 선택해 주세요'); return; }
          if (PREVIEW) { e.preventDefault(); toast(b.textContent.trim() + ' — 미리보기에서는 주문되지 않습니다'); }
        });
      });

      /* 아코디언 */
      $$('.acc__item').forEach(function (item) {
        var btn = $('.acc__btn', item), panel = $('.acc__panel', item);
        on(btn, 'click', function () {
          var open = item.classList.contains('on');
          $$('.acc__item').forEach(function (x) {
            x.classList.remove('on');
            var p = $('.acc__panel', x);
            if (p) p.style.height = '0px';
          });
          if (!open) {
            item.classList.add('on');
            panel.style.height = panel.scrollHeight + 'px';
          }
        });
      });
    })();

    /* ══════════════════════════════════════════════════════════════════════
       04. 장바구니
       ══════════════════════════════════════════════════════════════════════ */
    (function () {
      var list = $('#bagList');
      if (!list) return;
      function rowSum(row) {
        var p = parseInt(row.getAttribute('data-price'), 10) || 0;
        var q = parseInt(($('input', row) || {}).value, 10) || 1;
        var cell = $('.bag__price b', row);
        if (cell) cell.textContent = won(p * q) + '원';
        return p * q;
      }
      function total() {
        var sum = 0;
        $$('.bag__item', list).forEach(function (row) { sum += rowSum(row); });
        var ship = sum >= 50000 || sum === 0 ? 0 : 3500;
        var t = $('#sumGoods'), s = $('#sumShip'), g = $('#sumTotal');
        if (t) t.textContent = won(sum) + '원';
        if (s) s.textContent = ship ? won(ship) + '원' : '무료';
        if (g) g.textContent = won(sum + ship) + '원';
      }
      $$('.bag__item .stepper [data-step]').forEach(function (b) {
        on(b, 'click', function () {
          var row = b.closest('.bag__item');
          var input = $('input', row);
          var v = (parseInt(input.value, 10) || 1) + parseInt(b.getAttribute('data-step'), 10);
          input.value = Math.max(1, Math.min(99, v));
          total();
        });
      });
      $$('.bag__item .remove').forEach(function (b) {
        on(b, 'click', function () {
          var row = b.closest('.bag__item');
          row.style.transition = 'opacity .3s';
          row.style.opacity = '0';
          setTimeout(function () { row.remove(); total(); }, 300);
        });
      });
      total();
    })();

    /* ══════════════════════════════════════════════════════════════════════
       05. 공방 FAQ
       ══════════════════════════════════════════════════════════════════════ */
    (function () {
      $$('.faq__item').forEach(function (item) {
        var q = $('.faq__q', item), a = $('.faq__a', item);
        if (!q || !a) return;
        on(q, 'click', function () {
          var open = item.classList.contains('on');
          item.classList.toggle('on', !open);
          a.style.height = open ? '0px' : a.scrollHeight + 'px';
        });
      });
    })();

    /* ══════════════════════════════════════════════════════════════════════
       06. ?edit=1 미리보기 인라인 편집
          — 미리보기에서 글자를 직접 고쳐 보는 용도입니다.
            실제 쇼핑몰 문구는 카페24 관리자 > 디자인 편집에서 고칩니다.
       ══════════════════════════════════════════════════════════════════════ */
    (function () {
      var isEdit = /[?&]edit=1/.test(location.search);
      if (!isEdit) return;
      var KEY = 'gyeol-edit:' + location.pathname;
      var store = {};
      try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { store = {}; }

      function apply() {
        $$('[data-edit]').forEach(function (el) {
          var k = el.getAttribute('data-edit');
          if (store[k] != null) {
            if (el.innerHTML.indexOf('<br') >= 0) el.innerHTML = store[k];
            else el.textContent = store[k];
          }
        });
      }
      function enable() {
        document.documentElement.classList.add('is-edit');
        $$('[data-edit]').forEach(function (el) {
          el.setAttribute('contenteditable', 'true');
          el.setAttribute('spellcheck', 'false');
          on(el, 'blur', function () {
            var k = el.getAttribute('data-edit');
            store[k] = el.innerHTML.indexOf('<br') >= 0 ? el.innerHTML : el.textContent;
            try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (err) {}
          });
        });
      }

      var note = $('#editnote');
      if (note) {
        note.classList.add('on');
        on($('[data-edit-start]', note), 'click', function () {
          note.classList.remove('on');
          enable();
        });
      } else {
        enable();
      }
      apply();

      on($('[data-edit-reset]'), 'click', function () {
        try { localStorage.removeItem(KEY); } catch (err) {}
        location.reload();
      });
      on($('[data-edit-close]'), 'click', function () {
        document.documentElement.classList.remove('is-edit');
        var url = location.pathname;
        location.href = url;
      });
    })();

    /* 미리보기 : 카페24로 넘어가는 링크는 안내만 (404 방지) */
    if (PREVIEW) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (/^\/(product|order|member|myshop|board|shopinfo)\//.test(href) && !/detail\.html/.test(href)) {
          e.preventDefault();
          toast('미리보기에서는 카페24 안쪽 페이지로 이동하지 않습니다');
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
