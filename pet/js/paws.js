/* ============================================================================
   포우즈 PAWS 스킨 스크립트
   · 헤더 · 모바일 메뉴 · 검색 레이어
   · 카테고리 탭 필터(다중 분류) · 정렬 · 검색 결과 필터
   · 컬러 스와치 즉시 전환 · 빠른 담기
   · 산책 세트 전환(메인) · 세트 전체 담기
   · 급여량 계산기 · 사이즈표 모달
   · 장바구니 드로어 · 장바구니 페이지 · 토스트
   · 상품 상세(갤러리·옵션·수량·합계·사이즈/급여량 가이드·아코디언·관련 상품)
   · 가이드 페이지(사이즈표 탭 · 급여량 표 탭 · 계산기)
   · ?edit=1 미리보기 인라인 편집
   카페24 스마트디자인은 스크립트를 head 에서 부르므로 DOM 준비 후 실행합니다.
   ============================================================================ */
(function () {
  'use strict';

  var PREVIEW = !!window.PAWS_PREVIEW;
  var IMG_BASE = window.PAWS_IMG_BASE || '/SkinImg/';
  var P = window.PAWS_PRODUCTS || [];
  var WALKS = window.PAWS_WALKS || [];
  var CATS = window.PAWS_CATS || [];
  var SIZE_BASE = window.PAWS_SIZE_BASE || {};
  var FEEDING = window.PAWS_FEEDING || {};
  var FREE_SHIP = 30000;
  var SHIP_COST = 3000;

  function boot() {
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var on = function (el, ev, fn, o) { if (el) el.addEventListener(ev, fn, o); };
    var won = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
    var byNo = function (no) { no = Number(no); for (var i = 0; i < P.length; i++) if (P[i].no === no) return P[i]; return null; };
    var imgSrc = function (name) { return IMG_BASE + name + '.webp'; };
    var sizeDisp = function (s) { return (!s || s === 'ONE SIZE') ? 'FREE' : s; };
    var detailHref = function (no) { return (PREVIEW ? 'detail.html' : '/product/detail.html') + '?product_no=' + no; };

    /* ── 토스트 ──────────────────────────────────────────────────────────── */
    var toastEl = $('#toast'), toastT;
    function toast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('on');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
    }

    /* ── 헤더 : 스크롤 표시 · 현재 메뉴 ─────────────────────────────────── */
    (function () {
      var hdr = $('#hdr');
      if (!hdr) return;
      var mark = function () {
        if (window.scrollY > 6) hdr.classList.add('is-solid'); else hdr.classList.remove('is-solid');
      };
      mark();
      window.addEventListener('scroll', mark, { passive: true });
      var file = (location.pathname.split('/').pop() || 'index.html');
      var key = /guide/.test(file) ? 'guide'
        : /company/.test(file) ? 'brand'
          : /(list|detail|basket)/.test(file) ? 'shop' : 'home';
      $$('.hdr__nav a').forEach(function (a) {
        if (a.getAttribute('data-nav') === key) a.classList.add('on');
      });
      $$('.mbar a').forEach(function (a) {
        if (a.getAttribute('data-mbar') === key) a.classList.add('on');
      });
      if (/basket/.test(file)) {
        var mb = $('.mbar [data-mbar="bag"]'); if (mb) mb.classList.add('on');
      }
    })();

    /* ── 레이어 (모바일 메뉴 · 검색) · 드로어 · 모달 공통 열기/닫기 ────────── */
    function lockScroll() {
      var any = $('.drawer.is-open') || $('.layer.is-open') || $('.modal.is-open');
      document.body.style.overflow = any ? 'hidden' : '';
    }
    function openLayer(id) {
      var el = $('#layer-' + id);
      if (!el) return;
      el.classList.add('is-open');
      el.setAttribute('aria-hidden', 'false');
      lockScroll();
      var input = $('input', el);
      if (input) setTimeout(function () { input.focus(); }, 320);
    }
    function closeLayers() {
      $$('.layer').forEach(function (l) {
        l.classList.remove('is-open');
        l.setAttribute('aria-hidden', 'true');
      });
      lockScroll();
    }
    $$('[data-open]').forEach(function (b) {
      on(b, 'click', function () {
        openLayer(b.getAttribute('data-open'));
        b.setAttribute('aria-expanded', 'true');
      });
    });
    $$('[data-close]').forEach(function (b) { on(b, 'click', closeLayers); });

    /* ── 장바구니 상태 ──────────────────────────────────────────────────── */
    var BAG_KEY = 'paws-bag-v1';
    var bag = [];
    try { bag = JSON.parse(localStorage.getItem(BAG_KEY) || '[]') || []; } catch (err) { bag = []; }
    function saveBag() { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (err) { } }
    function bagCount() { return bag.reduce(function (s, it) { return s + (it.qty || 0); }, 0); }
    function bagSubtotal() {
      return bag.reduce(function (s, it) {
        var p = byNo(it.no); return s + (p ? p.price * it.qty : 0);
      }, 0);
    }
    function shipCost(sub) { return sub === 0 || sub >= FREE_SHIP ? 0 : SHIP_COST; }
    function addToBag(no, opt) {
      var p = byNo(no); if (!p) return;
      opt = opt || {};
      var ci = (opt.ci != null) ? opt.ci : 0;
      var size = opt.size || (p.sizes.indexOf('M') >= 0 ? 'M' : p.sizes[0]);
      var qty = Math.max(1, parseInt(opt.qty, 10) || 1);
      var color = p.colors[ci] ? p.colors[ci].name : (p.colors[0] ? p.colors[0].name : '');
      var found = null;
      for (var i = 0; i < bag.length; i++) {
        if (bag[i].no === p.no && bag[i].ci === ci && bag[i].size === size) { found = bag[i]; break; }
      }
      if (found) found.qty = Math.min(99, found.qty + qty);
      else bag.push({ no: p.no, ci: ci, size: size, qty: qty, color: color });
      saveBag();
      updateBagUI();
    }

    var drawer = $('#drawerBag');
    function openBag() {
      if (!drawer) return;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      lockScroll();
    }
    function closeBag() {
      if (!drawer) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      lockScroll();
    }
    $$('[data-close-bag]').forEach(function (b) { on(b, 'click', closeBag); });
    $$('[data-open-bag]').forEach(function (b) {
      on(b, 'click', function (e) {
        if (PREVIEW || b.tagName !== 'A') { e.preventDefault(); openBag(); }
      });
    });
    document.addEventListener('click', function (e) {
      var go = e.target.closest ? e.target.closest('[data-go-order]') : null;
      if (!go) return;
      if (!bag.length) { toast('장바구니가 비어 있습니다'); return; }
      if (PREVIEW) toast('미리보기에서는 주문서로 넘어가지 않습니다');
      else location.href = '/order/orderform.html';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeLayers(); closeBag();
      var m = $('.modal.is-open'); if (m) { m.classList.remove('is-open'); lockScroll(); }
    });

    function walkItemHTML(it) {
      var p = byNo(it.no); if (!p) return '';
      var color = p.colors[it.color] || p.colors[0];
      return '<li class="walkitem">' +
        '<a class="walkitem__fig" href="' + detailHref(p.no) + '" aria-label="' + esc(p.name) + '">' +
        '<img src="' + imgSrc(color.img) + '" alt="' + esc(p.name) + '" width="60" height="75" loading="lazy"></a>' +
        '<div><a class="walkitem__name" href="' + detailHref(p.no) + '">' + esc(p.name) + '</a>' +
        '<p class="walkitem__meta">' + esc(color.name) + ' · ' + esc(sizeDisp(it.size)) + '</p>' +
        '<p class="walkitem__price"><b>' + won(p.price) + '</b>원</p></div>' +
        '<button type="button" class="walkitem__add" data-add="' + p.no + '" data-ci="' + (it.color || 0) + '" data-size="' + esc(it.size || '') + '">담기</button>' +
        '</li>';
    }

    function drawerItemHTML(it) {
      var p = byNo(it.no); if (!p) return '';
      var color = p.colors[it.ci] || p.colors[0];
      return '<li class="bagitem" data-k="' + it.no + '|' + it.ci + '|' + esc(it.size) + '">' +
        '<a class="bagitem__fig" href="' + detailHref(p.no) + '"><img src="' + imgSrc(color.img) + '" alt="' + esc(p.name) + '" width="72" height="90"></a>' +
        '<div><a class="bagitem__name" href="' + detailHref(p.no) + '">' + esc(p.name) + '</a>' +
        '<p class="bagitem__opt">' + esc(color.name) + ' · ' + esc(sizeDisp(it.size)) + '</p>' +
        '<div class="bagitem__row">' +
        '<div class="stepper"><button type="button" data-bag-step="-1" aria-label="수량 줄이기">−</button>' +
        '<input type="text" value="' + it.qty + '" readonly aria-label="수량"><button type="button" data-bag-step="1" aria-label="수량 늘리기">+</button></div>' +
        '<span class="bagitem__price">' + won(p.price * it.qty) + '원</span></div>' +
        '<button type="button" class="bagitem__rm" data-bag-rm>삭제</button>' +
        '</div></li>';
    }

    function updateBagUI() {
      var n = bagCount(), sub = bagSubtotal(), ship = shipCost(sub);
      $$('.cart-n,.mbar__n').forEach(function (el) {
        el.textContent = n;
        el.setAttribute('data-count', n);
      });
      var cntTxt = $('#bagCountTxt'); if (cntTxt) cntTxt.textContent = n;
      var list = $('#bagList');
      if (list) {
        list.innerHTML = bag.map(drawerItemHTML).join('');
        var empty = $('#bagEmpty');
        if (empty) empty.style.display = bag.length ? 'none' : 'block';
        if (drawer) drawer.setAttribute('data-empty', bag.length ? '0' : '1');
      }
      var shipEl = $('#bagShip');
      if (shipEl) {
        if (!sub) shipEl.innerHTML = '3만원 이상 구매 시 <b>배송비 무료</b>';
        else if (sub < FREE_SHIP) shipEl.innerHTML = '<b>' + won(FREE_SHIP - sub) + '원</b> 더 담으면 배송비 무료 (현재 배송비 3,000원)';
        else shipEl.innerHTML = '<b>무료배송</b>이 적용되었습니다';
      }
      var sSub = $('#bagSub'); if (sSub) sSub.textContent = won(sub) + '원';
      var sShip = $('#bagShipCost'); if (sShip) sShip.textContent = ship ? won(ship) + '원' : '무료';
      var sTotal = $('#bagTotal'); if (sTotal) sTotal.textContent = won(sub + ship) + '원';
      renderBasketPage(sub, ship);
    }

    /* 드로어 · 장바구니 페이지 안의 수량/삭제 (위임) */
    function bagAction(e) {
      var step = e.target.closest ? e.target.closest('[data-bag-step]') : null;
      var rm = e.target.closest ? e.target.closest('[data-bag-rm]') : null;
      if (!step && !rm) return;
      var host = e.target.closest('[data-k]'); if (!host) return;
      var k = host.getAttribute('data-k').split('|');
      var no = Number(k[0]), ci = Number(k[1]), size = k[2];
      var i, idx = -1;
      for (i = 0; i < bag.length; i++) {
        if (bag[i].no === no && bag[i].ci === ci && bag[i].size === size) { idx = i; break; }
      }
      if (idx < 0) return;
      if (step) {
        var d = parseInt(step.getAttribute('data-bag-step'), 10);
        bag[idx].qty = Math.max(1, Math.min(99, bag[idx].qty + d));
      } else if (rm) {
        bag.splice(idx, 1);
      }
      saveBag(); updateBagUI();
    }
    if (drawer) on(drawer, 'click', bagAction);
    on($('#basketList'), 'click', bagAction);

    /* ── 빠른 담기 · 세트 전체 담기 (위임) ──────────────────────────────── */
    document.addEventListener('click', function (e) {
      var add = e.target.closest ? e.target.closest('[data-add]') : null;
      if (add) {
        e.preventDefault();
        var no = Number(add.getAttribute('data-add'));
        var ci = parseInt(add.getAttribute('data-ci') || '0', 10) || 0;
        var size = add.getAttribute('data-size') || '';
        addToBag(no, { ci: ci, size: size || undefined });
        openBag();
        toast('장바구니에 담았습니다');
        return;
      }
      var addWalk = e.target.closest ? e.target.closest('[data-add-walk]') : null;
      if (addWalk) {
        e.preventDefault();
        var wi = parseInt(addWalk.getAttribute('data-add-walk'), 10) || 0;
        var w = WALKS[wi]; if (!w) return;
        w.items.forEach(function (it) { addToBag(it.no, { ci: it.color, size: it.size }); });
        openBag();
        toast('산책 세트 ' + w.items.length + '개를 담았습니다');
      }
    });

    /* ── 카드 컬러 스와치 → 사진·컬러명 전환 (위임) ──────────────────────── */
    document.addEventListener('click', function (e) {
      var dot = e.target.closest ? e.target.closest('.card__dot') : null;
      if (!dot) return;
      e.preventDefault();
      var card = dot.closest('.card'); if (!card) return;
      var p = byNo(card.getAttribute('data-no')); if (!p) return;
      var ci = parseInt(dot.getAttribute('data-ci'), 10) || 0;
      var c = p.colors[ci]; if (!c) return;
      $$('.card__dot', card).forEach(function (d) {
        var isOn = d === dot;
        d.classList.toggle('is-on', isOn);
        d.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      });
      var img = $('.card__img', card);
      if (img) {
        img.style.opacity = '0';
        var pre = new Image();
        pre.onload = function () { img.src = imgSrc(c.img); img.style.opacity = '1'; };
        pre.onerror = function () { img.style.opacity = '1'; };
        pre.src = imgSrc(c.img);
      }
      var col = $('.card__col', card); if (col) col.textContent = c.name;
      var q = $('.card__quick', card); if (q) q.setAttribute('data-ci', ci);
    });

    /* ── 카테고리 탭 필터 ────────────────────────────────────────────────── */
    function hasCat(li, cat) {
      if (cat === 'all') return true;
      var s = ' ' + (li.getAttribute('data-cats') || li.getAttribute('data-cat') || '') + ' ';
      return s.indexOf(' ' + cat + ' ') >= 0;
    }
    function filterGrid(grid, cat) {
      var visible = 0;
      $$('li.card', grid).forEach(function (li) {
        var ok = hasCat(li, cat);
        li.hidden = !ok;
        if (ok) visible++;
      });
      return visible;
    }
    /* 메인 샵 섹션 탭 */
    var shopTabs = $('[data-tabs="index-shop"]');
    if (shopTabs) {
      on(shopTabs, 'click', function (e) {
        var t = e.target.closest('.tab'); if (!t) return;
        e.preventDefault();
        $$('.tab', shopTabs).forEach(function (x) { x.classList.toggle('is-on', x === t); x.setAttribute('aria-pressed', x === t ? 'true' : 'false'); });
        var grid = $('[data-grid="index-shop"]');
        if (grid) {
          var n = filterGrid(grid, t.getAttribute('data-cat'));
          var c = $('#shopCount'); if (c) c.textContent = n;
        }
      });
    }

    /* ── 목록 페이지 (list.html) : 탭 · 정렬 · 검색어 · 신상 필터 ─────────── */
    var listGrid = $('[data-grid="list"]');
    if (listGrid) {
      var state = { cat: 'all', sort: 'new', q: '', onlyNew: false };
      var listTabs = $('[data-tabs="list"]');
      var params = new URLSearchParams(location.search);
      if (params.get('cate_no')) {
        CATS.forEach(function (c) { if (String(c.cate) === params.get('cate_no')) state.cat = c.key; });
      }
      if (params.get('filter') === 'new') state.onlyNew = true;
      if (params.get('q')) state.q = params.get('q').trim();

      function syncListURL() {
        try {
          var q = new URLSearchParams();
          if (state.cat !== 'all') { var c = CATS.filter(function (x) { return x.key === state.cat; })[0]; if (c && c.cate) q.set('cate_no', c.cate); }
          if (state.onlyNew) q.set('filter', 'new');
          if (state.q) q.set('q', state.q);
          var s = q.toString();
          history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
        } catch (err) { }
      }
      function applyList() {
        var items = $$('li.card', listGrid);
        items.sort(function (a, b) {
          var pa = parseInt(a.getAttribute('data-price'), 10) || 0, pb = parseInt(b.getAttribute('data-price'), 10) || 0;
          var ia = parseInt(a.getAttribute('data-idx'), 10) || 0, ib = parseInt(b.getAttribute('data-idx'), 10) || 0;
          var ba = parseInt(a.getAttribute('data-best'), 10) || 99, bb = parseInt(b.getAttribute('data-best'), 10) || 99;
          if (state.sort === 'low') return pa - pb;
          if (state.sort === 'high') return pb - pa;
          if (state.sort === 'best') return ba - bb || ia - ib;
          return ia - ib;
        });
        items.forEach(function (li) { listGrid.appendChild(li); });
        var kw = state.q.toLowerCase();
        var visible = 0;
        items.forEach(function (li) {
          var ok = true;
          if (state.cat !== 'all' && !hasCat(li, state.cat)) ok = false;
          if (state.onlyNew && li.getAttribute('data-new') !== '1') ok = false;
          if (kw && (li.textContent || '').toLowerCase().indexOf(kw) < 0) ok = false;
          li.hidden = !ok;
          if (ok) visible++;
        });
        var total = items.length;
        var cnt = $('#listCount');
        if (cnt) cnt.innerHTML = (kw || state.onlyNew || state.cat !== 'all')
          ? '선택한 조건 <b>' + visible + '</b>개 / 전체 ' + total + '개'
          : '전체 <b>' + total + '</b>개';
        var empty = $('#listEmpty'); if (empty) empty.hidden = visible > 0;
        var chip = $('#listChip');
        if (chip) {
          var parts = [];
          if (state.q) parts.push('<span class="shop__filterchip">검색 “<i>' + esc(state.q) + '</i>” <button type="button" data-clear="q" aria-label="검색어 지우기">✕</button></span>');
          if (state.onlyNew) parts.push('<span class="shop__filterchip">이번 주 신상 <button type="button" data-clear="new" aria-label="신상 필터 해제">✕</button></span>');
          chip.innerHTML = parts.join(' ');
        }
        var title = $('#listTitle');
        if (title) {
          if (state.q) title.textContent = '“' + state.q + '” 검색 결과';
          else if (state.cat !== 'all') {
            var cc = CATS.filter(function (x) { return x.key === state.cat; })[0];
            title.textContent = cc ? cc.name : '전체 상품';
          } else title.textContent = '전체 상품';
        }
        $$('.tab', listTabs).forEach(function (t) { t.classList.toggle('is-on', t.getAttribute('data-cat') === state.cat); t.setAttribute('aria-pressed', t.getAttribute('data-cat') === state.cat ? 'true' : 'false'); });
      }
      if (listTabs) {
        on(listTabs, 'click', function (e) {
          var t = e.target.closest('.tab'); if (!t) return;
          e.preventDefault();
          state.cat = t.getAttribute('data-cat');
          syncListURL(); applyList();
        });
      }
      $$('.shop__sort [data-sort]').forEach(function (b) {
        on(b, 'click', function () {
          state.sort = b.getAttribute('data-sort');
          $$('.shop__sort [data-sort]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
          applyList();
        });
      });
      on($('#listChip'), 'click', function (e) {
        var b = e.target.closest('[data-clear]'); if (!b) return;
        var w = b.getAttribute('data-clear');
        if (w === 'q') state.q = '';
        if (w === 'new') state.onlyNew = false;
        syncListURL(); applyList();
      });
      syncListURL(); applyList();
    }

    /* ── 검색 폼 (미리보기에서는 목록 페이지로 이동) ─────────────────────── */
    var searchForm = $('#searchForm');
    on(searchForm, 'submit', function (e) {
      var input = $('input', searchForm);
      var kw = (input && input.value || '').trim();
      if (PREVIEW) {
        e.preventDefault();
        if (!kw) { if (input) input.focus(); return; }
        location.href = 'list.html?q=' + encodeURIComponent(kw);
      } else if (!kw) { e.preventDefault(); }
    });

    /* ── 급여량 계산기 (모든 [data-calc] 공용) ───────────────────────────── */
    function calcHTML() {
      return '<div class="calc" data-calc>' +
        '<div class="calc__head"><b>급여량 계산기</b><span>하루 권장 사료량 · 간식 상한</span></div>' +
        '<div class="calc__row"><span class="calc__lbl">반려동물</span>' +
        '<div class="segs" data-calc-species><button type="button" class="seg is-on" data-sp="dog">강아지</button><button type="button" class="seg" data-sp="cat">고양이</button></div></div>' +
        '<div class="calc__row"><span class="calc__lbl">몸무게</span>' +
        '<div class="calc__w"><input type="number" data-calc-weight value="5" min="0.5" max="60" step="0.1" inputmode="decimal" aria-label="몸무게 kg"><b>kg</b></div></div>' +
        '<div class="calc__row"><span class="calc__lbl">활동량</span>' +
        '<select data-calc-activity aria-label="활동량"><option value="neut">중성화 성체</option><option value="active">활동적인 편</option><option value="low">노령 · 저활동</option><option value="puppy">성장기 (1세 미만)</option></select></div>' +
        '<div class="calc__out">' +
        '<div><span>하루 사료 권장량</span><b data-out-food>—</b><small data-out-food-range></small></div>' +
        '<div><span>간식 상한 (하루 열량 10%)</span><b data-out-treat>—</b><small data-out-treat-range></small></div>' +
        '<p data-out-note>수의사 상담을 함께 권장합니다. 실제 급여량은 사료 열량과 아이의 컨디션에 따라 달라집니다.</p>' +
        '</div></div>';
    }
    var ACT_LABEL = { low: '노령·저활동', neut: '중성화 성체', active: '활동적인 편', puppy: '성장기' };
    function calcUpdate(root) {
      if (!root) return;
      var seg = root.querySelector('[data-calc-species] .seg.is-on');
      var sp = seg ? seg.getAttribute('data-sp') : 'dog';
      var f = FEEDING[sp] || FEEDING.dog;
      if (!f) return;
      var wEl = root.querySelector('[data-calc-weight]');
      var kg = parseFloat((wEl && wEl.value) || '0');
      var foodEl = root.querySelector('[data-out-food]');
      var foodR = root.querySelector('[data-out-food-range]');
      var treatEl = root.querySelector('[data-out-treat]');
      var treatR = root.querySelector('[data-out-treat-range]');
      var noteEl = root.querySelector('[data-out-note]');
      if (!isFinite(kg) || kg <= 0) {
        if (foodEl) foodEl.textContent = '—';
        if (foodR) foodR.textContent = '';
        if (treatEl) treatEl.textContent = '—';
        if (treatR) treatR.textContent = '';
        if (noteEl) noteEl.textContent = '몸무게를 0.5kg 이상 입력해 주세요.';
        return;
      }
      kg = Math.max(0.5, Math.min(60, kg));
      var actEl = root.querySelector('[data-calc-activity]');
      var act = actEl ? actEl.value : 'neut';
      var factor = (f.factors && f.factors[act] != null) ? f.factors[act] : f.factors.neut;
      var rer = 70 * Math.pow(kg, 0.75);
      var mer = rer * factor;
      var food = mer / f.kcal;
      var treat = mer * 0.10 / f.kcal;
      var rng = function (v) { return Math.round(v * 0.9) + '–' + Math.round(v * 1.1); };
      if (foodEl) foodEl.textContent = Math.round(food) + 'g';
      if (foodR) foodR.textContent = rng(food) + 'g 범위';
      if (treatEl) treatEl.textContent = Math.max(1, Math.round(treat)) + 'g';
      if (treatR) treatR.textContent = rng(treat) + 'g 범위';
      if (noteEl) noteEl.textContent = f.name + ' ' + kg.toFixed(1) + 'kg · ' + (ACT_LABEL[act] || '') + ' 기준 · 사료 열량 ' + f.kcal + 'kcal/g 가정 · 수의사 상담을 권장합니다.';
    }
    function calcUpdateAll(scope) {
      $$('[data-calc]', scope || document).forEach(calcUpdate);
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-calc-species] .seg') : null;
      if (!b) return;
      var host = b.closest('[data-calc]');
      if (!host) return;
      $$('.seg', b.parentNode).forEach(function (s) { s.classList.toggle('is-on', s === b); });
      calcUpdate(host);
    });
    document.addEventListener('input', function (e) {
      var host = e.target.closest ? e.target.closest('[data-calc]') : null;
      if (host) calcUpdate(host);
    });
    document.addEventListener('change', function (e) {
      var host = e.target.closest ? e.target.closest('[data-calc]') : null;
      if (host) calcUpdate(host);
    });
    calcUpdateAll(document);

    /* ── 메인 : 산책 세트 전환 ────────────────────────────────────────────── */
    (function () {
      var root = $('#walkSet');
      if (!root) return;
      var fig = $('#walkFig'), photo = $('#walkPhoto'), num = $('#walkNum'), tag = $('#walkTag');
      var title = $('#walkTitle'), en = $('#walkEn'), desc = $('#walkDesc'), note = $('#walkNote');
      var items = $('#walkItems'), allBtn = $('#walkAll');
      var tabs = $$('.walktab', root);
      function paint(i, instant) {
        var w = WALKS[i]; if (!w) return;
        tabs.forEach(function (t) { t.classList.toggle('is-on', Number(t.getAttribute('data-walk')) === i); });
        var apply = function () {
          photo.src = imgSrc(w.photo);
          photo.alt = 'WALK ' + w.no + ' — ' + w.title + ' 산책 세트';
          if (num) num.textContent = w.no;
          if (tag) tag.textContent = 'WALK ' + w.no + ' — ' + w.en.toUpperCase();
          if (title) title.textContent = w.title;
          if (en) en.textContent = w.en;
          if (desc) desc.textContent = w.desc;
          if (note) note.textContent = w.note;
          if (items) items.innerHTML = w.items.map(walkItemHTML).join('');
          if (allBtn) allBtn.setAttribute('data-add-walk', String(i));
        };
        if (instant || !fig) { apply(); return; }
        fig.classList.add('is-swap');
        setTimeout(function () { apply(); requestAnimationFrame(function () { fig.classList.remove('is-swap'); }); }, 170);
      }
      tabs.forEach(function (t) {
        on(t, 'click', function () { paint(Number(t.getAttribute('data-walk'))); });
      });
      paint(0, true);
    })();

    /* ── 사이즈표 HTML 공통 ──────────────────────────────────────────────── */
    function tableHTML(labels, cols, rows, note) {
      var head = '<tr><th>구분</th>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
      var body = labels.map(function (l, r) {
        return '<tr><td>' + esc(l) + '</td>' + cols.map(function (c, ci) { return '<td>' + esc(rows[r] && rows[r][ci] != null ? rows[r][ci] : '') + '</td>'; }).join('') + '</tr>';
      }).join('');
      return '<table class="sz"><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' + (note ? '<p class="sz__note">' + note + '</p>' : '');
    }
    function feedingTableHTML(sp) {
      var f = FEEDING[sp] || FEEDING.dog;
      var head = '<tr><th>체중</th><th>하루 사료 권장량</th><th>간식 상한</th></tr>';
      var body = f.rows.map(function (r) {
        return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
      }).join('');
      return '<table class="sz"><thead>' + head + '</thead><tbody>' + body + '</tbody></table>';
    }
    function feedingTablesHTML() {
      return '<div class="sz__block"><h4>강아지 하루 급여량</h4>' + feedingTableHTML('dog') + '</div>' +
        '<div class="sz__block"><h4>고양이 하루 급여량</h4>' + feedingTableHTML('cat') + '</div>' +
        '<p class="sz__note">중성화 성체 기준 참고값입니다. 간식은 하루 필요 열량의 10%를 넘기지 않습니다.</p>';
    }
    function sizeTableHTML(p, type) {
      if (p && p.customTable) {
        var ct = p.customTable;
        return tableHTML(ct.labels, ct.cols, ct.rows, '단위 cm · 단면 실측 기준이며 제작 특성상 ±1~2cm 차이가 있을 수 있습니다.');
      }
      if (type === 'treat') return feedingTablesHTML();
      var base = SIZE_BASE[type] || SIZE_BASE.harness;
      if (!base) return '';
      var sizes = (p && p.sizes) ? p.sizes : base.cols;
      if (sizes.length === 1 && sizes[0] === 'ONE SIZE') {
        return tableHTML(base.labels, ['ONE SIZE'], base.rows.map(function (r, i) { return i === 0 ? r : []; }), 'FREE 사이즈(단일 사이즈)입니다.');
      }
      var useCols = base.cols.filter(function (c) { return sizes.indexOf(c) >= 0; });
      if (!useCols.length) useCols = base.cols.slice(-sizes.length);
      var idxs = useCols.map(function (c) { return base.cols.indexOf(c); });
      var rows = base.labels.map(function (l, r) {
        return idxs.map(function (ci) { return base.rows[r] ? base.rows[r][ci] : ''; });
      });
      return tableHTML(base.labels, useCols, rows,
        '단위 cm · 단면 실측 기준이며 제품 특성상 ±1~2cm 차이가 있을 수 있습니다. 몸무게는 참고값이며 체형에 따라 달라집니다.');
    }

    /* ── 상품 상세 ───────────────────────────────────────────────────────── */
    (function () {
      var info = $('#pdName');
      if (!info) return;
      var params = new URLSearchParams(location.search);
      var p = byNo(params.get('product_no')) || P[0];
      if (!p) return;
      var st = { ci: 0, size: (p.sizes.indexOf('M') >= 0 ? 'M' : p.sizes[0]), qty: 1, img: 0 };

      function badgeHTML(p) {
        return (p.badge || []).map(function (b) {
          return '<span class="bg bg--' + b.toLowerCase() + '">' + b + '</span>';
        }).join('');
      }
      function paintGallery() {
        var thumbs = $('#pdThumbs'), main = $('#pdImgMain');
        if (thumbs) {
          thumbs.innerHTML = p.imgs.map(function (im, i) {
            return '<button type="button" class="' + (i === st.img ? 'is-on' : '') + '" data-img="' + i + '" aria-label="' + esc(p.name) + ' 사진 ' + (i + 1) + '">' +
              '<img src="' + imgSrc(im) + '" alt="" width="74" height="92"></button>';
          }).join('');
        }
        if (main) main.src = imgSrc(p.imgs[st.img] || p.imgs[0]);
      }
      function paintSwatches() {
        var host = $('#pdSw'); if (!host) return;
        host.innerHTML = p.colors.map(function (c, i) {
          return '<button type="button" class="swatch' + (i === st.ci ? ' is-on' : '') + '" data-ci="' + i + '" aria-pressed="' + (i === st.ci) + '">' +
            '<i style="--c:' + c.hex + '"></i>' + esc(c.name) + '</button>';
        }).join('');
        var nm = $('#pdColorName'); if (nm) nm.textContent = p.colors[st.ci] ? p.colors[st.ci].name : '';
      }
      function paintSizes() {
        var host = $('#pdSizes'); if (!host) return;
        host.innerHTML = p.sizes.map(function (s) {
          return '<button type="button" class="sizechip' + (s === st.size ? ' is-on' : '') + '" data-size="' + esc(s) + '" aria-pressed="' + (s === st.size) + '">' + esc(sizeDisp(s)) + '</button>';
        }).join('');
      }
      function recalc() {
        var total = p.price * st.qty;
        var t = $('#pdTotal'); if (t) t.textContent = won(total);
        var q = $('#pdQty'); if (q) q.value = st.qty;
        var sel = $('#pdSelected');
        if (sel) {
          var c = p.colors[st.ci] || p.colors[0];
          sel.textContent = c.name + ' / ' + sizeDisp(st.size) + ' / ' + st.qty + '개';
        }
        var sn = $('#pdStickyName'); if (sn) sn.textContent = p.name;
        var sp = $('#pdStickyPrice'); if (sp) sp.textContent = won(total) + '원';
      }

      var szType = 'harness';
      var hasOwnTab = false;
      (function () {
        var tabsHost = $('#sizeTabs');
        if (tabsHost && (p.customTable || ['bag', 'leash', 'toy'].indexOf(p.sizeType) >= 0)) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sztab';
          b.setAttribute('data-sztype', 'custom');
          b.textContent = '이 상품';
          tabsHost.insertBefore(b, tabsHost.firstChild);
          hasOwnTab = true;
        }
      })();
      function paintSizeTabs() {
        var tabs = $$('#sizeTabs .sztab');
        tabs.forEach(function (t) {
          var ty = t.getAttribute('data-sztype');
          if (ty === 'custom') {
            t.hidden = !hasOwnTab;
            t.classList.toggle('is-on', szType === 'custom');
            return;
          }
          t.classList.toggle('is-on', ty === szType);
          t.hidden = !SIZE_BASE[ty] && ty !== 'treat';
        });
        var host = $('#sizeTableWrap');
        if (host) {
          if (szType === 'treat') {
            host.innerHTML = calcHTML() + '<div class="sz__block" style="margin-top:16px">' + feedingTablesHTML() + '</div>';
            calcUpdateAll(host);
          } else if (szType === 'custom') {
            host.innerHTML = sizeTableHTML(p, p.sizeType);
          } else {
            host.innerHTML = sizeTableHTML(p, szType);
          }
        }
      }
      function openSizeModal(type) {
        var modal = $('#sizeModal'); if (!modal) return;
        if (type) szType = type;
        else if (p.sizeType === 'treat') szType = 'treat';
        else if (hasOwnTab) szType = 'custom';
        else szType = SIZE_BASE[p.sizeType] ? p.sizeType : 'harness';
        paintSizeTabs();
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        lockScroll();
      }
      function closeSizeModal() {
        var modal = $('#sizeModal'); if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        lockScroll();
      }

      function paintDetail() {
        document.title = p.name + ' — 포우즈 PAWS';
        var set = function (sel, txt) { var el = $(sel); if (el) el.textContent = txt; };
        var setHTML = function (sel, html) { var el = $(sel); if (el) el.innerHTML = html; };
        set('#pdCat', p.cat.toUpperCase() + ' — ' + p.code);
        set('#pdName', p.name);
        set('#pdEn', p.en);
        setHTML('#pdPrice', '<b>' + won(p.price) + '</b>원<em>적립 ' + won(Math.round(p.price * 0.01)) + '원 · 3만원 이상 무료배송</em>');
        setHTML('#pdBadges', badgeHTML(p));
        var stock = $('#pdStock');
        if (stock) { stock.textContent = p.stockNote || ''; stock.hidden = !p.stockNote; }
        set('#pdSum', p.summary);
        set('#pdFabric', p.fabric);
        set('#pdFit', p.fit);
        set('#pdModel', p.model);
        set('#pdCare', p.care);
        set('#pdCrumbCat', p.cat);
        set('#pdCrumbName', p.name);
        set('#pdOptLbl', p.optLabel || '컬러');
        set('#pdSizeLbl', p.sizeLabel || '사이즈');
        var sizeBtn = $('#sizeBtn');
        if (sizeBtn) sizeBtn.textContent = p.sizeType === 'treat' ? '급여량 가이드 ＋' : (p.sizeType === 'free' && p.sizes.length === 1 ? '상세 규격 ＋' : '사이즈 가이드 ＋');
        var crumbCat = $('#pdCrumbCatLink');
        if (crumbCat) {
          var c = CATS.filter(function (x) { return x.key === (p.catKeys && p.catKeys[0]); })[0];
          if (c) crumbCat.href = (PREVIEW ? 'list.html' : '/product/list.html') + '?cate_no=' + c.cate;
        }
        paintGallery(); paintSwatches(); paintSizes(); recalc();

        // 사이즈표 (아코디언 안)
        var wrap = $('#pdSizeTableWrap');
        if (wrap) wrap.innerHTML = sizeTableHTML(p, p.sizeType);

        // 이 상품이 들어간 산책 세트
        var walk = null, walkIdx = -1;
        WALKS.forEach(function (w, i) {
          w.items.forEach(function (it) { if (it.no === p.no && !walk) { walk = w; walkIdx = i; } });
        });
        var walkBox = $('#pdLook');
        if (walkBox) {
          if (walk) {
            walkBox.hidden = false;
            var wt = $('#pdLookTitle');
            if (wt) wt.textContent = 'WALK ' + walk.no + ' — ' + walk.title;
            var wl = $('#pdLookLink');
            if (wl) wl.href = (PREVIEW ? 'index.html' : '/index.html') + '#walk';
          } else walkBox.hidden = true;
        }

        // 관련 상품 (같은 카테고리 우선 4개)
        var rel = $('#pdRel');
        if (rel) {
          var others = P.filter(function (x) { return x.no !== p.no; });
          var pcats = p.catKeys || [];
          var same = others.filter(function (x) { return (x.catKeys || []).some(function (k) { return pcats.indexOf(k) >= 0; }); });
          var rest = others.filter(function (x) { return same.indexOf(x) < 0; });
          var pick = same.concat(rest).slice(0, 4);
          rel.innerHTML = pick.map(function (x, i) { return cardHTML(x, i); }).join('');
        }
      }

      /* 카드 HTML (관련 상품용) */
      function cardHTML(x, i) {
        var dots = x.colors.map(function (c, ci) {
          return '<button type="button" class="card__dot' + (ci === 0 ? ' is-on' : '') + '" data-no="' + x.no + '" data-ci="' + ci + '" style="--c:' + c.hex + '" aria-label="' + esc(c.name) + '" aria-pressed="' + (ci === 0) + '"></button>';
        }).join('');
        var badges = (x.badge || []).map(function (b) { return '<span class="bg bg--' + b.toLowerCase() + '">' + b + '</span>'; }).join('');
        return '<li class="card" data-no="' + x.no + '" data-cat="' + esc((x.catKeys || [])[0] || '') + '" data-cats="' + esc((x.catKeys || []).join(' ')) + '" data-price="' + x.price + '" data-idx="' + i + '">' +
          '<div class="card__fig">' +
          '<a class="card__link" href="' + detailHref(x.no) + '" aria-label="' + esc(x.name) + '">' +
          '<img class="card__img" src="' + imgSrc(x.imgs[0]) + '" alt="' + esc(x.name) + '" width="800" height="1000" loading="lazy"></a>' +
          (badges ? '<div class="card__badges">' + badges + '</div>' : '') +
          '<div class="card__sw" role="group" aria-label="' + esc(x.optLabel || '컬러') + '">' + dots + '</div>' +
          '<button type="button" class="card__quick" data-add="' + x.no + '" data-ci="0" aria-label="' + esc(x.name) + ' 장바구니 담기">담기</button>' +
          '</div>' +
          '<div class="card__meta">' +
          '<span class="card__cat">' + esc(x.cat) + '</span>' +
          '<a class="card__name" href="' + detailHref(x.no) + '">' + esc(x.name) + '</a>' +
          '<p class="card__price"><b>' + won(x.price) + '</b>원</p>' +
          '<p class="card__col">' + esc(x.colors[0].name) + '</p>' +
          '</div></li>';
      }

      on($('#pdThumbs'), 'click', function (e) {
        var b = e.target.closest('[data-img]'); if (!b) return;
        st.img = parseInt(b.getAttribute('data-img'), 10) || 0;
        paintGallery();
      });
      on($('#pdSw'), 'click', function (e) {
        var b = e.target.closest('.swatch'); if (!b) return;
        st.ci = parseInt(b.getAttribute('data-ci'), 10) || 0;
        var c = p.colors[st.ci];
        if (c) st.img = Math.max(0, p.imgs.indexOf(c.img));
        paintSwatches(); paintGallery(); recalc();
      });
      on($('#pdSizes'), 'click', function (e) {
        var b = e.target.closest('.sizechip'); if (!b || b.classList.contains('is-out')) return;
        st.size = b.getAttribute('data-size');
        paintSizes(); recalc();
      });
      $$('.pdp__qtyrow [data-step]').forEach(function (b) {
        on(b, 'click', function () {
          st.qty = Math.max(1, Math.min(99, st.qty + parseInt(b.getAttribute('data-step'), 10)));
          recalc();
        });
      });
      on($('#pdpForm'), 'submit', function (e) {
        e.preventDefault();
        addToBag(p.no, { ci: st.ci, size: st.size, qty: st.qty });
        openBag();
        toast('장바구니에 담았습니다');
      });
      on($('#pdBuy'), 'click', function (e) {
        e.preventDefault();
        addToBag(p.no, { ci: st.ci, size: st.size, qty: st.qty });
        if (PREVIEW) toast('미리보기에서는 주문서로 넘어가지 않습니다');
        else location.href = '/order/orderform.html';
      });
      on($('#pbBuy'), 'click', function () {
        addToBag(p.no, { ci: st.ci, size: st.size, qty: st.qty });
        openBag();
        toast('장바구니에 담았습니다');
      });

      /* 사이즈 · 급여량 가이드 모달 */
      on($('#sizeBtn'), 'click', function () { openSizeModal(); });
      on($('#sizeModalClose'), 'click', closeSizeModal);
      on($('#sizeModal .modal__dim'), 'click', closeSizeModal);
      on($('#sizeTabs'), 'click', function (e) {
        var t = e.target.closest('.sztab'); if (!t || t.hidden) return;
        szType = t.getAttribute('data-sztype');
        paintSizeTabs();
      });

      /* 아코디언 (상세·브랜드 FAQ 공용) */
      function bindAcc(scope) {
        $$('.acc__item', scope).forEach(function (item) {
          var btn = $('.acc__btn', item), panel = $('.acc__panel', item);
          if (!btn || !panel) return;
          if (btn.getAttribute('data-acc') === '1') return;
          btn.setAttribute('data-acc', '1');
          on(btn, 'click', function () {
            var open = item.classList.contains('on');
            $$('.acc__item', scope).forEach(function (x) {
              x.classList.remove('on');
              var pp = $('.acc__panel', x); if (pp) pp.style.height = '0px';
            });
            if (!open) { item.classList.add('on'); panel.style.height = panel.scrollHeight + 'px'; }
          });
        });
      }
      bindAcc(document);

      paintDetail();

      // 첫 아코디언(성분·규격)은 열어 둡니다
      var firstAcc = $('#pdAcc .acc__item');
      if (firstAcc) {
        var fb = $('.acc__btn', firstAcc), fp = $('.acc__panel', firstAcc);
        if (fb && fp) { firstAcc.classList.add('on'); fp.style.height = fp.scrollHeight + 'px'; }
      }
    })();

    /* ── 가이드 페이지 (guide.html) ──────────────────────────────────────── */
    (function () {
      var gTabs = $('#guideSizeTabs');
      var gWrap = $('#guideSizeTable');
      if (gTabs && gWrap) {
        function paintGuideTable(key) {
          var base = SIZE_BASE[key]; if (!base) return;
          gWrap.innerHTML = sizeTableHTML({ sizes: base.cols }, key);
        }
        on(gTabs, 'click', function (e) {
          var t = e.target.closest('.tab'); if (!t) return;
          $$('.tab', gTabs).forEach(function (x) { x.classList.toggle('is-on', x === t); });
          paintGuideTable(t.getAttribute('data-gtype'));
        });
        paintGuideTable('harness');
      }
      var fTabs = $('#feedTabs');
      var fWrap = $('#feedTable');
      if (fTabs && fWrap) {
        on(fTabs, 'click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          $$('button', fTabs).forEach(function (x) { x.classList.toggle('is-on', x === b); });
          fWrap.innerHTML = feedingTableHTML(b.getAttribute('data-fsp'));
        });
        fWrap.innerHTML = feedingTableHTML('dog');
      }
    })();

    /* ── 장바구니 페이지 ─────────────────────────────────────────────────── */
    function renderBasketPage(sub, ship) {
      var host = $('#basketList'); if (!host) return;
      var empty = $('#basketEmpty'), tableWrap = $('#basketTable'), sumWrap = $('#basketSummary');
      if (!bag.length) {
        host.innerHTML = '';
        if (empty) empty.hidden = false;
        if (tableWrap) tableWrap.hidden = true;
        if (sumWrap) sumWrap.hidden = true;
        return;
      }
      if (empty) empty.hidden = true;
      if (tableWrap) tableWrap.hidden = false;
      if (sumWrap) sumWrap.hidden = false;
      host.innerHTML = bag.map(function (it) {
        var p = byNo(it.no); if (!p) return '';
        var color = p.colors[it.ci] || p.colors[0];
        return '<li class="bagrow" data-k="' + it.no + '|' + it.ci + '|' + esc(it.size) + '">' +
          '<a class="bagrow__fig" href="' + detailHref(p.no) + '"><img src="' + imgSrc(color.img) + '" alt="' + esc(p.name) + '" width="92" height="115"></a>' +
          '<div><a class="bagrow__name" href="' + detailHref(p.no) + '">' + esc(p.name) + '</a>' +
          '<p class="bagrow__opt">' + esc(color.name) + ' · ' + esc(sizeDisp(it.size)) + '</p>' +
          '<div class="bagrow__ctrl"><div class="stepper"><button type="button" data-bag-step="-1" aria-label="수량 줄이기">−</button>' +
          '<input type="text" value="' + it.qty + '" readonly aria-label="수량"><button type="button" data-bag-step="1" aria-label="수량 늘리기">+</button></div>' +
          '<span class="bagrow__price">' + won(p.price * it.qty) + '원</span>' +
          '<button type="button" class="bagrow__rm" data-bag-rm>삭제</button></div></div>' +
          '<span class="bagrow__price bagrow__price--d">' + won(p.price * it.qty) + '원</span>' +
          '</li>';
      }).join('');
      var g = $('#bsGoods'), s = $('#bsShip'), t = $('#bsTotal');
      if (g) g.textContent = won(sub) + '원';
      if (s) s.textContent = ship ? won(ship) + '원' : '무료';
      if (t) t.textContent = won(sub + ship) + '원';
    }
    on($('#bsOrder'), 'click', function (e) {
      e.preventDefault();
      if (!bag.length) { toast('장바구니가 비어 있습니다'); return; }
      if (PREVIEW) toast('미리보기에서는 주문서로 넘어가지 않습니다');
      else location.href = '/order/orderform.html';
    });

    /* 초기 렌더 */
    updateBagUI();

    /* ── ?edit=1 미리보기 인라인 편집 ─────────────────────────────────────── */
    (function () {
      var isEdit = /[?&]edit=1/.test(location.search);
      if (!isEdit) return;
      var KEY = 'paws-edit:' + location.pathname;
      var store = {};
      try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { store = {}; }

      function applyImgs() {
        $$('img[data-edit-img]').forEach(function (img) {
          var k = 'img:' + img.getAttribute('data-edit-img');
          if (store[k]) img.src = store[k];
        });
      }
      function enableImgs() {
        $$('img[data-edit-img]').forEach(function (img) {
          if (img.getAttribute('data-edit-btn') === '1') return;
          img.setAttribute('data-edit-btn', '1');
          var btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'imgbtn'; btn.textContent = '사진 바꾸기';
          var input = document.createElement('input');
          input.type = 'file'; input.accept = 'image/*'; input.style.display = 'none';
          img.parentNode.appendChild(btn);
          img.parentNode.appendChild(input);
          on(btn, 'click', function (e) { e.preventDefault(); input.click(); });
          on(input, 'change', function () {
            var f = input.files && input.files[0]; if (!f) return;
            var fr = new FileReader();
            fr.onload = function () {
              var im = new Image();
              im.onload = function () {
                var max = 1200, sc = Math.min(1, max / Math.max(im.width, im.height));
                var cv = document.createElement('canvas');
                cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
                cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
                var data = cv.toDataURL('image/jpeg', 0.82);
                img.src = data;
                store['img:' + img.getAttribute('data-edit-img')] = data;
                try { localStorage.setItem(KEY, JSON.stringify(store)); toast('사진이 바뀌었습니다 (이 브라우저에만 저장)'); }
                catch (err) { toast('용량이 커서 이번 화면에만 적용됩니다'); }
              };
              im.src = fr.result;
            };
            fr.readAsDataURL(f);
            input.value = '';
          });
        });
      }
      function apply() {
        $$('[data-edit]').forEach(function (el) {
          var k = el.getAttribute('data-edit');
          if (store[k] != null) {
            if (el.innerHTML.indexOf('<br') >= 0) el.innerHTML = store[k];
            else el.textContent = store[k];
          }
        });
        applyImgs();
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
        enableImgs();
      }
      var note = $('#editnote');
      if (note) {
        note.classList.add('on');
        on($('[data-edit-start]', note), 'click', function () { note.classList.remove('on'); enable(); });
      } else enable();
      apply();
      on($('[data-edit-reset]'), 'click', function () {
        try { localStorage.removeItem(KEY); } catch (err) { }
        location.href = location.pathname;
      });
      on($('[data-edit-close]'), 'click', function () {
        document.documentElement.classList.remove('is-edit');
        location.href = location.pathname;
      });
    })();

    /* ── 미리보기 : 카페24 안쪽 링크는 안내만 ─────────────────────────────── */
    if (PREVIEW) {
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (/^\/(product|order|member|myshop|board|shopinfo)\//.test(href) && !/detail\.html/.test(href) && !/list\.html/.test(href)) {
          e.preventDefault();
          toast('미리보기에서는 카페24 안쪽 페이지로 이동하지 않습니다');
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
