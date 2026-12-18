/* ============================================================================
   FLOW (플로우) 스킨 스크립트
   · 헤더 · 메뉴/검색 레이어 · 장바구니 드로어(localStorage) · 토스트
   · 상품 카드 컬러 스와치 전환 · 빠른 담기 · 찜
   · 메인/목록 카테고리 탭 · 서포트 필터 · 정렬 · 검색어
   · 상품 상세(갤러리·컬러·사이즈·수량·아코디언·사이즈 가이드 모달)
   · 장바구니 페이지 · ?edit=1 미리보기 인라인 편집
   카페24 스마트디자인은 스크립트를 head 에서 부르므로 DOM 준비 후 실행합니다.
   ============================================================================ */
(function () {
  'use strict';

  var PREVIEW = !!window.FLOW_PREVIEW;
  var IMG_BASE = window.FLOW_IMG_BASE || '/SkinImg/';
  var DATA = window.FLOW_DATA || { products: [], cats: [], support: {}, sizeTables: {}, sizeNote: '', ship: { free: 50000, fee: 3000 } };
  var P = DATA.products || [];
  var SHIP_FREE = (DATA.ship && DATA.ship.free) || 50000;
  var SHIP_FEE = (DATA.ship && DATA.ship.fee) || 3000;

  function boot() {
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); };
    var won = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
    var byNo = function (no) { no = Number(no); for (var i = 0; i < P.length; i++) if (P[i].no === no) return P[i]; return null; };
    var imgSrc = function (name) { return IMG_BASE + name + '.webp'; };
    var isTouchList = function () { return window.matchMedia('(max-width:960px)').matches; };

    function badgeHTML(p, only) {
      return (p.badges || []).filter(function (b) { return !only || only.indexOf(b) >= 0; }).map(function (b) {
        var k = b === '1+1' ? 'oneplus' : b.toLowerCase();
        return '<span class="bg bg--' + k + '">' + esc(b) + '</span>';
      }).join('');
    }
    function lvHTML(type) {
      var s = DATA.support[type];
      if (!s) return '';
      var bars = '';
      for (var i = 1; i <= 3; i++) bars += '<i class="' + (i <= s.bars ? 'on' : '') + '"></i>';
      return '<span class="lv" aria-label="서포트 레벨 ' + s.name + '">' + bars + '<em>' + s.en + '</em></span>';
    }
    function pct(p) { return p.pct || 0; }

    /* ── 토스트 ──────────────────────────────────────────────────────────── */
    var toastEl = $('#toast'), toastT;
    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
    }

    /* ── 헤더 : 스크롤 시 그림자 · 현재 메뉴 ─────────────────────────────── */
    (function () {
      var hdr = $('#hdr');
      if (hdr) {
        var mark = function () {
          if (window.scrollY > 6) hdr.classList.add('solid'); else hdr.classList.remove('solid');
        };
        mark();
        window.addEventListener('scroll', mark, { passive: true });
      }
      var path = location.pathname;
      var param = new URLSearchParams(location.search);
      var key = '';
      if (/list\.html/.test(path)) {
        var cn = param.get('cate_no');
        var cat = null;
        (DATA.cats || []).forEach(function (c) { if (String(c.cate) === String(cn)) cat = c; });
        if (param.get('filter') === 'new') key = 'new';
        else if (cat && cat.key !== 'all') key = cat.key;
        else if (param.get('sort') === 'best') key = 'best';
        else key = 'shop';
      } else if (/detail\.html/.test(path)) {
        key = '';
      } else if (!/basket\.html/.test(path)) {
        key = '';
      }
      $$('.hdr__nav a').forEach(function (a) {
        var k = a.getAttribute('data-nav');
        if (key && k === key) a.classList.add('on');
        if (!document.querySelector('.hdr__nav a.on') && k === 'home' && !/list|detail|basket/.test(path)) a.classList.add('on');
      });
    })();

    /* ── 레이어 (모바일 메뉴 · 검색) ────────────────────────────────────── */
    function openLayer(id) {
      var el = $('#layer-' + id);
      if (!el) return;
      closeBag();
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

    /* ── 장바구니 (localStorage) ─────────────────────────────────────────── */
    var BAG_KEY = 'flow-bag-v1';
    var bag = null;
    try { bag = JSON.parse(localStorage.getItem(BAG_KEY) || 'null'); } catch (err) { bag = null; }
    if (!Array.isArray(bag)) bag = null;

    function saveBag() { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag || [])); } catch (err) { } }
    function bagList() { return bag || []; }
    function bagCount() { return bagList().reduce(function (s, it) { return s + (it.qty || 0); }, 0); }
    function itemUnit(it) { var p = byNo(it.no); return p ? p.price : 0; }
    function bagSubtotal() { return bagList().reduce(function (s, it) { return s + itemUnit(it) * (it.qty || 0); }, 0); }
    function shipCost(sub) { return sub === 0 || sub >= SHIP_FREE ? 0 : SHIP_FEE; }
    function defaultSize(p) { return p.sizes.indexOf('M') >= 0 ? 'M' : p.sizes[0]; }

    function addToBag(no, opt) {
      opt = opt || {};
      if (bag === null) bag = [];
      var p = byNo(no);
      if (!p) return;
      var ci = opt.ci || 0, size = opt.size || defaultSize(p), qty = opt.qty || 1;
      var found = null;
      bag.forEach(function (it) { if (it.no === p.no && it.ci === ci && it.size === size) found = it; });
      if (found) found.qty = Math.min(99, found.qty + qty);
      else bag.push({ no: p.no, ci: ci, size: size, qty: qty });
      saveBag();
      renderBagUI();
    }
    function bagOptText(it, p) {
      var c = p.colors[it.ci] || p.colors[0];
      return c.name + ' · ' + it.size;
    }

    function drawerItemHTML(it, i) {
      var p = byNo(it.no); if (!p) return '';
      var c = p.colors[it.ci] || p.colors[0];
      return (
        '<li class="bagitem" data-bag-i="' + i + '">' +
        '  <a class="bagitem__fig" href="' + detailHref(p.no) + '"><img src="' + imgSrc(c.img) + '" alt="' + esc(p.name) + '" width="64" height="80" loading="lazy"></a>' +
        '  <div>' +
        '    <a class="bagitem__name" href="' + detailHref(p.no) + '">' + esc(p.name) + '</a>' +
        '    <p class="bagitem__opt">' + esc(bagOptText(it, p)) + '</p>' +
        '    <div class="bagitem__bot">' +
        '      <span class="stepper stepper--sm">' +
        '        <button type="button" data-bag-step="-1" aria-label="수량 줄이기">−</button>' +
        '        <input type="text" value="' + it.qty + '" inputmode="numeric" aria-label="수량" readonly>' +
        '        <button type="button" data-bag-step="1" aria-label="수량 늘리기">+</button>' +
        '      </span>' +
        '      <span class="bagitem__price">' + won(p.price * it.qty) + '원</span>' +
        '    </div>' +
        '  </div>' +
        '  <button type="button" class="bagitem__x" data-bag-remove aria-label="삭제"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>' +
        '</li>'
      );
    }

    function pageItemHTML(it, i) {
      var p = byNo(it.no); if (!p) return '';
      var c = p.colors[it.ci] || p.colors[0];
      return (
        '<li class="bag__item" data-bag-i="' + i + '">' +
        '  <a class="bag__fig" href="' + detailHref(p.no) + '"><img src="' + imgSrc(c.img) + '" alt="' + esc(p.name) + '" width="96" height="120" loading="lazy"></a>' +
        '  <div>' +
        '    <a class="bag__name" href="' + detailHref(p.no) + '">' + esc(p.name) + '</a>' +
        '    <p class="bag__opt">' + esc(bagOptText(it, p)) + '</p>' +
        '    <div class="bag__mid">' +
        '      <span class="stepper stepper--sm">' +
        '        <button type="button" data-bag-step="-1" aria-label="수량 줄이기">−</button>' +
        '        <input type="text" value="' + it.qty + '" inputmode="numeric" aria-label="수량" readonly>' +
        '        <button type="button" data-bag-step="1" aria-label="수량 늘리기">+</button>' +
        '      </span>' +
        '    </div>' +
        '  </div>' +
        '  <div class="bag__price">' +
        '    <b>' + won(p.price * it.qty) + '<small>원</small></b>' +
        '    <em class="remove" data-bag-remove>삭제</em>' +
        '  </div>' +
        '</li>'
      );
    }

    function detailHref(no) { return (PREVIEW ? 'detail.html' : '/product/detail.html') + '?product_no=' + no; }
    function basketHref() { return PREVIEW ? 'basket.html' : '/order/basket.html'; }

    var drawer = $('#drawerBag');
    function renderBagUI() {
      var list = bagList(), n = bagCount(), sub = bagSubtotal(), ship = shipCost(sub);
      $$('[data-count]').forEach(function (el) { el.textContent = n; });
      if (drawer) {
        var ul = $('#bagList', drawer);
        if (ul) ul.innerHTML = list.map(drawerItemHTML).join('');
        drawer.setAttribute('data-empty', list.length ? '0' : '1');
        var cnt = $('#bagCountTxt'); if (cnt) cnt.textContent = n;
        var bs = $('#bagSub'); if (bs) bs.textContent = won(sub) + '원';
        var bc = $('#bagShipCost'); if (bc) bc.textContent = ship ? won(ship) + '원' : '무료';
        var bt = $('#bagTotal'); if (bt) bt.textContent = won(sub + ship) + '원';
        var shipTxt = $('#bagShipTxt'), fill = $('#bagShipFill');
        if (shipTxt) {
          if (sub === 0) shipTxt.innerHTML = SHIP_FREE >= 10000 ? (won(SHIP_FREE / 10000) + '만원 이상 구매 시 <b>배송비 무료</b>') : ('<b>' + won(SHIP_FREE) + '원</b> 이상 구매 시 배송비 무료');
          else if (sub >= SHIP_FREE) shipTxt.innerHTML = '<b>무료배송</b>이 적용됩니다';
          else shipTxt.innerHTML = '무료배송까지 <b>' + won(SHIP_FREE - sub) + '원</b> 남았습니다';
        }
        if (fill) fill.style.width = Math.min(100, Math.round(sub * 100 / SHIP_FREE)) + '%';
      }
      // 장바구니 페이지
      var page = $('#pageBag');
      if (page) {
        var pul = $('#pageBagList', page);
        if (pul) pul.innerHTML = list.map(pageItemHTML).join('');
        var empty = $('#bagEmpty', page);
        if (empty) empty.hidden = list.length > 0;
        var head = $('#bagHeadCount'); if (head) head.textContent = n + '개';
        var pg = $('#bagGoods'); if (pg) pg.textContent = won(sub) + '원';
        var ps = $('#bagShip'); if (ps) ps.textContent = ship ? won(ship) + '원' : '무료';
        var pt = $('#bagTotalPage'); if (pt) pt.textContent = won(sub + ship) + '원';
        var sum = $('#bagSummary'); if (sum) sum.style.display = list.length ? '' : 'none';
        var ship2 = $('#bagShipNote'); if (ship2) ship2.innerHTML = sub >= SHIP_FREE || sub === 0 ? '무료배송 기준(' + won(SHIP_FREE) + '원)을 충족했습니다.' : '무료배송까지 <b>' + won(SHIP_FREE - sub) + '원</b> 남았습니다.';
      }
    }

    function openBag() {
      if (!drawer) return;
      $$('.layer').forEach(function (l) { l.classList.remove('is-open'); l.setAttribute('aria-hidden', 'true'); });
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function closeBag() {
      if (!drawer) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (!$('.layer.is-open')) document.body.style.overflow = '';
    }
    $$('[data-close-bag]').forEach(function (b) { on(b, 'click', closeBag); });
    $$('[data-bag-open]').forEach(function (b) {
      on(b, 'click', function (e) {
        if (!PREVIEW || !drawer) return; // 실제 카페24에서는 /order/basket.html 로 이동
        e.preventDefault();
        openBag();
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLayers(); closeBag();
        $$('.modal.is-open').forEach(function (m) { m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); });
      }
    });

    /* 장바구니 수량·삭제 (드로어 + 장바구니 페이지 공통, 위임) */
    document.addEventListener('click', function (e) {
      var stp = e.target.closest ? e.target.closest('[data-bag-step]') : null;
      var rmv = e.target.closest ? e.target.closest('[data-bag-remove]') : null;
      if (!stp && !rmv) return;
      var row = (stp || rmv).closest('[data-bag-i]');
      if (!row || !bag) return;
      var i = parseInt(row.getAttribute('data-bag-i'), 10);
      if (!bag[i]) return;
      if (stp) {
        var v = (bag[i].qty || 1) + parseInt(stp.getAttribute('data-bag-step'), 10);
        bag[i].qty = Math.max(1, Math.min(99, v));
        saveBag(); renderBagUI();
      }
      if (rmv) {
        var listEl = row.parentNode;
        row.style.transition = 'opacity .25s';
        row.style.opacity = '0';
        bag.splice(i, 1);
        saveBag();
        setTimeout(function () { renderBagUI(); }, 220);
        if (listEl && !bag.length) setTimeout(renderBagUI, 230);
      }
    });

    /* ── 빠른 담기 · 찜 · 카드 컬러 스와치 (위임) ─────────────────────────── */
    document.addEventListener('click', function (e) {
      // 카드 스와치
      var dot = e.target.closest ? e.target.closest('.card__dot') : null;
      if (dot) {
        var card = dot.closest('.card');
        var p = byNo(card && card.getAttribute('data-no'));
        if (!p) return;
        var ci = parseInt(dot.getAttribute('data-ci'), 10) || 0;
        var c = p.colors[ci];
        if (!c) return;
        $$('.card__dot', card).forEach(function (d) {
          var onD = d === dot;
          d.classList.toggle('is-on', onD);
          d.setAttribute('aria-pressed', onD ? 'true' : 'false');
        });
        var img = $('.card__img', card);
        if (img && c.img) {
          var pre = new Image();
          pre.onload = function () { img.src = imgSrc(c.img); img.alt = p.name; };
          pre.onerror = function () { img.src = imgSrc(c.img); img.alt = p.name; };
          pre.src = imgSrc(c.img);
        }
        var col = $('.card__col', card);
        if (col) col.textContent = c.name;
        return;
      }
      // 빠른 담기
      var q = e.target.closest ? e.target.closest('.card__quick') : null;
      if (q) {
        e.preventDefault();
        var card2 = q.closest('.card');
        var p2 = byNo(card2 && card2.getAttribute('data-no'));
        if (!p2) return;
        addToBag(p2.no, { ci: 0, size: defaultSize(p2), qty: 1 });
        openBag();
        return;
      }
      // 찜
      var w = e.target.closest ? e.target.closest('.card__wish') : null;
      if (w) {
        e.preventDefault();
        var isOn = w.classList.toggle('on');
        w.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      }
    });

    /* ── 메인 : 베스트셀러 탭 필터 ───────────────────────────────────────── */
    (function () {
      var tabs = $('[data-tabs="index-shop"]');
      if (!tabs) return;
      var cards = $$('#indexGrid .card');
      var countEl = $('#indexCount');
      on(tabs, 'click', function (e) {
        var t = e.target.closest ? e.target.closest('.tab') : null;
        if (!t) return;
        var cat = t.getAttribute('data-cat');
        $$('.tab', tabs).forEach(function (x) {
          var onT = x === t;
          x.classList.toggle('is-on', onT);
          x.setAttribute('aria-pressed', onT ? 'true' : 'false');
        });
        var n = 0;
        cards.forEach(function (li) {
          var show = cat === 'all' || li.getAttribute('data-cat') === cat;
          li.hidden = !show;
          if (show) n++;
        });
        if (countEl) countEl.textContent = n;
      });
    })();

    /* ── 검색 폼 ─────────────────────────────────────────────────────────── */
    (function () {
      var form = $('#searchForm');
      if (!form) return;
      on(form, 'submit', function (e) {
        var input = $('input', form);
        var kw = (input && input.value || '').trim();
        if (!kw) { e.preventDefault(); if (input) input.focus(); return; }
        if (PREVIEW) {
          e.preventDefault();
          location.href = 'list.html?q=' + encodeURIComponent(kw);
        }
      });
    })();

    /* ── 사이즈 가이드 모달 (목록 · 상세 공통) ───────────────────────────── */
    var sizeModal = $('#sizeModal');
    function tableHTML(type) {
      var t = (DATA.sizeTables || {})[type];
      if (!t) return '';
      var h = '<table class="sztable"><thead><tr>' + t.head.map(function (x) { return '<th scope="col">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
      t.rows.forEach(function (r) {
        h += '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>';
      });
      return h + '</tbody></table>';
    }
    function paintSizeTable(type) {
      if (!sizeModal) return;
      var wrap = $('#sizeTableWrap', sizeModal);
      if (wrap) wrap.innerHTML = tableHTML(type);
      $$('.sztab', sizeModal).forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-sztype') === type);
      });
      var note = $('#sizeNote', sizeModal);
      if (note) note.textContent = DATA.sizeNote || '';
    }
    function openSizeModal(type) {
      if (!sizeModal) return;
      if (!type || !(DATA.sizeTables || {})[type]) type = 'leggings';
      paintSizeTable(type);
      sizeModal.classList.add('is-open');
      sizeModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function closeSizeModal() {
      if (!sizeModal) return;
      sizeModal.classList.remove('is-open');
      sizeModal.setAttribute('aria-hidden', 'true');
      if (!$('.layer.is-open') && !(drawer && drawer.classList.contains('is-open'))) document.body.style.overflow = '';
    }
    if (sizeModal) {
      document.addEventListener('click', function (e) {
        if (!e.target.closest) return;
        var op = e.target.closest('[data-size-open]');
        if (op) { e.preventDefault(); openSizeModal(op.getAttribute('data-size-open')); return; }
        if (e.target.closest('[data-sz-close]')) { closeSizeModal(); return; }
        var tb = e.target.closest('.sztab');
        if (tb) { paintSizeTable(tb.getAttribute('data-sztype')); }
      });
    }

    /* ── 목록 페이지 ─────────────────────────────────────────────────────── */
    (function () {
      var grid = $('#listGrid');
      if (!grid) return;
      var cards = $$('.card', grid);
      var emptyEl = $('#listEmpty');
      var countEl = $('#listCount');
      var titleEl = $('#listTitle');
      var subEl = $('#listSub');
      var crumbEl = $('#listCrumb');
      var docSub = subEl ? subEl.getAttribute('data-default') || subEl.textContent : '';
      var params = new URLSearchParams(location.search);

      var state = { cat: 'all', support: 'all', sort: 'new', q: '', filter: '' };

      function catByCate(cn) {
        var r = null;
        (DATA.cats || []).forEach(function (c) { if (String(c.cate) === String(cn)) r = c; });
        return r;
      }
      if (params.get('cate_no')) { var c0 = catByCate(params.get('cate_no')); if (c0) state.cat = c0.key; }
      if (params.get('filter')) state.filter = params.get('filter');
      if (params.get('support')) state.support = params.get('support');
      if (params.get('sort')) state.sort = params.get('sort');
      if (params.get('q')) state.q = params.get('q');

      var tabsEl = $('[data-tabs="list"]');
      var chipsEl = $('#supportChips');
      var sortEl = $('.shop__sort');

      function catInfo(key) {
        var r = { key: 'all', name: '전체', en: 'ALL', cate: 0 };
        (DATA.cats || []).forEach(function (c) { if (c.key === key) r = c; });
        return r;
      }

      function syncURL() {
        if (!window.history || !history.replaceState) return;
        var q = new URLSearchParams();
        var ci = catInfo(state.cat);
        if (state.cat !== 'all' && ci.cate) q.set('cate_no', ci.cate);
        if (state.filter) q.set('filter', state.filter);
        if (state.support !== 'all') q.set('support', state.support);
        if (state.sort && state.sort !== 'new') q.set('sort', state.sort);
        if (state.q) q.set('q', state.q);
        var qs = q.toString();
        try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (err) { }
      }

      function apply() {
        var sortFn = {
          'new': function (a, b) { return (parseInt(a.getAttribute('data-new'), 10) || 0) - (parseInt(b.getAttribute('data-new'), 10) || 0) || (parseInt(a.getAttribute('data-idx'), 10) - parseInt(b.getAttribute('data-idx'), 10)); },
          'best': function (a, b) { return (parseInt(a.getAttribute('data-best'), 10) || 99) - (parseInt(b.getAttribute('data-best'), 10) || 99); },
          'low': function (a, b) { return (parseInt(a.getAttribute('data-price'), 10) || 0) - (parseInt(b.getAttribute('data-price'), 10) || 0); },
          'high': function (a, b) { return (parseInt(b.getAttribute('data-price'), 10) || 0) - (parseInt(a.getAttribute('data-price'), 10) || 0); }
        }[state.sort] || null;

        var ordered = cards.slice();
        if (sortFn) ordered.sort(sortFn);
        ordered.forEach(function (li) { grid.appendChild(li); });

        var n = 0;
        cards.forEach(function (li) {
          var ok = true;
          if (state.cat !== 'all' && li.getAttribute('data-cat') !== state.cat) ok = false;
          if (state.support !== 'all') {
            var sp = li.getAttribute('data-support') || '';
            if (sp !== state.support) ok = false;
          }
          if (state.filter === 'new' && li.getAttribute('data-isnew') !== '1') ok = false;
          if (state.filter === 'oneplus' && (li.getAttribute('data-badges') || '').indexOf('1+1') < 0) ok = false;
          if (state.filter === 'set' && (li.getAttribute('data-badges') || '').indexOf('SET') < 0) ok = false;
          if (state.q) {
            var hay = (li.getAttribute('data-name') || '') + ' ' + (li.getAttribute('data-cat') || '');
            if (hay.toLowerCase().indexOf(state.q.toLowerCase()) < 0) ok = false;
          }
          li.hidden = !ok;
          if (ok) n++;
        });

        // 활성 탭·칩·정렬
        if (tabsEl) $$('.tab', tabsEl).forEach(function (t) {
          var onT = t.getAttribute('data-cat') === state.cat;
          t.classList.toggle('is-on', onT);
          t.setAttribute('aria-pressed', onT ? 'true' : 'false');
        });
        if (chipsEl) $$('.chip', chipsEl).forEach(function (c) {
          var onC = c.getAttribute('data-support-filter') === state.support;
          c.classList.toggle('is-on', onC);
          c.setAttribute('aria-pressed', onC ? 'true' : 'false');
        });
        if (sortEl) $$('button', sortEl).forEach(function (b) {
          b.classList.toggle('is-on', b.getAttribute('data-sort') === state.sort);
        });

        // 제목 · 개수
        var ci = catInfo(state.cat);
        var title = state.q ? ('"' + state.q + '" 검색 결과') : (state.cat === 'all' ? '전체 상품' : ci.name);
        if (state.filter === 'new' && state.cat === 'all') title = '신상품';
        if (state.filter === 'oneplus') title = '레깅스 1+1 기획전';
        if (titleEl) titleEl.textContent = title;
        if (crumbEl) crumbEl.textContent = title;
        if (countEl) countEl.textContent = n;
        if (emptyEl) emptyEl.hidden = n > 0;

        var noteEl = $('#listFilterNote');
        if (noteEl) {
          var bits = [];
          if (state.filter === 'new') bits.push('신상품만');
          if (state.filter === 'oneplus') bits.push('1+1 상품만');
          if (state.support !== 'all') bits.push('서포트 ' + ((DATA.support[state.support] || {}).name || ''));
          noteEl.innerHTML = bits.length ? ('<span>' + esc(bits.join(' · ')) + '</span> <button type="button" id="listReset">조건 해제</button>') : '';
        }
        syncURL();
      }

      if (tabsEl) on(tabsEl, 'click', function (e) {
        var t = e.target.closest ? e.target.closest('.tab') : null;
        if (!t) return;
        state.cat = t.getAttribute('data-cat');
        if (state.cat !== 'all' && state.filter) state.filter = '';
        apply();
      });
      if (chipsEl) on(chipsEl, 'click', function (e) {
        var c = e.target.closest ? e.target.closest('.chip') : null;
        if (!c) return;
        state.support = c.getAttribute('data-support-filter');
        apply();
      });
      if (sortEl) on(sortEl, 'click', function (e) {
        var b = e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        state.sort = b.getAttribute('data-sort');
        apply();
      });
      document.addEventListener('click', function (e) {
        if (e.target && e.target.id === 'listReset') {
          state.filter = ''; state.support = 'all'; state.q = '';
          apply();
        }
      });
      apply();
    })();

    /* ── 상품 상세 ───────────────────────────────────────────────────────── */
    (function () {
      var nameEl = $('#pdName');
      if (!nameEl) return;
      var params = new URLSearchParams(location.search);
      var p = byNo(params.get('product_no')) || P[0];
      if (!p) return;

      var st = { ci: 0, size: '', qty: 1, img: 0 };

      // 문서 제목
      document.title = p.name + ' — FLOW';

      /* 배지 */
      var badges = $('#pdBadges');
      if (badges) badges.innerHTML = badgeHTML(p);

      /* 갤러리 */
      var main = $('#pdImgMain');
      var thumbs = $('#pdThumbs');
      function paintThumbs() {
        if (!thumbs) return;
        thumbs.innerHTML = p.imgs.map(function (im, i) {
          return '<button type="button" class="' + (im === p.imgs[st.img] ? 'on' : '') + '" data-img="' + i + '" aria-label="' + esc(p.name) + ' 사진 ' + (i + 1) + '">' +
            '<img src="' + imgSrc(im) + '" alt="" width="76" height="95" loading="lazy"></button>';
        }).join('');
      }
      function showImg(i) {
        if (!main || !p.imgs[i]) return;
        st.img = i;
        main.style.opacity = '0';
        var pre = new Image();
        pre.onload = pre.onerror = function () {
          main.src = imgSrc(p.imgs[i]);
          main.alt = p.name;
          main.style.opacity = '1';
        };
        pre.src = imgSrc(p.imgs[i]);
        if (thumbs) $$('button', thumbs).forEach(function (b, k) { b.classList.toggle('on', k === i); });
      }
      if (main) { main.src = imgSrc(p.imgs[0]); main.alt = p.name; }
      paintThumbs();
      if (thumbs) on(thumbs, 'click', function (e) {
        var b = e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        var i = parseInt(b.getAttribute('data-img'), 10) || 0;
        showImg(i);
        // 사진이 컬러 이미지와 같으면 컬러 선택도 맞춤
        p.colors.forEach(function (c, ci) { if (c.img === p.imgs[i]) { st.ci = ci; paintColors(); } });
      });

      /* 기본 정보 */
      var crumbCat = $('#pdCrumbCat'), crumbName = $('#pdCrumbName');
      var catObj = null; (DATA.cats || []).forEach(function (c) { if (c.key === p.catKey) catObj = c; });
      if (catObj) {
        var cLink = $('#pdCrumbCatLink');
        if (cLink) { cLink.href = (PREVIEW ? 'list.html' : '/product/list.html') + '?cate_no=' + catObj.cate; }
        if (crumbCat) crumbCat.textContent = catObj.name;
      }
      if (crumbName) crumbName.textContent = p.name;
      var catEl = $('#pdCat'); if (catEl) catEl.textContent = p.cat;
      nameEl.textContent = p.name;
      var enEl = $('#pdEn'); if (enEl) enEl.textContent = p.en;
      var rvA = $('#pdRating'), rvB = $('#pdReview');
      if (rvA) rvA.textContent = (p.rating || 0).toFixed(1);
      if (rvB) rvB.textContent = won(p.review || 0);

      var pctEl = $('#pdPct'), priceEl = $('#pdPrice'), origEl = $('#pdOrig'), ptsEl = $('#pdPoints');
      if (pctEl) { pctEl.textContent = pct(p) ? pct(p) + '%' : ''; pctEl.hidden = !pct(p); }
      if (priceEl) priceEl.textContent = won(p.price);
      if (origEl) { origEl.textContent = won(p.orig); origEl.hidden = !p.orig; }
      if (ptsEl) ptsEl.textContent = '적립 ' + won(Math.floor(p.price * 0.01)) + '원';

      /* 서포트 레벨 */
      var lvBox = $('#pdLvBox');
      if (lvBox) {
        if (p.support && DATA.support[p.support]) {
          lvBox.hidden = false;
          var s = DATA.support[p.support];
          var lv = $('.lv', lvBox);
          if (lv) {
            lv.innerHTML = '<i class="' + (s.bars >= 1 ? 'on' : '') + '"></i><i class="' + (s.bars >= 2 ? 'on' : '') + '"></i><i class="' + (s.bars >= 3 ? 'on' : '') + '"></i><em>' + s.en + '</em>';
          }
          var lvFor = $('#pdLvFor'); if (lvFor) lvFor.textContent = s.name + ' — ' + s.for;
        } else {
          lvBox.hidden = true;
        }
      }

      var descEl = $('#pdDesc'); if (descEl) descEl.textContent = p.desc;

      /* 컬러 */
      var sw = $('#pdSw');
      var colName = $('#pdColorName');
      function paintColors() {
        if (!sw) return;
        sw.innerHTML = p.colors.map(function (c, i) {
          return '<button type="button" class="swbtn' + (i === st.ci ? ' is-on' : '') + '" data-ci="' + i + '" style="--c:' + c.hex + '" aria-pressed="' + (i === st.ci ? 'true' : 'false') + '">' +
            '<i></i>' + esc(c.name) + '</button>';
        }).join('');
        if (colName) colName.textContent = p.colors[st.ci].name;
      }
      paintColors();
      if (sw) on(sw, 'click', function (e) {
        var b = e.target.closest ? e.target.closest('.swbtn') : null;
        if (!b) return;
        st.ci = parseInt(b.getAttribute('data-ci'), 10) || 0;
        paintColors();
        var c = p.colors[st.ci];
        var idx = p.imgs.indexOf(c.img);
        if (idx >= 0) showImg(idx); else if (main) { main.src = imgSrc(c.img); main.alt = p.name; }
      });

      /* 사이즈 */
      var szEl = $('#pdSizes');
      var szGuide = $('#pdSizeGuide');
      if (szEl) {
        szEl.innerHTML = p.sizes.map(function (s) {
          return '<button type="button" class="sizechip" data-size="' + esc(s) + '" aria-pressed="false">' + esc(s) + '</button>';
        }).join('');
        on(szEl, 'click', function (e) {
          var b = e.target.closest ? e.target.closest('.sizechip') : null;
          if (!b) return;
          st.size = b.getAttribute('data-size');
          $$('.sizechip', szEl).forEach(function (x) {
            var onX = x === b;
            x.classList.toggle('is-on', onX);
            x.setAttribute('aria-pressed', onX ? 'true' : 'false');
          });
          recalc();
        });
      }
      if (p.sizes.length === 1 && p.sizes[0] === 'ONE SIZE' && szEl) {
        st.size = 'ONE SIZE';
        $$('.sizechip', szEl).forEach(function (x) { x.classList.add('is-on'); x.setAttribute('aria-pressed', 'true'); });
      }
      if (szGuide) {
        if (p.sizeType === 'goods' || !(DATA.sizeTables || {})[p.sizeType]) szGuide.style.display = 'none';
        else szGuide.setAttribute('data-size-open', p.sizeType);
      }

      /* 수량 · 합계 */
      var qtyInput = $('#pdQty'), totalEl = $('#pdTotal'), selEl = $('#pdSelected');
      function qty() { return Math.max(1, Math.min(99, parseInt(qtyInput && qtyInput.value, 10) || 1)); }
      function recalc() {
        var q = qty();
        if (totalEl) totalEl.textContent = won(p.price * q);
        if (selEl) selEl.textContent = p.colors[st.ci].name + ' / ' + (st.size || '사이즈 선택') + ' / ' + q + '개';
      }
      $$('[data-qty-step]').forEach(function (b) {
        on(b, 'click', function () {
          if (!qtyInput) return;
          qtyInput.value = Math.max(1, Math.min(99, qty() + parseInt(b.getAttribute('data-qty-step'), 10)));
          recalc();
        });
      });
      on(qtyInput, 'change', function () { if (qtyInput) qtyInput.value = qty(); recalc(); });
      recalc();

      /* 상품 정보 아코디언 값 */
      var setTxt = function (id, v) { var el = $(id); if (el) el.textContent = v || ''; };
      setTxt('#pdFabric', p.fabric);
      setTxt('#pdFit', p.fit);
      setTxt('#pdCare', p.care);
      setTxt('#pdEn2', p.en);
      var dtFit = $('#pdDtFit');
      if (dtFit) dtFit.textContent = p.sizeType === 'goods' ? '규격' : '핏 · 기장';
      var inSizeTable = $('#pdSizeTable');
      if (inSizeTable) {
        if ((DATA.sizeTables || {})[p.sizeType]) {
          inSizeTable.innerHTML = tableHTML(p.sizeType);
        } else {
          var szAcc = inSizeTable.closest('.acc__item');
          if (szAcc) szAcc.style.display = 'none';
        }
      }
      var inSizeNote = $('#pdSizeNote');
      if (inSizeNote) inSizeNote.textContent = DATA.sizeNote || '';

      /* 아코디언 */
      function openAcc(item, open) {
        var panel = $('.acc__panel', item), btn = $('.acc__btn', item);
        if (!panel) return;
        item.classList.toggle('on', open);
        if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.style.height = open ? (panel.scrollHeight + 'px') : '0px';
      }
      $$('.acc__item').forEach(function (item) {
        var btn = $('.acc__btn', item);
        on(btn, 'click', function () {
          var was = item.classList.contains('on');
          $$('.acc__item').forEach(function (x) { openAcc(x, false); });
          if (!was) openAcc(item, true);
        });
      });
      var firstAcc = $('.acc__item');
      if (firstAcc) openAcc(firstAcc, true);
      window.addEventListener('resize', function () {
        $$('.acc__item.on').forEach(function (it) {
          var pnl = $('.acc__panel', it);
          if (pnl) pnl.style.height = pnl.scrollHeight + 'px';
        });
      });

      /* 함께 보면 좋은 상품 */
      var rel = $('#pdRel');
      if (rel) {
        var others = P.filter(function (x) { return x.no !== p.no; });
        var same = others.filter(function (x) { return x.catKey === p.catKey; });
        var rest = others.filter(function (x) { return x.catKey !== p.catKey; });
        rel.innerHTML = (same.concat(rest)).slice(0, 4).map(function (x) { return cardHTML(x); }).join('');
      }

      /* 버튼 : 장바구니 · 바로 구매 */
      function tryAdd() {
        if (!st.size) {
          toast('사이즈를 선택해 주세요');
          if (szEl) szEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
          return false;
        }
        addToBag(p.no, { ci: st.ci, size: st.size, qty: qty() });
        return true;
      }
      var addBtn = $('#pdAdd');
      if (addBtn) on(addBtn, 'click', function (e) {
        e.preventDefault();
        if (tryAdd()) openBag();
      });
      var buyBtn = $('#pdBuy');
      if (buyBtn) on(buyBtn, 'click', function (e) {
        e.preventDefault();
        if (!tryAdd()) return;
        openBag();
        toast('미리보기에서는 주문서로 이동하지 않습니다');
      });
      var pbAdd = $('#pbAdd'), pbBuy = $('#pbBuy');
      if (pbAdd) on(pbAdd, 'click', function (e) { e.preventDefault(); if (tryAdd()) openBag(); });
      if (pbBuy) on(pbBuy, 'click', function (e) { e.preventDefault(); if (!tryAdd()) return; openBag(); toast('미리보기에서는 주문서로 이동하지 않습니다'); });

      /* 모바일 구매 바 */
      var sName = $('#pbName'), sPrice = $('#pbPrice');
      if (sName) sName.textContent = p.name;
      if (sPrice) sPrice.innerHTML = won(p.price) + '<small>원</small>';
      var pFormNo = $('#pdFormNo'); if (pFormNo) pFormNo.value = p.no;
    })();

    /* 카드 HTML (관련 상품 등 JS로 그릴 때) */
    function cardHTML(p) {
      var dots = p.colors.map(function (c, i) {
        return '<button type="button" class="card__dot' + (i === 0 ? ' is-on' : '') + '" data-no="' + p.no + '" data-ci="' + i + '" style="--c:' + c.hex + '" aria-label="' + esc(c.name) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '"></button>';
      }).join('');
      var bd = badgeHTML(p);
      return (
        '<li class="card" data-no="' + p.no + '" data-cat="' + p.catKey + '" data-support="' + (p.support || '') + '" data-price="' + p.price + '" data-name="' + esc(p.name) + '" data-badges="' + esc((p.badges || []).join(' ')) + '">' +
        '  <div class="card__fig">' +
        '    <a class="card__link" href="' + detailHref(p.no) + '" aria-label="' + esc(p.name) + '"><img class="card__img" src="' + imgSrc(p.colors[0].img) + '" alt="' + esc(p.name) + '" width="800" height="1000" loading="lazy"></a>' +
        (bd ? '<div class="card__badges">' + bd + '</div>' : '') +
        '    <button type="button" class="card__wish" aria-label="찜하기" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.4A3.9 3.9 0 0 1 12 8.3 3.9 3.9 0 0 1 19 10.6c0 5-7 9.4-7 9.4z"/></svg></button>' +
        (p.colors.length > 1 ? '<div class="card__sw" role="group" aria-label="컬러">' + dots + '<span class="card__col">' + esc(p.colors[0].name) + '</span></div>' : '') +
        '    <button type="button" class="card__quick" aria-label="' + esc(p.name) + ' 장바구니 담기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8.5h12l-1 11H7z"/><path d="M9 8.5a3 3 0 0 1 6 0"/></svg></button>' +
        '  </div>' +
        '  <div class="card__info">' +
        '    <div class="card__top"><span class="card__cat">' + esc(p.cat) + '</span>' + lvHTML(p.support) + '</div>' +
        '    <a class="card__name" href="' + detailHref(p.no) + '">' + esc(p.name) + '</a>' +
        '    <p class="card__price">' + (pct(p) ? '<span class="pct">' + pct(p) + '%</span>' : '') + '<b>' + won(p.price) + '</b>원' + (p.orig ? '<s>' + won(p.orig) + '</s>' : '') + '</p>' +
        '    <p class="card__rv"><b class="star">★</b><b>' + (p.rating || 0).toFixed(1) + '</b> <span>(' + won(p.review || 0) + ')</span></p>' +
        '  </div>' +
        '</li>'
      );
    }

    /* ── 장바구니 페이지 ─────────────────────────────────────────────────── */
    (function () {
      var page = $('#pageBag');
      if (!page) return;
      if (bag === null) {
        // 이 브라우저에서 처음 여는 장바구니 미리보기 → 예시 상품 3개를 담아 둡니다.
        bag = [
          { no: 1001, ci: 0, size: 'M', qty: 1 },
          { no: 1006, ci: 0, size: 'M', qty: 1 },
          { no: 1013, ci: 0, size: 'ONE SIZE', qty: 1 }
        ];
        saveBag();
      }
      renderBagUI();
      var orderBtn = $('#bagOrder');
      if (orderBtn) on(orderBtn, 'click', function (e) {
        if (PREVIEW) { e.preventDefault(); toast('미리보기에서는 주문서로 이동하지 않습니다'); }
        else if (!bagCount()) { e.preventDefault(); toast('장바구니가 비어 있습니다'); }
      });
    })();

    /* 장바구니 드로어도 첫 렌더 */
    renderBagUI();

    /* ── ?edit=1 미리보기 인라인 편집 ─────────────────────────────────────── */
    (function () {
      var isEdit = /[?&]edit=1/.test(location.search);
      if (!isEdit) return;
      var KEY = 'flow-edit:' + location.pathname;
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
            try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (err) { }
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
        try { localStorage.removeItem(KEY); } catch (err) { }
        location.reload();
      });
      on($('[data-edit-close]'), 'click', function () {
        document.documentElement.classList.remove('is-edit');
        location.href = location.pathname;
      });
    })();

    /* 미리보기 : 카페24 안쪽 페이지로 넘어가는 링크는 안내만 */
    if (PREVIEW) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (/^\/(product|order|member|myshop|board|shopinfo|common)\//.test(href) && !/detail\.html/.test(href)) {
          e.preventDefault();
          toast('미리보기에서는 카페24 안쪽 페이지로 이동하지 않습니다');
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
