/* QUIETFORM — showroom interactions */
(() => {
  'use strict';

  const PRODUCTS = [
    {
      id: 1, no: '01', name: '캐시미어 블렌드 발마칸 코트', en: 'Balmacara Coat', sub: 'Oatmeal',
      price: 389000, cat: '아우터', img: 'assets/img/p1.webp', rail: true,
      sizes: ['S', 'M', 'L', 'XL'], out: ['S'],
      mat: '울 70 · 캐시미어 30', fit: '레귤러 · 무릎 아래 기장', color: '오트밀',
      desc: '겨울 아침에 가장 먼저 손이 가는 코트. 어깨선을 살짝 떨어뜨리고 허리 벨트로만 실루엣을 잡았습니다. 캐시미어가 섞인 울 트윌은 걸어 두었을 때도 무게가 느껴지지 않습니다.'
    },
    {
      id: 2, no: '02', name: '워시드 데님 트러커 재킷', en: 'Washed Trucker Jacket', sub: 'Washed Black',
      price: 189000, cat: '아우터', img: 'assets/img/p2.webp', rail: true,
      sizes: ['S', 'M', 'L', 'XL'], out: ['L'],
      mat: '코튼 100 (13oz 데님)', fit: '오버사이즈 · 힙 위 기장', color: '워시드 블랙',
      desc: '몇 번의 워싱을 거친 것처럼 톤을 낮춘 데님. 박시한 어깨와 짧은 기장으로 두꺼운 니트 위에 걸치기 좋습니다. 구리 단추는 시간이 지날수록 색이 깊어집니다.'
    },
    {
      id: 3, no: '03', name: '케이블 니트 스웨터', en: 'Cable Knit Sweater', sub: 'Charcoal',
      price: 168000, cat: '니트', img: 'assets/img/p3.webp', rail: true,
      sizes: ['S', 'M', 'L'], out: [],
      mat: '울 100 (7gg)', fit: '루즈 · 힙을 덮는 기장', color: '차콜',
      desc: '두꺼운 케이블을 한 코씩 손으로 짠 느낌. 목선은 조금 넓게, 소매는 손등을 덮는 길이로 잡았습니다. 단독으로 입어도, 코트 안에 받쳐 입어도 좋습니다.'
    },
    {
      id: 4, no: '04', name: '실크 블렌드 셔츠', en: 'Silk Blend Shirt', sub: 'Ivory',
      price: 152000, cat: '셔츠', img: 'assets/img/p4.webp', rail: true,
      sizes: ['S', 'M', 'L', 'XL'], out: [],
      mat: '실크 55 · 레이온 45', fit: '루즈 · 드롭 숄더', color: '아이보리',
      desc: '빛이 통과하는 얇은 실크. 단추를 끝까지 잠그지 않고 흘려 입었을 때 가장 예쁩니다. 소매를 한 번 접으면 손목선이 정리됩니다.'
    },
    {
      id: 5, no: '05', name: '메리노 하프 집업', en: 'Merino Half Zip', sub: 'Grey Melange',
      price: 149000, cat: '니트', img: 'assets/img/p5.webp', rail: true,
      sizes: ['S', 'M', 'L', 'XL'], out: ['S'],
      mat: '메리노울 100 (12gg)', fit: '슬림 · 엉덩이 위 기장', color: '그레이 멜란지',
      desc: '목을 세우면 터틀넥처럼, 내리면 라운드처럼. 메리노울 한 겹이라 재킷 안에 넣어도 두껍지 않습니다. 하루 종일 입어도 목이 편한 것이 이 옷의 전부입니다.'
    },
    {
      id: 6, no: '06', name: '사틴 슬립 드레스', en: 'Satin Slip Dress', sub: 'Black',
      price: 179000, cat: '드레스', img: 'assets/img/p6.webp', rail: true,
      sizes: ['XS', 'S', 'M', 'L'], out: [],
      mat: '아세테이트 100', fit: '바이어스 · 미디 기장', color: '블랙',
      desc: '몸을 따라 흐르는 바이어스 재단. 스트랩은 조절이 가능하고, 허리선을 잡지 않아 편안합니다. 그 위에 니트를 얹으면 겨울 옷이 됩니다.'
    },
    {
      id: 7, no: '07', name: '울 수트 블레이저', en: 'Wool Blazer', sub: 'Navy',
      price: 329000, cat: '아우터', img: 'assets/img/p7.webp', rail: false,
      sizes: ['M', 'L', 'XL'], out: [],
      mat: '울 96 · 폴리우레탄 4', fit: '레귤러 · 싱글 브레스트', color: '네이비',
      desc: '어깨 패드를 최소로 줄인 테일러드 재킷. 팬츠와 함께 입어도, 데님 위에 걸쳐도 어색하지 않은 정도의 격식만 남겼습니다.'
    },
    {
      id: 8, no: '08', name: '와이드 울 트라우저', en: 'Wide Wool Trousers', sub: 'Black',
      price: 158000, cat: '팬츠', img: 'assets/img/p8.webp', rail: false,
      sizes: ['S', 'M', 'L', 'XL'], out: ['XL'],
      mat: '울 100', fit: '와이드 · 크로pped 기장', color: '블랙',
      desc: '허리 두 개의 턱으로 여유를 만들고, 밑단은 발등에 살짝 걸치는 길이로 떨어뜨렸습니다. 앞 주름 한 줄이 다리 선을 정리합니다.'
    },
    {
      id: 9, no: '09', name: '크롭 니트 카디건', en: 'Cropped Cardigan', sub: 'Ecru',
      price: 132000, cat: '니트', img: 'assets/img/p9.webp', rail: false,
      sizes: ['S', 'M', 'L'], out: [],
      mat: '코튼 100', fit: '크롭 · 라운드 넥', color: '에크루',
      desc: '짧은 기장이라 하이웨이스트 팬츠와 잘 맞습니다. 봄부터 초겨울까지 한 겹으로 걸치는 옷, 단추는 뿔 소재로 마감했습니다.'
    }
  ];

  const byId = id => PRODUCTS.find(p => p.id === Number(id));
  const won = n => n.toLocaleString('ko-KR');
  const isMobile = () => window.matchMedia('(max-width:900px)').matches;
  const reducedMotion = () => false; // 모션은 기기 설정과 무관하게 유지

  const stage = document.getElementById('stage');
  const rack = document.getElementById('rack');
  const row = document.getElementById('railRow');
  const roomImg = document.querySelector('.stage-bg img');
  const panel = document.getElementById('panel');
  const grid = document.getElementById('grid');
  const toastEl = document.getElementById('toast');
  const marquee = document.getElementById('marquee');
  const hdr = document.getElementById('hdr');

  const state = { active: null, size: {}, cart: [], rowX: 0, rowY: 0, userX: 0 };

  /* ───────────────── 공통 UI ───────────────── */
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2400);
  }

  /* ───────────────── 상품 그리드 ───────────────── */
  function renderGrid() {
    grid.innerHTML = PRODUCTS.map(p => `
      <li class="card" data-cat="${p.cat}" data-id="${p.id}">
        <button class="card-btn" data-open="${p.id}" aria-label="${p.name} 자세히 보기">
          <div class="card-fig">
            ${p.rail ? '' : '<span class="card-tag">STORE ONLY</span>'}
            <img src="${p.img}" alt="${p.name}" loading="lazy" width="400" height="600">
            <span class="card-add" aria-hidden="true">+</span>
          </div>
          <div class="card-meta">
            <span>
              <span class="card-name">${p.name}</span>
              <span class="card-cat">${p.en}</span>
            </span>
            <span class="card-price">${won(p.price)}원</span>
          </div>
        </button>
      </li>`).join('');
  }

  grid.addEventListener('click', e => {
    const add = e.target.closest('.card-add');
    const card = e.target.closest('.card');
    if (!card) return;
    const p = byId(card.dataset.id);
    if (add) {
      e.preventDefault(); e.stopPropagation();
      addToCart(p, p.sizes.find(s => !p.out.includes(s)));
      return;
    }
    openProduct(p);
  });

  function openProduct(p) {
    renderDetail(p);
    const target = document.getElementById('detail');
    const y = target.getBoundingClientRect().top + window.scrollY - 8;
    if (p.rail) {
      // 쇼룸에 걸린 옷이면 행거에서 먼저 들어 올린 뒤 상세로
      selectItem(p.id, { silent: true });
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
    toast(p.name + ' · 소재와 핏을 펼쳤습니다');
  }

  /* ───────────────── 필터 ───────────────── */
  document.getElementById('filters').addEventListener('click', e => {
    const btn = e.target.closest('.f');
    if (!btn) return;
    document.querySelectorAll('.f').forEach(b => b.classList.toggle('on', b === btn));
    const cat = btn.dataset.cat;
    document.querySelectorAll('.card').forEach(card => {
      const show = cat === 'all' || card.dataset.cat === cat;
      card.classList.toggle('hide', !show);
    });
  });

  /* ───────────────── 쇼룸: 선택 ───────────────── */
  const items = [...document.querySelectorAll('.item')];

  function renderPanel(p) {
    document.getElementById('pNo').textContent = p.no;
    document.getElementById('pName').textContent = p.name;
    document.getElementById('pEn').textContent = `${p.en} — ${p.sub}`;
    document.getElementById('pPrice').textContent = won(p.price);
    const box = document.getElementById('pSizes');
    box.innerHTML = p.sizes.map(s => {
      const isOut = p.out.includes(s);
      return `<button class="sz${isOut ? ' out' : ''}${state.size[p.id] === s ? ' on' : ''}"
        data-size="${s}" ${isOut ? 'disabled' : ''} aria-pressed="${state.size[p.id] === s}">${s}</button>`;
    }).join('');
  }

  document.getElementById('pSizes').addEventListener('click', e => {
    const b = e.target.closest('.sz');
    if (!b || b.disabled) return;
    state.size[state.active] = b.dataset.size;
    document.querySelectorAll('#pSizes .sz').forEach(x => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', x === b);
    });
  });

  function selectItem(id, opts = {}) {
    const p = byId(id);
    if (!p || !p.rail) { if (!opts.silent) openProduct(p); return; }
    state.active = p.id;
    stage.classList.add('focus');
    panel.setAttribute('aria-hidden', 'false');
    items.forEach(li => li.classList.toggle('is-active', Number(li.dataset.id) === p.id));
    renderPanel(p);
    renderDetail(p);
    requestAnimationFrame(centerRow);
  }

  function clearFocus() {
    if (state.active) {
      const t = Math.min(1, progress / 0.55);
      const drift = isMobile() ? maxOffset() * 0.78 * t : 0;
      state.userX = clampX(state.rowX) - drift;
    }
    state.active = null;
    stage.classList.remove('focus');
    panel.setAttribute('aria-hidden', 'true');
    items.forEach(li => li.classList.remove('is-active'));
    applyRow();
  }


  function applyRow() {
    const p = state.active ? byId(state.active) : null;
    if (p) {
      const li = items.find(x => Number(x.dataset.id) === p.id);
      if (li) {
        const cx = li.offsetLeft + li.offsetWidth / 2;
        const target = isMobile() ? window.innerWidth * 0.5 : window.innerWidth * 0.335;
        state.rowX = target - cx;
      }
      state.rowY = 0;
    } else {
      state.rowX = currentDrift();
      state.rowY = -progress * 26;
    }
    row.style.transform = `translate3d(${state.rowX.toFixed(1)}px,${state.rowY.toFixed(1)}px,0)`;
  }
  const centerRow = applyRow;

  items.forEach(li => {
    li.querySelector('.item-btn').addEventListener('click', () => {
      if (state.active === Number(li.dataset.id)) clearFocus();
      else selectItem(Number(li.dataset.id));
    });
  });

  document.getElementById('pAdd').addEventListener('click', () => {
    const p = byId(state.active);
    if (!p) return;
    const size = state.size[p.id];
    if (!size) { toast('사이즈를 먼저 골라 주세요'); return; }
    addToCart(p, size);
  });

  document.getElementById('pScroll').addEventListener('click', () => {
    const target = document.getElementById('detail');
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('pBack').addEventListener('click', clearFocus);

  // 빈 곳을 누르면 쇼룸으로 복귀
  stage.addEventListener('click', e => {
    if (!state.active) return;
    if (e.target.closest('.item') || e.target.closest('.panel')) return;
    clearFocus();
  });


  /* ───────────────── 행거 스와이프 (모바일) ───────────────── */
  (() => {
    let sx = 0, sy = 0, base = 0, dragging = false, decided = false, moved = false;

    rack.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      if (state.active) return;
      sx = e.clientX; sy = e.clientY; base = state.rowX;
      dragging = false; decided = false; moved = false;
    }, { passive: true });

    rack.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' || state.active) return;
      if (e.buttons === 0 && e.pointerType !== 'touch') return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!decided) {
        if (Math.abs(dx) < 6) return;
        decided = true;
        if (Math.abs(dx) > Math.abs(dy)) { dragging = true; rack.classList.add('dragging'); }
      }
      if (!dragging) return;
      moved = true;
      state.rowX = clampX(base + dx);
      state.userX = state.rowX - (isMobile() ? maxOffset() * 0.55 * progress : 0);
      row.style.transform = `translate3d(${state.rowX.toFixed(1)}px,${state.rowY.toFixed(1)}px,0)`;
    }, { passive: true });

    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      rack.classList.remove('dragging');
      state.userX = clampX(state.rowX - (isMobile() ? maxOffset() * 0.55 * progress : 0));
      dragging = false;
    }, { passive: true });

    // 드래그 직후의 탭은 선택으로 처리하지 않음
    rack.addEventListener('click', e => {
      if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
    }, true);
  })();

  /* ───────────────── 상세 ───────────────── */
  function renderDetail(p) {
    document.getElementById('dNo').textContent = p.no;
    document.getElementById('dNo2').textContent = p.no;
    document.getElementById('dName').textContent = p.name;
    document.getElementById('dEn').textContent = `${p.en} — ${p.sub}`;
    document.getElementById('dDesc').textContent = p.desc;
    document.getElementById('dMat').textContent = p.mat;
    document.getElementById('dFit').textContent = p.fit;
    document.getElementById('dColor').textContent = p.color;
    const img = document.getElementById('dImg');
    img.src = p.img; img.alt = p.name;
    const zoom = document.getElementById('dZoom');
    zoom.src = p.img; zoom.alt = p.name + ' 원단 확대';
  }

  /* ───────────────── 장바구니 ───────────────── */
  const cartN = document.getElementById('cartN');
  const drawer = document.getElementById('drawer');
  const drawerList = document.getElementById('drawerList');

  function addToCart(p, size) {
    const found = state.cart.find(i => i.id === p.id && i.size === size);
    if (found) found.qty += 1;
    else state.cart.push({ id: p.id, size, qty: 1 });
    updateCart();
    cartN.classList.add('bump');
    setTimeout(() => cartN.classList.remove('bump'), 380);
    toast(`${p.name} · ${size} 사이즈를 장바구니에 담았습니다`);
  }

  function updateCart() {
    const count = state.cart.reduce((a, i) => a + i.qty, 0);
    const total = state.cart.reduce((a, i) => a + byId(i.id).price * i.qty, 0);
    cartN.textContent = count;
    document.getElementById('dCount').textContent = count;
    document.getElementById('dTotal').textContent = won(total) + '원';
    drawerList.innerHTML = count === 0
      ? '<li class="drawer-empty">아직 담긴 옷이 없습니다.</li>'
      : state.cart.map((i, idx) => {
          const p = byId(i.id);
          return `<li>
            <img src="${p.img}" alt="">
            <span class="t">${p.name}<small>${i.size} · ${won(p.price)}원 · ${i.qty}개</small></span>
            <button class="rm" data-rm="${idx}">삭제</button>
          </li>`;
        }).join('');
  }

  drawerList.addEventListener('click', e => {
    const b = e.target.closest('[data-rm]');
    if (!b) return;
    state.cart.splice(Number(b.dataset.rm), 1);
    updateCart();
  });

  const openDrawer = () => { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); };
  const closeDrawer = () => { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); };
  document.getElementById('cartBtn').addEventListener('click', openDrawer);
  document.getElementById('drawerClose').addEventListener('click', closeDrawer);
  document.getElementById('drawerBg').addEventListener('click', closeDrawer);
  document.getElementById('dBuy').addEventListener('click', () => {
    if (!state.cart.length) { toast('장바구니가 비어 있습니다'); return; }
    toast('이 페이지는 디자인 시안입니다 · 실제 결제는 진행되지 않습니다');
    closeDrawer();
  });

  /* ───────────────── 스크롤 인터랙션 ───────────────── */
  const parEls = [...document.querySelectorAll('[data-par]')];
  let ticking = false;
  let lastY = -1;

  const maxOffset = () => Math.min(0, -(row.scrollWidth - stage.clientWidth));
  const clampX = x => Math.max(maxOffset(), Math.min(0, x));

  function currentDrift() {
    if (isMobile()) {
      const t = Math.min(1, progress / 0.55);
      return clampX(state.userX + maxOffset() * 0.78 * t);
    }
    const t = Math.min(1, progress / 0.55);
    return -window.innerWidth * 0.055 * t;
  }

  let progress = 0;

  function frame() {
    ticking = false;
    const y = window.scrollY;
    if (y === lastY) { /* 그래도 상태는 갱신 */ }
    lastY = y;

    const H = stage.offsetHeight || window.innerHeight;
    progress = Math.min(1, Math.max(0, y / H));

    // 쇼룸 배경 푸시인
    if (roomImg) roomImg.style.transform = `scale(${1.04 + progress * 0.085}) translateY(${progress * -1.4}%)`;

    // 행거 드리프트 (선택 전에만)
    if (!state.active) applyRow();

    // 헤더
    hdr.classList.toggle('solid', y > 30 && !hdr.classList.contains('on-light'));

    // 마퀴
    if (marquee) {
      const off = -(y * 0.16) % 640;
      marquee.style.transform = `translate3d(${off.toFixed(1)}px,0,0)`;
    }

    // 패럴랙스
    for (const el of parEls) {
      const inner = el.querySelector('.d-main-in,.thumb-in') || el;
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
      const c = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      const d = parseFloat(el.dataset.par) || 0;
      inner.style.transform = `translate3d(0,${(c * d * 240).toFixed(1)}px,0)`;
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ───────────────── 관찰자 ───────────────── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // 라이트 섹션에서 헤더 색 반전
  const lightIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      hdr.classList.toggle('on-light', en.isIntersecting);
      if (!en.isIntersecting) hdr.classList.toggle('solid', window.scrollY > 30);
    });
  }, { rootMargin: '-30% 0px -55% 0px' });
  lightIO.observe(document.getElementById('collection'));

  /* ───────────────── 키보드 ───────────────── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('open')) closeDrwerSafe();
      else if (state.active) clearFocus();
    }
  });
  function closeDrwerSafe() { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }

  /* ───────────────── 리사이즈 ───────────────── */
  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { applyRow(); frame(); }, 160);
  });

  /* ───────────────── 시작 ───────────────── */
  renderGrid();
  renderDetail(PRODUCTS[0]);
  updateCart();
  applyRow();
  frame();
})();
