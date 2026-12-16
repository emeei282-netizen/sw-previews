/* ============================================================================
   ONHWA (온화) 스킨 스크립트
   · 쇼룸 선반 : 병을 누르면 들어 올려지고, 돌아가면 보던 자리에서 다시 시작
   · 모바일 선반 밀기(스와이프) / 스크롤하면 제형·성분 섹션이 따라옴
   · 모바일 메뉴 · 검색 레이어
   · 상품 상세(탭·수량) / 장바구니(수량·합계) / 브랜드(FAQ)
   · ?edit=1 을 붙이면 화면에서 직접 글자·이미지·색·상품을 고치는 편집 모드
   ============================================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var isMobile = function () { return window.matchMedia('(max-width:900px)').matches; };
  var won = function (n) { return Number(n || 0).toLocaleString('ko-KR'); };

  /* 카페24 스마트디자인은 스크립트를 head 에서 불러오므로 DOM 준비 후 실행합니다. */
  function boot() {

  /* ── 토스트 ─────────────────────────────────────────────────────────────── */
  var toastEl = document.getElementById('toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  /* ── 레이어 (모바일 메뉴 · 검색) ─────────────────────────────────────────── */
  function openLayer(id) {
    var el = document.getElementById('layer-' + id);
    if (!el) return;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    var input = $('input', el);
    if (input && id === 'search') setTimeout(function () { input.focus(); }, 260);
  }
  function closeLayers() {
    $$('.layer').forEach(function (l) { l.classList.remove('is-open'); l.setAttribute('aria-hidden', 'true'); });
  }
  $$('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLayer(btn.getAttribute('data-open'));
      btn.setAttribute('aria-expanded', 'true');
    });
  });
  $$('[data-close]').forEach(function (btn) { btn.addEventListener('click', closeLayers); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLayers(); });

  /* ── 서브페이지 헤더 톤 ─────────────────────────────────────────────────── */
  (function () {
    var hdrEl = document.getElementById('hdr');
    if (!hdrEl) return;
    if (!document.getElementById('stage')) hdrEl.classList.add('solid');
  })();

  /* ── 스크롤 등장 ────────────────────────────────────────────────────────── */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ══════════════════════════════════════════════════════════════════════════
     쇼룸 (메인에만 있음)
     ══════════════════════════════════════════════════════════════════════════ */
  var stage = document.getElementById('stage');
  if (stage) (function () {

    var row = document.getElementById('shelfRow');
    var wallImg = $('.stage-wall img');
    var panel = document.getElementById('panel');
    var hdr = document.getElementById('hdr');
    var marquee = document.getElementById('marquee');
    var items = $$('.item', row);

    var state = { active: null, size: {}, rowX: 0, rowY: 0, userX: 0 };
    var progress = 0;

    function maxOffset() { return Math.min(0, -(row.scrollWidth - stage.clientWidth)); }
    function clampX(x) { return Math.max(maxOffset(), Math.min(0, x)); }

    function currentDrift() {
      var t = Math.min(1, progress / 0.6);
      if (isMobile()) return clampX(state.userX + maxOffset() * 0.72 * t);
      return 0;
    }

    /* ── 패널·상세에 선택한 병 정보 채우기 ─────────────────────────── */
    function renderPanel(li) {
      var d = li.dataset;
      document.getElementById('pNo').textContent = d.no || '01';
      var nameEl = document.getElementById('pName');
      nameEl.textContent = d.name || '';
      nameEl.setAttribute('href', d.link || ('detail.html?product_no=' + (d.pno || '')));
      document.getElementById('pEn').textContent = (d.en || '');
      document.getElementById('pPrice').textContent = won(d.price);
      document.getElementById('pVol').textContent = d.vol || '';
      document.getElementById('pNote').textContent = d.note || '';

      var sizes = (d.sizes || '').split(',').filter(Boolean);
      var out = (d.out || '').split(',').filter(Boolean);
      var box = document.getElementById('pSizes');
      box.innerHTML = sizes.map(function (s) {
        var isOut = out.indexOf(s) > -1;
        var on = state.size[d.id] === s;
        return '<button type="button" class="sz' + (isOut ? ' out' : '') + (on ? ' on' : '') + '"' +
          ' data-size="' + s + '"' + (isOut ? ' disabled' : '') + ' aria-pressed="' + on + '">' + s + '</button>';
      }).join('');

      var pnoInput = document.getElementById('pProductNo');
      if (pnoInput) pnoInput.value = d.pno || '';

      /* 아래 제형·성분 섹션도 같은 상품으로 */
      var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v || ''; };
      set('dNo', d.no); set('dNo2', d.no);
      set('dName', d.name); set('dEn', d.en); set('dDesc', d.desc);
      set('dForm', d.form); set('dVol', d.vol); set('dKey', d.keying); set('dHow', d.how);
      var img = document.getElementById('dImg');
      if (img) { img.src = d.img; img.alt = d.name || ''; }
      var zoom = document.getElementById('dZoom');
      if (zoom) { zoom.src = d.zoom || d.img; zoom.alt = (d.name || '') + ' 제형'; }
    }

    /* ── 선반 줄 위치 ───────────────────────────────────────────────── */
    function applyRow() {
      var active = null;
      if (state.active) {
        items.forEach(function (x) { if (Number(x.dataset.id) === Number(state.active)) active = x; });
      }
      if (active) {
        var cx = active.offsetLeft + active.offsetWidth / 2;
        var target = isMobile() ? window.innerWidth * 0.5 : window.innerWidth * 0.63;
        state.rowX = clampX(target - cx);
        state.rowY = 0;
      } else {
        state.rowX = currentDrift();
        state.rowY = -progress * 18;
      }
      row.style.transform = 'translate3d(' + state.rowX.toFixed(1) + 'px,' + state.rowY.toFixed(1) + 'px,0)';
    }

    /* 방금 열린 병이 그대로 두 번 눌린 경우(더블탭) : 켜졌다 꺼지는 깜빡임을 막습니다 */
    var lastPick = { id: null, t: 0 };
    var REPEAT_GUARD = 360;

    function selectItem(li) {
      state.active = Number(li.dataset.id);
      lastPick.id = state.active;
      lastPick.t = Date.now();
      stage.classList.add('focus');
      panel.setAttribute('aria-hidden', 'false');
      items.forEach(function (x) { x.classList.toggle('is-active', x === li); });
      renderPanel(li);
      requestAnimationFrame(applyRow);
    }

    /* 돌아가기 : 누른 병이 있던 자리에서 다시 시작 */
    function clearFocus() {
      if (!state.active) return;
      lastPick.id = null;
      var t = Math.min(1, progress / 0.6);
      var drift = isMobile() ? maxOffset() * 0.72 * t : 0;
      state.userX = clampX(state.rowX) - drift;
      state.active = null;
      stage.classList.remove('focus');
      panel.setAttribute('aria-hidden', 'true');
      items.forEach(function (li) { li.classList.remove('is-active'); });
      applyRow();
    }

    items.forEach(function (li) {
      $('.item-btn', li).addEventListener('click', function () {
        var id = Number(li.dataset.id);
        if (state.active !== id) { selectItem(li); return; }
        /* 이미 열린 병을 다시 누름 → 쇼룸으로 복귀. 단 열리자마자 눌린 두 번째 탭은 무시 */
        if (lastPick.id === id && Date.now() - lastPick.t < REPEAT_GUARD) return;
        clearFocus();
      });
    });

    var back = document.getElementById('pBack');
    if (back) back.addEventListener('click', clearFocus);

    stage.addEventListener('click', function (e) {
      if (!state.active) return;
      if (e.target.closest('.item') || e.target.closest('.panel')) return;
      clearFocus();
    });

    var sizeBox = document.getElementById('pSizes');
    if (sizeBox) sizeBox.addEventListener('click', function (e) {
      var b = e.target.closest('.sz');
      if (!b || b.disabled) return;
      state.size[state.active] = b.dataset.size;
      $$('.sz', sizeBox).forEach(function (x) {
        x.classList.toggle('on', x === b);
        x.setAttribute('aria-pressed', x === b);
      });
    });

    /* 장바구니 담기 — 실제 카페24 장바구니로 전송 */
    var pForm = document.getElementById('pForm');
    if (pForm) pForm.addEventListener('submit', function (e) {
      var pno = document.getElementById('pProductNo').value;
      if (!pno) { e.preventDefault(); toast('상품 정보를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요'); return; }
      if (!state.size[state.active]) { e.preventDefault(); toast('용량을 먼저 골라 주세요'); return; }
    });

    var scrollBtn = document.getElementById('pScroll');
    if (scrollBtn) scrollBtn.addEventListener('click', function () {
      var target = document.getElementById('detail');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* ── 모바일 선반 밀기 ───────────────────────────────────────────── */
    (function () {
      var sx = 0, sy = 0, base = 0, dragging = false, decided = false, moved = false;

      row.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' || state.active) return;
        sx = e.clientX; sy = e.clientY; base = state.rowX;
        dragging = false; decided = false; moved = false;
      }, { passive: true });

      row.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse' || state.active) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!decided) {
          if (Math.abs(dx) < 6) return;
          decided = true;
          if (Math.abs(dx) > Math.abs(dy)) { dragging = true; row.classList.add('dragging'); }
        }
        if (!dragging) return;
        moved = true;
        state.rowX = clampX(base + dx);
        state.userX = state.rowX - (isMobile() ? maxOffset() * 0.55 * progress : 0);
        row.style.transform = 'translate3d(' + state.rowX.toFixed(1) + 'px,' + state.rowY.toFixed(1) + 'px,0)';
      }, { passive: true });

      window.addEventListener('pointerup', function () {
        if (!dragging) return;
        row.classList.remove('dragging');
        state.userX = clampX(state.rowX - (isMobile() ? maxOffset() * 0.55 * progress : 0));
        dragging = false;
      }, { passive: true });

      row.addEventListener('click', function (e) {
        if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
      }, true);
    })();

    /* ── 스크롤 인터랙션 ────────────────────────────────────────────── */
    var parEls = $$('[data-par]');
    var ticking = false;

    function frame() {
      ticking = false;
      var y = window.scrollY;
      var H = stage.offsetHeight || window.innerHeight;
      progress = Math.min(1, Math.max(0, y / H));

      if (wallImg) wallImg.style.transform = 'scale(' + (1.03 + progress * 0.06) + ') translateY(' + (progress * -1.2) + '%)';
      if (!state.active) applyRow();
      if (hdr) hdr.classList.toggle('solid', y > 24 && !hdr.classList.contains('on-dark'));

      if (marquee) {
        var off = -(y * 0.14) % 620;
        marquee.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0)';
      }

      parEls.forEach(function (el) {
        var inner = $('.d-main-in img', el) || $('.thumb-in img', el) || el;
        var r = el.getBoundingClientRect();
        if (r.bottom < -160 || r.top > window.innerHeight + 160) return;
        var c = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        var d = parseFloat(el.dataset.par) || 0;
        inner.style.transform = 'translate3d(0,' + (c * d * 200).toFixed(1) + 'px,0)';
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', onScroll, { passive: true });

    /* 리추얼(짙은 띠) 구간에서 헤더 톤 반전 */
    var ritual = document.querySelector('.ritual');
    if (ritual && 'IntersectionObserver' in window && hdr) {
      var darkIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          hdr.classList.toggle('on-dark', en.isIntersecting);
          if (!en.isIntersecting) hdr.classList.toggle('solid', window.scrollY > 24);
        });
      }, { rootMargin: '-28% 0px -52% 0px' });
      darkIO.observe(ritual);
    }

    /* 키보드 : ← → 로 병 옮기기, Esc 로 돌아가기 */
    document.addEventListener('keydown', function (e) {
      if (!state.active) return;
      if (e.key === 'Escape') { clearFocus(); return; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var idx = items.findIndex(function (x) { return Number(x.dataset.id) === Number(state.active); });
        var next = idx + (e.key === 'ArrowRight' ? 1 : -1);
        if (next >= 0 && next < items.length) { e.preventDefault(); selectItem(items[next]); }
      }
    });

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { applyRow(); frame(); }, 160);
    });

    applyRow();
    frame();
  })();

  /* ══════════════════════════════════════════════════════════════════════════
     스토어 필터 (미리보기에서만 카드가 data-cat 을 가집니다)
     ══════════════════════════════════════════════════════════════════════════ */
  var filters = document.getElementById('filters');
  if (filters) filters.addEventListener('click', function (e) {
    var btn = e.target.closest('.f');
    if (!btn || !btn.dataset.cat) return;
    e.preventDefault();
    $$('.f', filters).forEach(function (b) { b.classList.toggle('on', b === btn); });
    var cat = btn.dataset.cat;
    $$('.card').forEach(function (card) {
      card.classList.toggle('hide', !(cat === 'all' || card.dataset.cat === cat));
    });
  });

  /* ══════════════════════════════════════════════════════════════════════════
     상품 상세
     ══════════════════════════════════════════════════════════════════════════ */
  if (document.querySelector('.pdp')) (function () {
    var optTable = $('.pdp__opts');
    if (optTable && !$('select, input[type=radio], input[type=checkbox]', optTable)) optTable.style.display = 'none';

    var bigImg = $('[data-stage]');
    $$('[data-thumb]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!bigImg) return;
        bigImg.src = btn.getAttribute('data-thumb');
        $$('[data-thumb]').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      });
    });

    var qtyBox = $('[data-qty]');
    var totalEl = $('[data-total]');
    var unit = 0;
    if (totalEl) unit = parseInt(String(totalEl.textContent).replace(/[^0-9]/g, ''), 10) || 0;
    function recalc(q) { if (totalEl) totalEl.textContent = won(unit * q) + '원'; }
    if (qtyBox) {
      var qin = $('[data-qty-input]', qtyBox);
      $$('[data-qty-step]', qtyBox).forEach(function (b) {
        b.addEventListener('click', function () {
          var v = parseInt(qin.value, 10) || 1;
          v += parseInt(b.getAttribute('data-qty-step'), 10);
          if (v < 1) v = 1; if (v > 99) v = 99;
          qin.value = v; recalc(v);
        });
      });
      qin.addEventListener('change', function () {
        var v = parseInt(qin.value, 10) || 1;
        if (v < 1) v = 1; if (v > 99) v = 99;
        qin.value = v; recalc(v);
      });
      recalc(parseInt(qin.value, 10) || 1);
    }

    var tabs = $$('.pdp__tabs [data-tab]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) {
          var on = x === t;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-selected', on);
        });
        $$('.pdp__panel').forEach(function (p) {
          p.classList.toggle('is-active', p.getAttribute('data-panel') === t.getAttribute('data-tab'));
        });
      });
    });

    var form = document.getElementById('pdpForm');
    if (form) form.addEventListener('submit', function (e) {
      var need = $$('select', form).filter(function (s) { return s.required || s.getAttribute('data-required'); });
      for (var i = 0; i < need.length; i++) {
        if (!need[i].value) { e.preventDefault(); toast('옵션을 선택해 주세요'); need[i].focus(); return; }
      }
    });
  })();

  /* ══════════════════════════════════════════════════════════════════════════
     장바구니
     ══════════════════════════════════════════════════════════════════════════ */
  if (document.querySelector('.bag')) (function () {
    function priceOf(li) {
      var el = $('[data-price]', li);
      return el ? parseInt(String(el.getAttribute('data-price')).replace(/[^0-9]/g, ''), 10) || 0 : 0;
    }
    function qtyOf(li) {
      var q = $('[data-qty-input]', li);
      return q ? (parseInt(q.value, 10) || 1) : 1;
    }
    function calc() {
      var sum = 0, count = 0;
      $$('.bag__item').forEach(function (li) {
        var cb = $('[data-check]', li);
        if (cb && !cb.checked) return;
        sum += priceOf(li) * qtyOf(li);
        count += 1;
      });
      var sp = $('[data-sum-price]'), st = $('[data-sum-total]'), cEl = $('[data-count]');
      if (sp) sp.textContent = won(sum) + '원';
      if (st) st.textContent = won(sum) + '원';
      if (cEl) cEl.textContent = count;
    }
    $$('.bag__item [data-qty]').forEach(function (box) {
      var qin = $('[data-qty-input]', box);
      $$('[data-qty-step]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var v = parseInt(qin.value, 10) || 1;
          v += parseInt(b.getAttribute('data-qty-step'), 10);
          if (v < 1) v = 1; if (v > 99) v = 99;
          qin.value = v; calc();
        });
      });
      qin.addEventListener('change', function () {
        var v = parseInt(qin.value, 10) || 1;
        if (v < 1) v = 1; if (v > 99) v = 99;
        qin.value = v; calc();
      });
    });
    $$('[data-check], [data-check-all]').forEach(function (c) {
      c.addEventListener('change', function () {
        if (c.hasAttribute('data-check-all')) $$('[data-check]').forEach(function (x) { x.checked = c.checked; });
        calc();
      });
    });
    $$('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var li = b.closest('.bag__item');
        if (!li) return;
        li.style.display = 'none';
        var cb = $('[data-check]', li);
        if (cb) cb.checked = false;
        calc();
        toast('장바구니에서 뺐습니다');
      });
    });
    calc();
  })();

  /* ── 브랜드 소개 FAQ ────────────────────────────────────────────────────── */
  $$('.faq__q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq__item');
      if (item) item.classList.toggle('open');
    });
  });

  /* ══════════════════════════════════════════════════════════════════════════
     ?edit=1  직접 수정 모드
       · 글자 : 표시된 곳을 눌러 바로 고칩니다
       · 이미지 : 눌러서 주소를 바꿉니다
       · 색 : 아래 막대에서 배경·글자·포인트 색을 고릅니다
       · 상품 : JSON 으로 이름·가격·용량을 한 번에 바꿉니다
       · 저장 : 이 브라우저(localStorage)에 남겨 다시 열어도 유지됩니다
     ══════════════════════════════════════════════════════════════════════════ */
  var EDIT_KEY = 'onhwa-edit-v1';
  var isEdit = /[?&]edit=1(&|$)/.test(location.search);

  function readProducts() {
    return $$('.item').map(function (li, i) {
      var d = li.dataset;
      return {
        no: d.no || '', name: d.name || '', en: d.en || '', vol: d.vol || '',
        price: Number(d.price || 0), sizes: d.sizes || '', out: d.out || '',
        form: d.form || '', keying: d.keying || '', how: d.how || '',
        note: d.note || '', pno: d.pno || '', img: d.img || ''
      };
    });
  }

  function applyProducts(list) {
    if (!Array.isArray(list)) return;
    $$('.item').forEach(function (li, i) {
      var p = list[i];
      if (!p) return;
      var map = { no: 'no', name: 'name', en: 'en', vol: 'vol', price: 'price', sizes: 'sizes',
                  out: 'out', form: 'form', keying: 'keying', how: 'how', note: 'note', pno: 'pno', img: 'img' };
      Object.keys(map).forEach(function (k) {
        if (p[k] === undefined) return;
        li.dataset[k] = p[k];
      });
      var im = $('.item-btn img', li);
      if (im && p.img) im.src = p.img;
      var tag = $('.item-tag', li);
      if (tag) tag.innerHTML = '<em>' + (p.no || '') + '</em>' + (p.tag || p.name || '');
    });
  }

  function collect() {
    var texts = {}, images = {};
    $$('[data-edit-t]').forEach(function (el) { texts[el.getAttribute('data-edit-t')] = el.textContent; });
    $$('[data-edit-img]').forEach(function (el) { images[el.getAttribute('data-edit-img')] = el.getAttribute('src'); });
    var cs = getComputedStyle(document.documentElement);
    return {
      v: 1,
      colors: {
        paper: cs.getPropertyValue('--paper').trim(),
        ink: cs.getPropertyValue('--ink').trim(),
        moss: cs.getPropertyValue('--moss').trim()
      },
      texts: texts,
      images: images,
      products: readProducts()
    };
  }

  function apply(data) {
    if (!data) return;
    try {
      if (data.colors) Object.keys(data.colors).forEach(function (k) {
        if (data.colors[k]) document.documentElement.style.setProperty('--' + k, data.colors[k]);
      });
      if (data.texts) Object.keys(data.texts).forEach(function (k) {
        var el = document.querySelector('[data-edit-t="' + k + '"]');
        if (el) el.textContent = data.texts[k];
      });
      if (data.images) Object.keys(data.images).forEach(function (k) {
        var el = document.querySelector('[data-edit-img="' + k + '"]');
        if (el && data.images[k]) el.setAttribute('src', data.images[k]);
      });
      if (data.products) applyProducts(data.products);
    } catch (err) { /* 저장값이 깨졌으면 무시하고 기본값으로 */ }
  }

  /* 저장값은 ?edit=1 로 열었을 때만 다시 입힙니다 (구매자 화면에는 영향 없음) */
  if (isEdit) {
    try {
      var saved = localStorage.getItem(EDIT_KEY);
      if (saved) apply(JSON.parse(saved));
    } catch (err) {}

    document.body.classList.add('edit-on');

    var bar = document.createElement('div');
    bar.className = 'edit-bar';
    bar.innerHTML =
      '<span class="edit-bar__label"><i></i>편집 모드 · 글자를 눌러 고치세요</span>' +
      '<span>배경<input type="color" data-c="paper" title="배경색"></span>' +
      '<span>글자<input type="color" data-c="ink" title="글자색"></span>' +
      '<span>포인트<input type="color" data-c="moss" title="포인트색"></span>' +
      '<button type="button" class="eb" data-act="products">상품 JSON</button>' +
      '<span class="edit-bar__sp"></span>' +
      '<button type="button" class="eb" data-act="copy">JSON 복사</button>' +
      '<button type="button" class="eb" data-act="download">내려받기</button>' +
      '<button type="button" class="eb eb--primary" data-act="save">저장</button>' +
      '<button type="button" class="eb" data-act="reset">되돌리기</button>' +
      '<button type="button" class="eb" data-act="close">닫기</button>';
    document.body.appendChild(bar);

    var dialog = document.createElement('div');
    dialog.className = 'edit-dialog';
    dialog.innerHTML =
      '<div class="edit-dialog__box">' +
      '<h3 data-dlg-title>상품 정보</h3>' +
      '<p data-dlg-help></p>' +
      '<div data-dlg-body></div>' +
      '<div class="edit-dialog__foot">' +
      '<button type="button" class="eb" data-act="cancel">취소</button>' +
      '<button type="button" class="eb eb--primary" data-act="ok">적용</button>' +
      '</div></div>';
    document.body.appendChild(dialog);

    var dlgTitle = $('[data-dlg-title]', dialog);
    var dlgHelp = $('[data-dlg-help]', dialog);
    var dlgBody = $('[data-dlg-body]', dialog);
    var dlgMode = null, dlgTarget = null;

    function openDialog(mode, target) {
      dlgMode = mode; dlgTarget = target || null;
      dlgBody.innerHTML = '';
      if (mode === 'img') {
        dlgTitle.textContent = '이미지 주소 바꾸기';
        dlgHelp.textContent = '이미지 주소(URL)를 붙여 넣으세요. /SkinImg/ 파일명으로 바꿔도 됩니다.';
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.value = target ? target.getAttribute('src') : '';
        inp.setAttribute('data-dlg-input', '');
        dlgBody.appendChild(inp);
      } else {
        dlgTitle.textContent = '상품 정보 (JSON)';
        dlgHelp.textContent = '이름·가격·용량·설명을 고친 뒤 적용을 누르면 선반과 스토어에 반영됩니다.';
        var ta = document.createElement('textarea');
        ta.value = JSON.stringify(readProducts(), null, 2);
        ta.setAttribute('data-dlg-input', '');
        dlgBody.appendChild(ta);
      }
      dialog.classList.add('on');
      var f = $('[data-dlg-input]', dialog);
      if (f) setTimeout(function () { f.focus(); }, 60);
    }
    function closeDialog() { dialog.classList.remove('on'); dlgMode = null; dlgTarget = null; }

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) return closeDialog();
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'cancel') return closeDialog();
      if (act === 'ok') {
        var f = $('[data-dlg-input]', dialog);
        if (dlgMode === 'img' && dlgTarget && f) dlgTarget.setAttribute('src', f.value.trim());
        if (dlgMode === 'products' && f) {
          try {
            var arr = JSON.parse(f.value);
            applyProducts(arr);
            toast('상품 정보를 적용했습니다');
          } catch (err) { toast('JSON 형식이 맞지 않습니다'); return; }
        }
        closeDialog();
      }
    });

    /* 색 고르기 */
    var cs0 = getComputedStyle(document.documentElement);
    $$('input[data-c]', bar).forEach(function (inp) {
      var v = cs0.getPropertyValue('--' + inp.dataset.c).trim();
      if (v) inp.value = v;
      inp.addEventListener('input', function () {
        document.documentElement.style.setProperty('--' + inp.dataset.c, inp.value);
      });
    });

    /* 글자·이미지 클릭 편집 */
    $$('[data-edit-t]').forEach(function (el) {
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'false');
    });
    $$('[data-edit-img]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (!document.body.classList.contains('edit-on')) return;
        e.preventDefault();
        e.stopPropagation();
        openDialog('img', el);
      }, true);
    });

    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('복사했습니다'); },
          function () { fallbackCopy(text); });
      } else fallbackCopy(text);
    }
    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('복사했습니다'); } catch (err) { toast('복사가 막혔습니다. 내려받기를 써 주세요'); }
      document.body.removeChild(ta);
    }

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'products') return openDialog('products');
      if (act === 'copy') return copyText(JSON.stringify(collect(), null, 2));
      if (act === 'download') {
        var blob = new Blob([JSON.stringify(collect(), null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'onhwa-settings.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast('onhwa-settings.json 으로 저장했습니다');
        return;
      }
      if (act === 'save') {
        try { localStorage.setItem(EDIT_KEY, JSON.stringify(collect())); toast('이 브라우저에 저장했습니다'); }
        catch (err) { toast('저장 공간이 부족합니다'); }
        return;
      }
      if (act === 'reset') {
        try { localStorage.removeItem(EDIT_KEY); } catch (err) {}
        location.reload();
        return;
      }
      if (act === 'close') {
        document.body.classList.remove('edit-on');
        $$('[data-edit-t]').forEach(function (el) { el.removeAttribute('contenteditable'); });
        history.replaceState(null, '', location.pathname + location.hash);
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dialog.classList.contains('on')) closeDialog();
    });
  }

  /* ── 시작 ───────────────────────────────────────────────────────────────── */
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
