/* =========================================================================
   잇고 v3 — 고객 화면 (index.html)
   ========================================================================= */
(function () {
  const S = window.ITGO, U = window.UI;
  const won = S.won, wonW = S.wonW, esc = S.esc, ago = S.ago, left = S.left, dstr = S.dstr;
  const app = document.getElementById('app');
  const state = {
    q: '', sort: 'recommend', catFilter: 'all',
    galIdx: 0, buyTier: {}, buyOpts: {}, myTab: 'orders', chatId: null, revSort: 'price',
  };
  let wiz = null;

  /* ---------------- header ---------------- */
  (function initHeader() {
    const set = (id, ic, size) => { const el = document.getElementById(id); if (el) el.innerHTML = U.I(ic, size || 20); };
    set('hd-chat', 'chat'); set('m-search', 'search', 22); set('m-chat', 'chat', 22);
    const me = document.getElementById('hd-me'); if (me) me.innerHTML = `<span class="av sm" style="background:#2F6BFF">김</span>`;
    const mme = document.getElementById('m-me'); if (mme) mme.innerHTML = `<span class="av sm" style="background:#2F6BFF">김</span>`;
    const form = document.getElementById('hd-search');
    form.addEventListener('submit', (e) => { e.preventDefault(); const q = document.getElementById('hd-q').value.trim(); location.hash = '/search' + (q ? '?q=' + encodeURIComponent(q) : ''); });
    document.getElementById('demo-reset').addEventListener('click', async (e) => {
      e.preventDefault();
      const r = await U.modal({ title: '데모 데이터를 초기화할까요?', body: '<p>주문·견적·채팅 기록이 모두 처음 상태로 돌아갑니다. 고객·전문가·관리자 화면이 함께 초기화됩니다.</p>', actions: [{ k: 'ok', t: '초기화', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }] });
      if (r === 'ok') { S.reset(); U.toast('데모 데이터를 초기화했어요'); location.hash = '/home'; render(); }
    });
  })();

  /* ---------------- utils ---------------- */
  function nav(to) { location.hash = to; window.scrollTo({ top: 0 }); }
  function proName(p) { return p ? p.store : '전문가'; }
  function priceFrom(p) { return Math.min(...Object.values(p.tiers).map((t) => t.price)); }
  function catBadge(c) { return `<span class="badge brand">${esc(c.name)}</span>`; }
  function proBadges(p, max) {
    return (p.badges || []).slice(0, max || 3).map((b) => `<span class="badge ${b === '우수고수' ? 'amber' : b === '사업자' ? 'brand' : 'line'}">${b === '우수고수' ? '우수고수' : b === '사업자' ? '사업자' : '본인인증'}</span>`).join('');
  }
  function unreadChat() {
    return S.db().threads.filter((t) => t.readByCustomer < t.messages.length && t.messages.some((m) => m.from === 'pro')).length;
  }
  function refreshTabBadge() {
    const b = document.getElementById('tab-chat');
    if (!b) return;
    const n = unreadChat();
    b.hidden = n === 0; b.textContent = n;
  }
  function svcCard(p, opt) {
    const liked = S.db().customer.liked.includes(p.id);
    return `<a class="svc" href="#/p/${p.id}">
      <div class="thumb">
        <img src="assets/img/${p.thumb}" alt="${esc(p.title)}" loading="lazy">
        ${p.badge ? `<span class="tag">${esc(p.badge)}</span>` : ''}
        <button class="heart ${liked ? 'on' : ''}" data-like="${p.id}" aria-label="찜하기">${U.I('heart', 15)}</button>
      </div>
      <div class="ttl">${esc(p.title)}</div>
      <div class="rate">${U.stars(p.rating)} <b>${p.rating.toFixed(1)}</b> <span class="cnt">(${won(p.reviews)})</span></div>
      <div class="price">${won(priceFrom(p))}원<small>부터</small></div>
      <div class="seller"><span class="av sm" style="background:${S.pro(p.proId).color}">${U.initial(S.pro(p.proId).store)}</span>${esc(S.pro(p.proId).store)}</div>
    </a>`;
  }
  function proCard(p) {
    return `<div class="pro-card">
      <a class="pc-head" href="#/pro/${p.id}">
        <span class="av md" style="background:${p.color}">${U.initial(p.store)}</span>
        <div class="grow">
          <div class="nm">${esc(p.store)} ${p.badges.includes('우수고수') ? `<span class="badge amber">우수고수</span>` : ''}</div>
          <div class="rg">${esc(p.region)} · ${esc(S.cat(p.cat).name)}</div>
        </div>
      </a>
      <a class="pc-intro" href="#/pro/${p.id}">${esc(p.intro)}</a>
      <div class="pc-meta">
        <span>응답 <b>${p.resp}분</b></span><span>고용 <b>${won(p.hired)}</b></span><span>★ <b>${p.rating}</b> (${won(p.reviews)})</span>
      </div>
      <div class="pc-foot">
        <a class="btn btn-xs btn-line" href="#/pro/${p.id}">프로필</a>
        <button class="btn btn-xs btn-soft" data-chat-pro="${p.id}">채팅</button>
      </div>
    </div>`;
  }
  function reqCard(r) {
    const c = S.cat(r.cat);
    const qn = S.quotesOf(r.id).length;
    return `<a class="req-card" href="#/req/${r.id}">
      <div class="row"><span class="badge brand">${esc(c.name)}</span><span class="badge line">${esc(r.sub)}</span></div>
      <h4>${esc(r.title)}</h4>
      <div class="meta"><span>${esc(r.region)}</span><i>·</i><span>예산 ${esc(r.budget)}</span><i>·</i><span>${ago(r.createdAt)}</span></div>
      <div class="foot">
        ${qn ? `<b>견적 ${qn}건</b> 도착` : '<span class="badge">견적 대기 중</span>'}
        <div class="dots">${S.quotesOf(r.id).slice(0, 3).map((q) => `<span class="av" style="background:${S.pro(q.proId).color}">${U.initial(S.pro(q.proId).store)}</span>`).join('')}</div>
      </div>
    </a>`;
  }

  /* ---------------- home ---------------- */
  function viewHome() {
    const db = S.db();
    const hot = db.products.slice().sort((a, b) => b.sold - a.sold).slice(0, 8);
    const reqs = db.requests.slice().sort((a, b) => (S.quotesOf(b.id).length - S.quotesOf(a.id).length) || (b.createdAt - a.createdAt)).slice(0, 3);
    const pros = db.pros.slice().sort((a, b) => b.rating - a.rating).slice(0, 4);
    return `
    <section class="hero">
      <div class="hero-in">
        <div>
          <span class="hero-kicker">${U.I('shield', 14)} 견적을 보내도 손해 없는 중개</span>
          <h1>필요한 일, <em>견적부터 결제까지</em><br>한 번에 끝내세요</h1>
          <p class="hero-sub">숨고처럼 여러 전문가의 견적을 비교하고, 크몽처럼 잘 만든 상품은 바로 살 수 있습니다. 결제대금은 구매확정 전까지 잇고가 보관합니다.</p>
          <form class="hero-form" id="hero-form">
            ${U.I('search', 20)}
            <input id="hero-q" placeholder="어떤 일이 필요하세요?" aria-label="서비스 검색">
            <button type="submit">검색</button>
          </form>
          <div class="hero-keys"><span>인기</span>
            <a href="#/search?q=명함">명함 디자인</a><a href="#/search?q=홈페이지">홈페이지</a><a href="#/search?q=청소">입주청소</a><a href="#/search?q=로고">로고</a><a href="#/search?q=에어컨">에어컨 청소</a>
          </div>
          <div class="hero-stats">
            <div><b>12.4만 건</b><span>누적 견적 요청</span></div>
            <div><b>4.2시간</b><span>평균 첫 견적 도착</span></div>
            <div><b>68%</b><span>재거래율</span></div>
          </div>
        </div>
        <div class="preview" aria-hidden="true">
          <div class="pv-head">${U.I('receipt', 16)}<b>카페 명함 디자인 200매</b><span class="badge brand">견적 3</span></div>
          <div class="pv-req">
            <div class="t">서울 마포 · 고급 수입지 · 양면</div>
            <div class="m"><span>예산 8만~15만원</span><span>·</span><span>6일 후 희망</span></div>
          </div>
          <div class="pv-q"><span class="av" style="background:#2F6BFF">스</span>
            <div class="body"><div class="nm">스튜디오 온도 <span class="rate">★ 4.9 (862)</span></div><div class="msg">고급 수입지 200매 양면, 시안 2개 먼저 보여드립니다.</div></div>
            <div class="pr">118,000<span>3일</span></div></div>
          <div class="pv-q"><span class="av" style="background:#E0654A">브</span>
            <div class="body"><div class="nm">브랜드리프 <span class="rate">★ 4.9 (431)</span></div><div class="msg">250g 수입지로 두께감 있게, 수정 2회 포함입니다.</div></div>
            <div class="pr">96,000<span>4일</span></div></div>
          <div class="pv-foot">${U.I('shield', 14)} 안전결제 · 구매확정 전까지 대금 보관</div>
        </div>
      </div>
    </section>

    <div class="wrap">
      <section class="sec first">
        <div class="sec-head"><h2>무엇을 도와드릴까요?</h2><p>14개 분야 · 2,800명의 전문가</p><a class="more" href="#/search">전체 카테고리 ${U.I('next', 13)}</a></div>
        <div class="catgrid">
          ${S.CATS.map((c) => `<a class="cat" href="#/cat/${c.id}"><span class="ci">${U.I(c.icon, 24)}</span><span>${esc(c.name)}</span></a>`).join('')}
        </div>
      </section>

      <section class="sec">
        <div class="sec-head"><h2>지금 인기 있는 서비스</h2><p>최근 24시간 기준</p><a class="more" href="#/search">더 보기 ${U.I('next', 13)}</a></div>
        <div class="grid-svc">${hot.map((p) => svcCard(p)).join('')}</div>
      </section>

      <section class="sec">
        <div class="sec-head"><h2>지금 이런 요청이 올라와 있어요</h2><p>실제 접수된 요청서</p><a class="more" href="#/request">나도 요청하기 ${U.I('next', 13)}</a></div>
        <div class="grid-req">${reqs.map((r) => reqCard(r)).join('')}</div>
      </section>

      <section class="sec">
        <div class="sec-head"><h2>잇고에서 거래하는 방법</h2></div>
        <div class="steps">
          <div class="step"><div class="no">1</div><h4>요청서 작성</h4><p>분야를 고르면 그 분야에 맞는 질문만 물어봅니다. 3분이면 끝나요.</p></div>
          <div class="step"><div class="no">2</div><h4>견적 비교</h4><p>최대 5명의 전문가가 보낸 금액·기간·한마디를 한 화면에서 비교합니다.</p></div>
          <div class="step"><div class="no">3</div><h4>안전결제·구매확정</h4><p>결제대금은 확정 전까지 보관되고, 문제가 있으면 환불 절차를 거칩니다.</p></div>
        </div>
      </section>

      <section class="sec">
        <div class="sec-head"><h2>이번 주 인기 고수</h2><p>응답이 빠르고 후기가 좋은 전문가</p><a class="more" href="#/pros">고수 전체 ${U.I('next', 13)}</a></div>
        <div class="grid-pro">${pros.map((p) => proCard(p)).join('')}</div>
      </section>

      <section class="sec">
        <div class="safety">
          <div>
            <h3>돈이 오가는 일은<br>잇고가 중간에서 지킵니다</h3>
            <p>중개 수수료는 총 5%(고객 2% · 전문가 3%)입니다. 숨겨진 수수료 없이 결제 화면에서 전부 보여드립니다.</p>
          </div>
          <ul>
            <li>${U.I('check', 15)} 구매확정 전까지 결제대금 보관</li>
            <li>${U.I('check', 15)} 납품 후 5일 자동확정</li>
            <li>${U.I('check', 15)} 전문가 정산 12시간 예치</li>
            <li>${U.I('check', 15)} 직거래 유도 시 안내·신고</li>
          </ul>
        </div>
      </section>
    </div>`;
  }

  /* ---------------- search ---------------- */
  function viewSearch(params) {
    const q = (params.q || '').trim();
    state.q = q;
    let list = S.db().products.slice();
    if (state.catFilter !== 'all') list = list.filter((p) => p.cat === state.catFilter);
    if (q) {
      const k = q.toLowerCase();
      list = list.filter((p) => (p.title + p.sub + S.cat(p.cat).name + S.pro(p.proId).store + p.summary).toLowerCase().includes(k));
    }
    const sorters = {
      recommend: (a, b) => b.sold - a.sold,
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      price: (a, b) => priceFrom(a) - priceFrom(b),
      reviews: (a, b) => b.reviews - a.reviews,
    };
    list.sort(sorters[state.sort] || sorters.recommend);
    const label = q ? `'${esc(q)}' 검색결과` : state.catFilter === 'all' ? '전체 서비스' : S.cat(state.catFilter).name;
    return `<div class="wrap">
      <div class="pagehead"><h1>${label}</h1><p>${list.length}개의 서비스를 찾았습니다. 가격·후기·작업일을 비교해 보세요.</p></div>
      <form class="searchbar" id="list-search">
        ${U.I('search', 19)}
        <input id="list-q" value="${esc(q)}" placeholder="서비스, 전문가 이름으로 검색">
        <button class="btn btn-primary btn-sm" type="submit">검색</button>
      </form>
      <div class="filter-panel">
        <div class="fr"><span class="lb">카테고리</span>
          <button class="chip ${state.catFilter === 'all' ? 'on' : ''}" data-fcat="all">전체</button>
          ${S.CATS.map((c) => `<button class="chip ${state.catFilter === c.id ? 'on' : ''}" data-fcat="${c.id}">${esc(c.name)}</button>`).join('')}
        </div>
      </div>
      <div class="toolbar">
        <span class="cnt">총 ${list.length}개</span>
        ${[['recommend', '추천순'], ['rating', '평점순'], ['price', '낮은 가격순'], ['reviews', '후기 많은순']].map(([k, t]) => `<button class="chip ${state.sort === k ? 'on' : ''}" data-sort="${k}">${t}</button>`).join('')}
      </div>
      ${list.length ? `<div class="grid-svc" style="margin-top:14px">${list.map((p) => svcCard(p)).join('')}</div>` : U.empty('검색 결과가 없어요', '다른 키워드로 찾아보시거나, 견적 요청으로 원하는 조건을 알려주세요.', `<div class="mt16"><a class="btn btn-primary" href="#/request">견적 요청하기</a></div>`)}
      <div style="height:40px"></div>
    </div>`;
  }

  /* ---------------- category ---------------- */
  function viewCat(id) {
    const c = S.cat(id);
    const list = S.db().products.filter((p) => p.cat === id);
    const pros = S.db().pros.filter((p) => p.cat === id);
    return `<div class="wrap">
      <div class="pagehead">
        <div class="row" style="gap:10px"><span class="ci" style="width:44px;height:44px;border-radius:13px;background:var(--brand-50);color:var(--brand);display:grid;place-items:center">${U.I(c.icon, 22)}</span>
        <div><h1 style="font-size:23px">${esc(c.name)}</h1><p style="margin-top:2px">${c.subs.length}개 세부 분야 · 견적 발송비 ${wonW(S.feeOf(id))}</p></div></div>
      </div>
      <div class="chip-row" style="margin:14px 0 6px">${c.subs.map((s) => `<a class="chip" href="#/request?cat=${id}&sub=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>
      <div class="card pad" style="margin-top:14px;display:flex;align-items:center;gap:14px;background:linear-gradient(120deg,#F5F9FF,#EDF4FF);border-color:var(--brand-line)">
        <div class="grow"><b style="font-size:14.5px;letter-spacing:-.03em">조건이 정해져 있나요?</b>
        <p class="f13 txt-sub" style="margin-top:3px">${esc(c.name)} 요청서를 쓰면 최대 5명의 전문가가 견적을 보냅니다. 무료입니다.</p></div>
        <a class="btn btn-primary btn-sm" href="#/request?cat=${id}">견적 요청</a>
      </div>
      ${list.length ? `<section class="sec"><div class="sec-head"><h2>바로 구매할 수 있는 상품</h2><p>${list.length}개</p></div><div class="grid-svc">${list.map((p) => svcCard(p)).join('')}</div></section>` : ''}
      ${pros.length ? `<section class="sec"><div class="sec-head"><h2>${esc(c.name)} 고수</h2></div><div class="grid-pro">${pros.map((p) => proCard(p)).join('')}</div></section>` : ''}
      <div style="height:30px"></div>
    </div>`;
  }

  /* ---------------- pros ---------------- */
  function viewPros() {
    const pros = S.db().pros.slice().sort((a, b) => b.hired - a.hired);
    return `<div class="wrap">
      <div class="pagehead"><h1>고수 찾기</h1><p>인증을 통과한 전문가 ${pros.length}명이 활동하고 있습니다.</p></div>
      <div class="grid-pro" style="margin-top:16px">${pros.map((p) => proCard(p)).join('')}</div>
      <div style="height:40px"></div>
    </div>`;
  }

  /* ---------------- pro profile ---------------- */
  function viewPro(pid) {
    const p = S.pro(pid); if (!p) return notFound();
    const products = S.productsOfPro(pid);
    const reviews = S.db().reviews.filter((r) => r.proId === pid).slice(0, 5);
    const port = products.flatMap((x) => x.gallery).slice(0, 6);
    return `<div class="wrap">
      <div class="crumb" style="padding-top:16px"><a href="#/home">홈</a>${U.I('next', 11)}<a href="#/cat/${p.cat}">${esc(S.cat(p.cat).name)}</a>${U.I('next', 11)}<span>${esc(p.store)}</span></div>
      <div class="prof-head" style="margin-top:14px">
        <span class="av" style="width:76px;height:76px;font-size:26px;background:${p.color}">${U.initial(p.store)}</span>
        <div class="grow">
          <h1>${esc(p.store)} ${proBadges(p)}</h1>
          <div class="sub"><span>${esc(p.region)}</span><span>·</span><span>${esc(p.subs.join(' · '))}</span><span>·</span><span>${p.since}년부터 활동</span></div>
          <p class="f13 txt-sub mt8" style="line-height:1.6;max-width:620px">${esc(p.intro)}</p>
        </div>
        <div class="btns">
          <button class="btn btn-line btn-sm" data-chat-pro="${p.id}">${U.I('chat', 16)} 채팅</button>
          <a class="btn btn-primary btn-sm" href="#/request?pro=${p.id}&cat=${p.cat}">지정 견적 요청</a>
        </div>
      </div>
      <div class="prof-stats">
        <div class="prof-stat"><div class="k">평균 응답</div><div class="v">${p.resp}분 <small>이내</small></div></div>
        <div class="prof-stat"><div class="k">고용 횟수</div><div class="v">${won(p.hired)}<small>회</small></div></div>
        <div class="prof-stat"><div class="k">후기</div><div class="v">${p.rating} <small>(${won(p.reviews)})</small></div></div>
        <div class="prof-stat"><div class="k">재거래율</div><div class="v">${(58 + (p.reviews % 24))}%</div></div>
      </div>

      ${products.length ? `<section class="sec"><div class="sec-head"><h2>등록한 서비스</h2><p>${products.length}개</p></div><div class="grid-svc">${products.map((x) => svcCard(x)).join('')}</div></section>` : ''}

      <section class="sec">
        <div class="sec-head"><h2>포트폴리오</h2></div>
        <div class="portfolio">${port.map((g) => `<img src="assets/img/${g}" alt="포트폴리오">`).join('')}</div>
      </section>

      <section class="sec">
        <div class="sec-head"><h2>후기 ${won(p.reviews)}</h2><a class="more" href="#/p/${products[0] ? products[0].id : ''}">전체 보기 ${U.I('next', 12)}</a></div>
        ${reviews.length ? reviews.map((r) => `<div class="rev"><span class="av" style="background:#4E5968">${U.initial(r.name)}</span><div class="body"><div class="top"><span class="nm">${esc(r.name)}</span>${U.stars(r.rating)}<span class="date">${dstr(r.at)}</span></div><p class="txt">${esc(r.text)}</p></div></div>`).join('') : U.empty('아직 후기가 없어요', '첫 거래 후 후기를 남겨보세요.')}
      </section>
      <div style="height:30px"></div>
    </div>`;
  }

  /* ---------------- product detail ---------------- */
  function viewProduct(pid) {
    const p = S.product(pid); if (!p) return notFound();
    const pr = S.pro(p.proId);
    const c = S.cat(p.cat);
    if (!state.buyTier[pid]) state.buyTier[pid] = 'DELUXE';
    if (!state.buyOpts[pid]) state.buyOpts[pid] = [];
    const tierKey = state.buyTier[pid];
    const t = p.tiers[tierKey];
    const opts = state.buyOpts[pid];
    const calc = S.calcOrder(pid, tierKey, opts);
    const gal = p.gallery[Math.min(state.galIdx, p.gallery.length - 1)] || p.thumb;
    const reviews = S.db().reviews.filter((r) => r.productId === pid);
    const liked = S.db().customer.liked.includes(pid);
    const tierBtns = ['STANDARD', 'DELUXE', 'PREMIUM'].map((k) => `<button data-tier="${k}" class="${k === tierKey ? 'on' : ''}">${k}</button>`).join('');
    const buyBody = `
      <div class="buy-price">${won(t.price)}<span style="font-size:15px;font-weight:700;margin-left:1px">원</span> <small>(VAT 포함가)</small></div>
      <div class="buy-name">${esc(t.name)}</div>
      <p class="buy-desc">${esc(t.desc)}</p>
      <ul class="buy-inc">${t.includes.map((i) => `<li>${U.I('check', 14)}${esc(i)}</li>`).join('')}</ul>
      <div class="buy-spec">
        <div><span class="k">작업일</span><span class="v">${calc.days}일</span></div>
        <div><span class="k">수정 횟수</span><span class="v">${esc(t.revisions)}</span></div>
        ${p.specs.map(([k, v]) => `<div><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join('')}
      </div>
      ${p.options.length ? `<div class="buy-opts"><div class="h">${U.I('plus', 12)} 추가 옵션 <span style="font-weight:600;color:var(--mute-2)">(선택)</span></div>
        ${p.options.map((o) => `<div class="buy-opt ${opts.includes(o.id) ? 'on' : ''}" data-opt="${o.id}">
          <span class="bx">${U.I('check', 12)}</span>
          <span class="nm">${esc(o.name)}${o.desc ? `<small>${esc(o.desc)}</small>` : ''}</span>
          <span class="ad">+${won(o.add)}원</span></div>`).join('')}
      </div>` : ''}
      <div class="buy-total"><span class="k">총 결제금액</span><span class="v">${won(calc.total)}원</span></div>
      <div class="buy-fee">상품 ${won(calc.subtotal)}원 + 고객 수수료 2% ${won(calc.feeCustomer)}원<br>수수료는 총 5%(고객 2% · 전문가 3%)이며, 전문가 부담분은 정산에서 차감됩니다.</div>
      <div class="buy-act">
        <button class="btn btn-line" data-chat-pro="${pr.id}">${U.I('chat', 17)} 문의</button>
        <button class="btn btn-primary" data-buy="${p.id}">구매하기</button>
      </div>
      <div class="buy-secure">${U.I('shield', 14)} 구매확정 전까지 대금을 잇고가 보관합니다</div>
      <p class="buy-note">결제 시 잇고 이용약관 및 취소·환불 규정에 동의하게 됩니다.</p>`;

    return `
    <div class="pd-head"><div class="pd-head-in">
      <div class="crumb"><a href="#/home">홈</a>${U.I('next', 11)}<a href="#/cat/${p.cat}">${esc(c.name)}</a>${U.I('next', 11)}<span>${esc(p.sub)}</span></div>
      <div class="pd-title">
        <h1>${esc(p.title)}</h1>
        <div class="acts">
          <button class="icon-btn" data-like="${p.id}" aria-label="찜하기" style="color:${liked ? 'var(--red)' : 'var(--ink-2)'}">${U.I('heart', 20)}</button>
          <button class="icon-btn" data-share="1" aria-label="공유">${U.I('share', 19)}</button>
        </div>
      </div>
      <div class="pd-sub">
        ${U.stars(p.rating, 14)} <b>${p.rating.toFixed(1)}</b> <span class="txt-mute">후기 ${won(p.reviews)}</span>
        <span class="txt-mute">·</span><span>구매 ${won(p.sold)}</span>
        <span class="badge ${p.badge ? 'amber' : 'brand'}">${p.badge || '안전결제'}</span>
      </div>
      <div class="pd-seller">
        <span class="av" style="background:${pr.color}">${U.initial(pr.store)}</span>
        <div class="grow"><div class="nm">${esc(pr.store)} ${proBadges(pr, 2)}</div>
          <div class="mt"><span>응답 ${pr.resp}분 이내</span><span>·</span><span>고용 ${won(pr.hired)}회</span><span>·</span><span>${esc(pr.region)}</span></div></div>
        <a class="btn btn-line btn-sm" href="#/pro/${pr.id}">프로필 보기</a>
      </div>
    </div></div>

    <div class="pd-wrap">
      <div class="pd-main">
        <div class="gallery">
          <div class="gal-thumbs">${p.gallery.map((g, i) => `<button data-gal="${i}" class="${i === state.galIdx ? 'on' : ''}"><img src="assets/img/${g}" alt=""></button>`).join('')}</div>
          <div class="gal-main"><img src="assets/img/${gal}" alt="${esc(p.title)}"><button class="zoom">${U.I('image', 14)} 원본 보기</button></div>
        </div>

        <div class="pd-tabs tabs-line" id="pd-tabs">
          <button class="on" data-jump="sec-intro">서비스 설명</button>
          <button data-jump="sec-price">가격 정보</button>
          <button data-jump="sec-faq">자주 묻는 질문</button>
          <button data-jump="sec-pro">전문가 정보</button>
          <button data-jump="sec-rev">리뷰 ${won(p.reviews)}</button>
        </div>

        <section class="pd-sec" id="sec-intro">
          <h2>서비스 설명</h2>
          <p class="pd-copy">${esc(p.summary)}

${esc(p.common)}</p>
          <div class="pd-feat">
            <div><b>이런 분께 좋아요</b>${esc(S.cat(p.cat).name)} 분야에서 결과물의 완성도를 중요하게 보는 분</div>
            <div><b>진행 방식</b>결제 → 자료 전달 → 1차 시안 → 수정 → 최종 납품</div>
            <div><b>제공 파일</b>${esc(t.includes[t.includes.length - 1])} 포함</div>
            <div><b>납품 기간</b>평균 ${calc.days}일 (영업일 기준)</div>
          </div>
          <div class="pd-body-img"><img src="assets/img/${p.gallery[p.gallery.length - 1]}" alt="상세 이미지"></div>
        </section>

        <section class="pd-sec" id="sec-price">
          <h2>가격 정보</h2>
          <div class="pkg-note">
            <div class="h">${U.I('sparkle', 14)} 패키지별 주요 특징을 비교해 보세요</div>
            <div class="common">${esc(p.common)}</div>
            <ul>${['STANDARD', 'DELUXE', 'PREMIUM'].map((k) => `<li><b>${k}</b> ${esc(p.tiers[k].desc)}</li>`).join('')}</ul>
          </div>
          <div class="pkg-grid">
            ${['STANDARD', 'DELUXE', 'PREMIUM'].map((k) => {
              const tt = p.tiers[k];
              return `<div class="pkg-col ${k === 'DELUXE' ? 'mid' : ''}">
                <div class="top"><div class="nm">${k}</div><div class="pr">${won(tt.price)}<small>원</small></div></div>
                <div class="body"><div class="dn">${esc(tt.name)}</div>${esc(tt.desc)}</div>
                <div class="rows">
                  <div><span class="k">시안·수정</span><span class="v">${esc(tt.revisions)}</span></div>
                  <div><span class="k">작업일</span><span class="v">${tt.days}일</span></div>
                  ${p.specs.map(([kk, vv]) => `<div><span class="k">${esc(kk)}</span><span class="v">${esc(vv)}</span></div>`).join('')}
                </div>
                <div class="ft"><button class="btn btn-line btn-sm btn-block" data-buy="${p.id}" data-tierset="${k}">구매하기</button></div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="pd-sec" id="sec-faq">
          <h2>자주 묻는 질문</h2>
          ${(p.faq.length ? p.faq : [['진행 일정은 어떻게 되나요?', '결제 후 자료를 전달해 주시면 작업을 시작합니다. 평균 작업일은 패키지에 표시된 기간과 같습니다.']]).map(([q, a], i) => `
            <details class="faq" ${i === 0 ? 'open' : ''} style="border-bottom:1px solid var(--line-2);padding:13px 0">
              <summary style="cursor:pointer;font-size:14px;font-weight:700;letter-spacing:-.03em;list-style:none;display:flex;gap:8px;align-items:flex-start">${U.I('down', 15)} ${esc(q)}</summary>
              <p class="f13 txt-sub" style="margin-top:9px;line-height:1.7;padding-left:23px">${esc(a)}</p>
            </details>`).join('')}
        </section>

        <section class="pd-sec" id="sec-pro">
          <h2>전문가 정보</h2>
          <div class="row" style="gap:12px">
            <span class="av lg" style="background:${pr.color}">${U.initial(pr.store)}</span>
            <div class="grow"><div class="row" style="gap:6px"><b style="font-size:15px;letter-spacing:-.03em">${esc(pr.store)}</b>${proBadges(pr, 2)}</div>
              <div class="f12 txt-mute" style="margin-top:3px">${esc(pr.region)} · 응답 ${pr.resp}분 · 고용 ${won(pr.hired)}회</div></div>
            <a class="btn btn-line btn-sm" href="#/pro/${pr.id}">프로필</a>
          </div>
          <p class="f13 txt-sub" style="margin-top:12px;line-height:1.65">${esc(pr.intro)}</p>
          <div class="spec-table" style="margin-top:14px">
            <div class="r"><div class="k">총 거래</div><div class="v">${won(pr.hired)}건</div></div>
            <div class="r"><div class="k">만족도</div><div class="v">${(96 + (pr.reviews % 4))}%</div></div>
            <div class="r"><div class="k">회원구분</div><div class="v">${pr.badges.includes('사업자') ? '사업자 회원' : '개인 회원'}</div></div>
            <div class="r"><div class="k">세금계산서</div><div class="v">${pr.badges.includes('사업자') ? '발행 가능' : '발행 불가'}</div></div>
          </div>
        </section>

        <section class="pd-sec" id="sec-rev">
          <h2>리뷰 ${won(p.reviews)}</h2>
          <div class="rev-sum">
            <div class="big"><b>${p.rating.toFixed(1)}</b><span>${won(p.reviews)}개 후기</span></div>
            <div class="bars">${[5, 4, 3, 2, 1].map((n, i) => {
              const pct = i === 0 ? 86 : i === 1 ? 11 : i === 2 ? 2 : 1;
              return `<div class="bar"><span>${n}점</span><i><b style="width:${pct}%"></b></i><span>${pct}%</span></div>`;
            }).join('')}</div>
            <div class="tags"><span class="chip soft">결과물이 좋아요 ${Math.round(p.reviews * 0.42)}</span><span class="chip soft">응답이 빨라요 ${Math.round(p.reviews * 0.31)}</span><span class="chip soft">친절해요 ${Math.round(p.reviews * 0.19)}</span></div>
          </div>
          <div style="margin-top:6px">
            ${reviews.map((r) => `<div class="rev"><span class="av" style="background:#4E5968">${U.initial(r.name)}</span>
              <div class="body"><div class="top"><span class="nm">${esc(r.name)}</span>${U.stars(r.rating)}<span class="date">${dstr(r.at)}</span></div>
              <p class="txt">${esc(r.text)}</p>
              <div class="tags">${r.tags.map((x) => `<span class="badge line">${esc(x)}</span>`).join('')}</div>
              ${r.reply ? `<div class="reply"><b>${esc(pr.store)}</b>${esc(r.reply)}</div>` : ''}</div></div>`).join('')}
          </div>
          <div class="note mt16">${U.I('info', 15)} 후기는 실제 결제·구매확정을 마친 고객만 작성할 수 있습니다.</div>
        </section>
      </div>

      <aside class="pd-aside">
        <div class="buy">
          <div class="buy-tabs">${tierBtns}</div>
          <div class="buy-in">${buyBody}</div>
          <div class="pd-mobile-bar">
            <div class="pr"><b>${won(calc.total)}원</b><span>${tierKey} · ${calc.days}일</span></div>
            <button class="btn btn-line btn-sm" data-opt-sheet="${p.id}">옵션</button>
            <button class="btn btn-primary" data-buy="${p.id}">구매하기</button>
          </div>
        </div>
      </aside>
    </div>`;
  }

  /* ---------------- guide ---------------- */
  function viewGuide() {
    const faqs = [
      ['견적 요청은 무료인가요?', '고객은 무료입니다. 견적을 받고 비교하는 데 비용이 들지 않습니다. 결제는 견적을 수락하거나 상품을 구매할 때만 발생합니다.'],
      ['수수료는 얼마인가요?', '거래 금액의 총 5%입니다. 고객이 2%, 전문가가 3%를 부담하며 결제 화면과 정산 내역에 각각 표시됩니다.'],
      ['결제한 돈은 언제 전문가에게 가나요?', '구매확정 후 12시간 예치 뒤 전문가가 출금할 수 있습니다. 그 전까지는 잇고가 보관하며, 환불 요청이 접수되면 출금이 정지됩니다.'],
      ['구매확정을 안 누르면 어떻게 되나요?', '납품 후 5일이 지나면 자동으로 구매확정됩니다. 그 전에 수정 요청을 하거나 환불을 요청할 수 있습니다.'],
      ['견적 발송비는 무엇인가요?', '전문가가 견적을 보낼 때 분야별로 차감되는 비용입니다. 생활 1,500~2,500원, 디자인·IT 2,500~4,000원, 시공 4,000~6,000원이며, 48시간 동안 열람되지 않으면 100%, 열람 후 24시간 무응답이면 30%가 자동 환불됩니다.'],
      ['직거래를 제안받았어요.', '잇고는 채팅에서 연락처를 막지 않습니다. 다만 직접 거래는 사기·피싱에 노출되고, 문제가 생겨도 보호받기 어렵습니다. 안내 카드가 뜨면 안전결제 이용을 권장합니다.'],
    ];
    return `<div class="wrap narrow">
      <div class="pagehead"><h1>이용 안내</h1><p>잇고에서 거래할 때 알아두어야 할 기준입니다.</p></div>
      <div class="card pad-lg" style="margin-top:16px">
        <h3 style="font-size:16px;font-weight:780;letter-spacing:-.03em">돈의 흐름</h3>
        <div class="co-rows" style="margin-top:14px">
          <div class="r"><span class="k">상품·견적 금액</span><span class="v">100,000원</span></div>
          <div class="r"><span class="k">고객 수수료 2%</span><span class="v">+2,000원</span></div>
          <div class="r"><span class="k">고객 결제 금액</span><span class="v">102,000원</span></div>
          <div class="r"><span class="k">전문가 수수료 3%</span><span class="v">-3,000원</span></div>
          <div class="r total"><span class="k">전문가 정산</span><span class="v">97,000원</span></div>
        </div>
        <p class="f12 txt-mute mt12">부가세 포함 여부는 세무 검토 후 확정됩니다. 현재 데모는 포함가 기준입니다.</p>
      </div>
      <section class="sec">
        <div class="sec-head"><h2>자주 묻는 질문</h2></div>
        ${faqs.map(([q, a], i) => `<details class="card pad" style="margin-bottom:8px" ${i === 0 ? 'open' : ''}>
          <summary style="cursor:pointer;font-size:14px;font-weight:700;letter-spacing:-.03em;list-style:none;display:flex;gap:8px">${U.I('down', 15)}${esc(q)}</summary>
          <p class="f13 txt-sub" style="margin-top:10px;line-height:1.7;padding-left:23px">${esc(a)}</p></details>`).join('')}
      </section>
      <div style="height:40px"></div>
    </div>`;
  }

  /* ---------------- request wizard ---------------- */
  function startWizard(params) {
    wiz = {
      step: 0, cat: params.cat || null, sub: params.sub || null, answers: {}, region: '', district: '', date: '', budget: '',
      title: '', detail: '', phone: '010-0000-0000', code: '', codeSent: false, agree: false, mode: params.pro ? 'designated' : 'all', targetPro: params.pro || null,
    };
    if (wiz.cat && wiz.sub) {
      // 바로 질문 단계로
      wiz.step = 0;
    }
  }
  function wizSteps() {
    const qs = wiz.cat && wiz.sub ? S.questionsFor(wiz.cat, wiz.sub) : [];
    return [
      { k: 'cat', t: '분야 선택' },
      { k: 'sub', t: '세부 분야' },
      ...qs.map((q) => ({ k: 'q:' + q.id, t: '질문', q })),
      { k: 'region', t: '지역' },
      { k: 'date', t: '희망일' },
      { k: 'budget', t: '예산' },
      { k: 'detail', t: '요청 내용' },
      { k: 'verify', t: '휴대폰 인증' },
    ];
  }
  function viewRequest(params) {
    if (!wiz || (params.cat && wiz.cat !== params.cat) || (params.pro && wiz.targetPro !== params.pro)) startWizard(params);
    return renderWizard();
  }
  function renderWizard() {
    const steps = wizSteps();
    const total = steps.length;
    let idx = Math.min(wiz.step, total - 1);
    // cat/sub가 이미 정해진 경우 건너뛰기
    if (wiz.cat && wiz.sub && idx < 2) idx = 2;
    if (!wiz.sub && idx > 1) idx = 1;
    wiz.step = idx;
    const st = steps[idx];
    const pct = Math.round(((idx) / (total - 1)) * 100);
    const canNext = validateStep(st);
    let body = '';
    if (st.k === 'cat') {
      body = `<div class="stp-q">어떤 분야의 도움이 필요하세요?</div><p class="stp-sub">분야를 고르면 그 분야에 맞는 질문만 이어서 물어봅니다.</p>
        <div class="stp-cats">${S.CATS.map((c) => `<button class="stp-cat ${wiz.cat === c.id ? 'on' : ''}" data-wcat="${c.id}">${U.I(c.icon, 21)}<span>${esc(c.name)}</span></button>`).join('')}</div>`;
    } else if (st.k === 'sub') {
      const c = S.cat(wiz.cat);
      body = `<div class="stp-q">${esc(c.name)} 중 어떤 일인가요?</div><p class="stp-sub">세부 분야에 따라 견적을 보낼 수 있는 전문가가 달라집니다.</p>
        <div class="stp-chips">${c.subs.map((s) => `<button class="opt ${wiz.sub === s ? 'on' : ''}" style="width:auto;min-height:44px;padding:0 16px" data-wsub="${esc(s)}"><span class="tx"><b style="font-size:13.5px">${esc(s)}</b></span></button>`).join('')}</div>`;
    } else if (st.k.startsWith('q:')) {
      const q = st.q;
      if (q.type === 'date') {
        body = `<div class="stp-q">${esc(q.q)}</div><p class="stp-sub">정확하지 않아도 괜찮습니다. 전문가와 상담하며 조정할 수 있어요.</p>
          <div class="field" style="margin-top:20px"><input class="inp" type="date" id="wiz-date" value="${wiz.answers[q.id] || ''}"><p class="hint">희망일이 없으면 비워두셔도 됩니다.</p></div>`;
      } else if (q.type === 'multi') {
        body = `<div class="stp-q">${esc(q.q)}</div><div class="stp-opts">${q.opts.map((o) => `<button class="opt ${((wiz.answers[q.id] || []).includes(o.v)) ? 'on' : ''}" data-wmulti="${q.id}" data-v="${esc(o.v)}"><span class="rd"><i></i></span><span class="tx"><b>${esc(o.v)}</b>${o.d ? `<span>${esc(o.d)}</span>` : ''}</span></button>`).join('')}</div>`;
      } else {
        body = `<div class="stp-q">${esc(q.q)}</div><div class="stp-opts ${q.opts.length === 4 ? 'grid2' : ''}">${q.opts.map((o) => `<button class="opt ${wiz.answers[q.id] === o.v ? 'on' : ''}" data-wans="${q.id}" data-v="${esc(o.v)}"><span class="rd"><i></i></span><span class="tx"><b>${esc(o.v)}</b>${o.d ? `<span>${esc(o.d)}</span>` : ''}</span></button>`).join('')}</div>`;
      }
    } else if (st.k === 'region') {
      const regions = ['서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
      body = `<div class="stp-q">어디에서 진행하나요?</div><p class="stp-sub">지역을 기준으로 방문 가능한 전문가를 우선 배정합니다.</p>
        <div class="stp-chips">${regions.map((r) => `<button class="chip ${wiz.region === r ? 'on' : ''}" data-wregion="${r}">${r}</button>`).join('')}</div>
        <div class="field" style="margin-top:18px"><label>상세 지역 <span class="opt">선택</span></label><input class="inp" id="wiz-district" placeholder="예) 마포구 성산동" value="${esc(wiz.district)}"></div>`;
    } else if (st.k === 'date') {
      body = `<div class="stp-q">언제까지 진행하고 싶으세요?</div><p class="stp-sub">일정이 정해지지 않았다면 '상담 후 결정'을 골라주세요.</p>
        <div class="stp-chips">${['가능한 빨리', '1주 이내', '2주 이내', '한 달 이내', '상담 후 결정'].map((d) => `<button class="chip ${wiz.answers.__date === d ? 'on' : ''}" data-wdate="${d}">${d}</button>`).join('')}</div>
        <div class="field" style="margin-top:18px"><label>희망 날짜 <span class="opt">선택</span></label><input class="inp" type="date" id="wiz-date2" value="${wiz.date}"></div>`;
    } else if (st.k === 'budget') {
      body = `<div class="stp-q">예산은 어느 정도 생각하세요?</div><p class="stp-sub">예산을 알려주시면 조건에 맞는 견적만 도착합니다.</p>
        <div class="budget-chips">${['5만원 이하', '5만~10만원', '10만~20만원', '20만~50만원', '50만~100만원', '100만원 이상', '협의 가능'].map((b) => `<button class="chip ${wiz.budget === b ? 'on' : ''}" data-wbudget="${b}">${b}</button>`).join('')}</div>`;
    } else if (st.k === 'detail') {
      body = `<div class="stp-q">요청 내용을 적어주세요</div><p class="stp-sub">구체적일수록 정확한 견적이 옵니다. 최소 20자 이상.</p>
        <div class="field"><label>제목</label><input class="inp" id="wiz-title" value="${esc(wiz.title)}" placeholder="예) 카페 명함 디자인 200매"></div>
        <div class="field"><label>상세 내용</label><textarea class="inp" id="wiz-detail" placeholder="진행 상황, 원하는 스타일, 참고 자료 등을 알려주세요.">${esc(wiz.detail)}</textarea>
        <p class="hint">${U.I('lock', 12)} 연락처와 상세 주소는 결제 전까지 전문가에게 공개되지 않습니다.</p></div>`;
    } else if (st.k === 'verify') {
      body = `<div class="stp-q">마지막으로 본인 확인만 하면 끝나요</div><p class="stp-sub">번호는 요청 이력 관리에만 쓰이고, 전문가에게는 마스킹되어 보입니다.</p>
        <div class="verify-box">
          <label class="lab">휴대폰 번호</label>
          <div class="inp-row"><input class="inp" id="wiz-phone" value="${esc(wiz.phone)}" inputmode="numeric">
            <button class="btn btn-line" id="wiz-sendcode" style="flex:0 0 auto">${wiz.codeSent ? '다시 받기' : '인증번호 받기'}</button></div>
          ${wiz.codeSent ? `<div class="otp-row"><input id="wiz-code" maxlength="6" placeholder="6자리" value="${esc(wiz.code)}"><button class="btn btn-primary" id="wiz-verify" style="flex:0 0 auto">확인</button></div>
            <p class="hint">${wiz.verified ? '<span style="color:var(--green);font-weight:700">인증 완료</span>' : '문자로 받은 6자리 숫자를 입력해 주세요.'}</p>` : ''}
          <div class="stp-sum" style="background:var(--bg-2)">
            <div class="r"><span class="k">분야</span><span class="v">${esc(S.cat(wiz.cat).name)} · ${esc(wiz.sub)}</span></div>
            <div class="r"><span class="k">지역</span><span class="v">${esc(wiz.region || '-')} ${esc(wiz.district)}</span></div>
            <div class="r"><span class="k">예산</span><span class="v">${esc(wiz.budget || '협의')}</span></div>
            <div class="r"><span class="k">요청 방식</span><span class="v">${wiz.mode === 'designated' ? esc(S.pro(wiz.targetPro)?.store + ' 지정') : '전체 견적 (최대 5명)'}</span></div>
          </div>
          <label class="chk plain mt16 ${wiz.agree ? 'on' : ''}" id="wiz-agree"><span class="bx">${U.I('check', 12)}</span><span class="t"><b>개인정보 수집·이용에 동의합니다 (필수)</b><small>휴대폰 번호는 견적 알림과 이용 이력 관리에 사용됩니다.</small></span></label>
        </div>`;
    }
    return `<div class="wrap"><div class="stp-wrap">
      <div class="stp-bar">
        <div class="top">
          <button class="back" data-wback="1" aria-label="이전">${U.I('back', 19)}</button>
          <b style="font-size:14px;letter-spacing:-.03em">${wiz.cat ? esc(S.cat(wiz.cat).name) : '견적 요청'}</b>
          <span class="n">${idx + 1} / ${total}</span>
        </div>
        <div class="prog"><i style="width:${Math.max(6, pct)}%"></i></div>
      </div>
      <div class="stp-card">${body}</div>
      <div style="height:26px"></div>
    </div></div>
    <div class="stp-next"><div class="in">
      ${idx > 0 ? `<button class="btn btn-line prev" data-wback="1">이전</button>` : ''}
      ${st.k === 'verify'
        ? `<button class="btn btn-primary" id="wiz-submit" ${wiz.verified && wiz.agree ? '' : 'disabled'}>견적 요청 보내기</button>`
        : `<button class="btn btn-primary" data-wnext="1" ${canNext ? '' : 'disabled'}>${idx === 0 ? '시작하기' : '다음'}</button>`}
    </div></div>`;
  }
  function validateStep(st) {
    if (st.k === 'cat') return !!wiz.cat;
    if (st.k === 'sub') return !!wiz.sub;
    if (st.k.startsWith('q:')) { const q = st.q; if (q.type === 'date') return true; return !!wiz.answers[q.id]; }
    if (st.k === 'region') return !!wiz.region;
    if (st.k === 'date') return true;
    if (st.k === 'budget') return !!wiz.budget;
    if (st.k === 'detail') return wiz.title.trim().length > 1 && wiz.detail.trim().length >= 20;
    if (st.k === 'verify') return wiz.verified && wiz.agree;
    return true;
  }
  function wizardNext() {
    const steps = wizSteps();
    const st = steps[wiz.step];
    if (!validateStep(st)) { U.toast('먼저 선택해 주세요'); return; }
    if (st.k === 'detail') { wiz.title = (document.getElementById('wiz-title') || {}).value || wiz.title; wiz.detail = (document.getElementById('wiz-detail') || {}).value || wiz.detail; }
    if (st.k === 'region') { wiz.district = (document.getElementById('wiz-district') || {}).value || wiz.district; }
    if (st.k === 'date') { wiz.date = (document.getElementById('wiz-date2') || {}).value || wiz.date; }
    if (wiz.step >= steps.length - 1) return;
    wiz.step += 1;
    render();
  }
  function submitRequest() {
    if (!wiz.cat || !wiz.sub) { U.toast('분야를 다시 선택해 주세요'); return; }
    const answers = { ...wiz.answers };
    delete answers.__date;
    const r = S.addRequest({
      cat: wiz.cat, sub: wiz.sub, title: wiz.title || (S.cat(wiz.cat).name + ' 요청'), answers, region: (wiz.region + ' ' + wiz.district).trim(),
      date: wiz.date ? new Date(wiz.date).getTime() : Date.now() + 7 * S.DAY, budget: wiz.budget || '협의', detail: wiz.detail, mode: wiz.mode, targetPro: wiz.targetPro,
    });
    if (wiz.mode === 'designated' && wiz.targetPro) {
      const p = S.pro(wiz.targetPro);
      const t = S.ensureThread(r.id, p.id, S.db().customer.name);
      S.pushMsg(t.id, { from: 'system', kind: 'text', text: `${p.store}에 지정 견적을 요청했어요. 곧 답변이 도착합니다.` });
    }
    sessionStorage.setItem('itgo_last_req', r.id);
    nav('/req-done/' + r.id);
  }
  function viewReqDone(rid) {
    const r = S.request(rid); if (!r) return notFound();
    const qs = S.quotesOf(rid);
    return `<div class="wrap narrow"><div style="padding:56px 0 40px">
      <div class="card pad-lg center">
        <div style="width:56px;height:56px;border-radius:50%;background:var(--brand-50);color:var(--brand);display:grid;place-items:center;margin:0 auto">${U.I('check', 26)}</div>
        <h2 style="margin-top:16px;font-size:21px;font-weight:820;letter-spacing:-.045em">견적 요청을 보냈어요</h2>
        <p class="f13 txt-sub" style="margin-top:8px;line-height:1.65">${esc(r.title)}<br>요청번호 ${esc(r.no)} · ${esc(S.cat(r.cat).name)} · ${esc(r.region)}</p>
        <div class="note brand mt20" style="text-align:left">${U.I('info', 15)} 최대 5명의 전문가가 견적을 보냅니다. 보통 10분~4시간 안에 도착하고, 도착하면 알림으로 알려드려요.</div>
        <div id="done-quotes" style="margin-top:18px;text-align:left">
          ${qs.length ? qs.map((q) => `<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line-2)"><span class="f13 b6">${esc(S.pro(q.proId).store)}</span><span class="f14 price">${wonW(q.price)}</span></div>`).join('') : `<p class="f13 txt-mute center" style="padding:10px">견적을 기다리는 중입니다…</p>`}
        </div>
        <div style="display:flex;gap:8px;margin-top:22px">
          <a class="btn btn-line" href="#/home" style="flex:1">홈으로</a>
          <a class="btn btn-primary" href="#/req/${r.id}" style="flex:1.4">견적 확인하기</a>
        </div>
      </div>
      <p class="f12 txt-mute center" style="margin-top:14px">이 화면은 데모입니다. 실제 서비스에서는 카카오 알림톡으로도 알려드립니다.</p>
    </div></div>`;
  }
  const MSGS = {
    design: ['시안 먼저 보여드리고 방향 잡은 뒤 진행하겠습니다. 자료는 편하게 보내주세요.', '비슷한 업종 작업이 많아 방향 잡기 수월합니다. 예산 안에서 최대한 맞춰드릴게요.', '수정 포함해서 안내드린 금액입니다. 인쇄 전 교정본도 함께 확인하실 수 있어요.'],
    it: ['비슷한 구조의 사이트를 여러 번 만들었습니다. 필요한 기능만 정리해서 진행하겠습니다.', '디자인 시안 2개 먼저 보여드리고, 선택하신 방향으로 완성합니다.', '도메인·배포까지 포함한 금액입니다. 유지보수도 협의 가능합니다.'],
    move: ['방문 가능 일정 확인했습니다. 인원과 장비 포함한 금액입니다.', '주말도 가능합니다. 작업 전 체크리스트 보내드릴게요.', '추가금 없이 안내드린 금액으로 진행합니다.'],
    interior: ['실측 후 자재와 일정을 문서로 정리해 드립니다. 추가금이 생기지 않게 진행해요.', '부분 시공 전문이라 마감까지 꼼꼼하게 합니다.'],
    default: ['요청 내용 잘 봤습니다. 안내드린 금액으로 진행 가능합니다.', '일정 여유가 있어서 원하시는 날짜에 맞출 수 있습니다.', '자료가 부족하면 제가 먼저 정리 방향을 제안드리겠습니다.'],
  };
  function simulateQuotes(rid) {
    const r = S.request(rid); if (!r) return;
    const pool = S.db().pros.filter((p) => p.cat === r.cat && p.id !== wiz?.targetPro);
    const base = { '5만원 이하': 45000, '5만~10만원': 85000, '10만~20만원': 160000, '20만~50만원': 340000, '50만~100만원': 720000, '100만원 이상': 1300000, '협의 가능': 240000 }[r.budget] || 200000;
    const picks = pool.slice(0, 3);
    picks.forEach((p, i) => {
      const price = Math.round((base * (0.82 + i * 0.14)) / 1000) * 1000;
      const msgs = MSGS[r.cat] || MSGS.default;
      S.addQuote(r.id, p.id, price, 3 + i, msgs[i % msgs.length]);
    });
  }

  /* ---------------- request detail ---------------- */
  function viewReq(rid) {
    const r = S.request(rid); if (!r) return notFound();
    S.viewQuotes(rid);
    const qs = S.quotesOf(rid);
    const c = S.cat(r.cat);
    const sorted = qs.slice().sort((a, b) => state.revSort === 'price' ? a.price - b.price : state.revSort === 'rating' ? S.pro(b.proId).rating - S.pro(a.proId).rating : a.days - b.days);
    const answers = Object.entries(r.answers || {});
    return `<div class="wrap narrow">
      <div class="crumb" style="padding-top:16px"><a href="#/home">홈</a>${U.I('next', 11)}<a href="#/my?tab=requests">내 요청</a>${U.I('next', 11)}<span>${esc(r.no)}</span></div>
      <div class="req-head" style="margin-top:12px">
        <div class="top">${catBadge(c)}<span class="badge line">${esc(r.sub)}</span><span class="badge ${r.status === 'hired' ? 'green' : 'brand'}">${r.status === 'hired' ? '거래 성사' : r.status === 'quoted' ? '견적 도착' : '견적 대기'}</span>
          <span class="f12 txt-mute" style="margin-left:auto">${ago(r.createdAt)}</span></div>
        <h1>${esc(r.title)}</h1>
        <div class="req-meta" style="gap:6px"><span class="pill">${esc(r.region)}</span><span class="pill">예산 ${esc(r.budget)}</span><span class="pill">희망 ${r.date ? dstr(r.date) : '협의'}</span><span class="pill">${r.mode === 'designated' ? '지정 견적' : '전체 견적 · 최대 5명'}</span></div>
        ${answers.length ? `<div class="req-answers">${answers.map(([k, v]) => {
          const qs2 = S.questionsFor(r.cat, r.sub).find((q) => q.id === k);
          return `<div class="a"><span class="k">${esc(qs2 ? qs2.q.replace(/\?$/, '') : k)}</span><span class="v">${esc(Array.isArray(v) ? v.join(', ') : v)}</span></div>`;
        }).join('')}</div>` : ''}
        <div class="req-detail">${esc(r.detail)}</div>
        <div class="note mt16">${U.I('lock', 15)} 연락처는 결제 전까지 전문가에게 공개되지 않습니다. 요청은 ${esc(r.customer.name)}님 명의로 등록되었어요.</div>
      </div>

      ${qs.length ? `
      <div class="quote-sort"><h2>받은 견적 ${qs.length}</h2>
        <div class="seg">
          <button class="${state.revSort === 'price' ? 'on' : ''}" data-revsort="price">낮은 금액</button>
          <button class="${state.revSort === 'rating' ? 'on' : ''}" data-revsort="rating">평점</button>
          <button class="${state.revSort === 'days' ? 'on' : ''}" data-revsort="days">빠른 작업</button>
        </div>
      </div>
      <div style="margin-top:12px">
      ${sorted.map((q, i) => {
        const p = S.pro(q.proId);
        const best = state.revSort === 'price' && i === 0;
        return `<div class="qcard ${best ? 'best' : ''}">
          <div class="qc-top">
            <span class="av" style="background:${p.color}">${U.initial(p.store)}</span>
            <div class="qc-pro">
              <div class="nm">${esc(p.store)} ${proBadges(p, 2)} ${best ? '<span class="badge brand">최저가</span>' : ''}</div>
              <div class="mt"><span>★ ${p.rating} (${won(p.reviews)})</span><span>·</span><span>응답 ${p.resp}분</span><span>·</span><span>고용 ${won(p.hired)}회</span></div>
            </div>
            <div class="qc-price"><b>${won(q.price)}<small>원</small></b><span>${q.days}일 소요</span></div>
          </div>
          <div class="qc-msg">${esc(q.message)}</div>
          <div class="qc-meta"><span class="badge line">수정 포함</span><span class="badge line">안전결제</span><span class="badge line">${esc(S.cat(r.cat).name)}</span></div>
          <div class="qc-foot">
            <button class="btn btn-line btn-sm" data-chat-pro="${p.id}">${U.I('chat', 15)} 채팅</button>
            <a class="btn btn-soft btn-sm" href="#/pro/${p.id}">프로필</a>
            <button class="btn btn-primary btn-sm" data-hire="${q.id}" style="flex:1.4">견적 수락</button>
          </div>
          <p class="qc-note">결제 시 수수료 2%가 더해집니다 · 총 ${wonW(q.price + Math.round(q.price * 0.02))}</p>
        </div>`;
      }).join('')}
      </div>
      <div class="note mt16">${U.I('info', 15)} 견적을 열람하면 전문가에게 열람 사실이 전달됩니다. 24시간 안에 답하지 않으면 전문가에게 발송비 30%가 환불됩니다.</div>
      ` : `<div class="card pad-lg center" style="margin-top:22px">
        <div style="width:52px;height:52px;border-radius:50%;background:var(--brand-50);color:var(--brand);display:grid;place-items:center;margin:0 auto">${U.I('refresh', 24)}</div>
        <h3 style="margin-top:14px;font-size:17px;font-weight:780;letter-spacing:-.04em">견적을 기다리고 있어요</h3>
        <p class="f13 txt-sub" style="margin-top:6px;line-height:1.6">보통 10분에서 4시간 안에 도착합니다.<br>도착하면 채팅과 알림으로 알려드릴게요.</p>
        <div class="mt16"><button class="btn btn-line btn-sm" id="sim-quotes" data-sim="${r.id}">${U.I('refresh', 15)} 견적 도착 시뮬레이션</button></div>
      </div>`}
      <div class="od-actions" style="margin-top:22px">
        <a class="btn btn-line" href="#/request">새 요청서 작성</a>
        <a class="btn btn-line" href="#/my?tab=requests">내 요청 목록</a>
      </div>
      <div style="height:40px"></div>
    </div>`;
  }

  /* ---------------- checkout ---------------- */
  function viewCheckout(pid) {
    const p = S.product(pid); if (!p) return notFound();
    let sel = null;
    try { sel = JSON.parse(sessionStorage.getItem('itgo_buy') || 'null'); } catch (e) { }
    if (!sel || sel.pid !== pid) sel = { pid, tier: state.buyTier[pid] || 'DELUXE', opts: state.buyOpts[pid] || [] };
    const calc = S.calcOrder(pid, sel.tier, sel.opts || []);
    const coupon = S.db().customer.coupons[0];
    const discount = coupon ? Math.round(calc.subtotal * coupon.off) : 0;
    const feeC = Math.round((calc.subtotal - discount) * 0.02);
    const total = calc.subtotal - discount + feeC;
    const t = p.tiers[sel.tier];
    const pr = S.pro(p.proId);
    return `<div class="wrap co-wrap">
      <div>
        <div class="pagehead" style="padding-top:6px"><h1>주문 / 결제</h1><p>결제대금은 구매확정 전까지 잇고가 안전하게 보관합니다.</p></div>
        <div class="co-card" style="margin-top:16px">
          <h3>${U.I('store', 17)} 주문 상품</h3>
          <div class="co-prod">
            <img src="assets/img/${p.thumb}" alt="">
            <div class="grow">
              <div class="t">${esc(p.title)}</div>
              <div class="m">${sel.tier} · ${esc(t.name)} · ${calc.days}일</div>
              <div class="p">${won(calc.subtotal)}원</div>
            </div>
          </div>
          ${(calc.opts || []).length ? `<div class="hr"></div><div class="co-rows">${calc.opts.map((o) => `<div class="r"><span class="k">${esc(o.name)}</span><span class="v">+${wonW(o.add)}</span></div>`).join('')}</div>` : ''}
          <div class="hr"></div>
          <div class="row" style="gap:8px"><span class="av sm" style="background:${pr.color}">${U.initial(pr.store)}</span><span class="f13 b6">${esc(pr.store)}</span><span class="f12 txt-mute">· 응답 ${pr.resp}분</span></div>
        </div>

        <div class="co-card">
          <h3>${U.I('coupon', 17)} 쿠폰</h3>
          ${coupon ? `<label class="chk on" id="use-coupon"><span class="bx">${U.I('check', 12)}</span><span class="t"><b>${esc(coupon.name)}</b><small>최소 결제 ${wonW(coupon.min)} · ${dstr(coupon.exp)}까지</small></span><span class="p">-${won(discount)}원</span></label>` : `<p class="f13 txt-mute">사용 가능한 쿠폰이 없습니다.</p>`}
        </div>

        <div class="co-card">
          <h3>${U.I('wallet', 17)} 결제 수단</h3>
          <div class="pay-methods" id="pay-methods">
            <div class="pay on" data-pay="잇고페이 가상계좌"><span class="rd"><i></i></span><span class="nm">잇고페이 가상계좌</span><span class="tag">입금 확인 후 진행</span></div>
            <div class="pay" data-pay="신용·체크카드"><span class="rd"><i></i></span><span class="nm">신용·체크카드</span><span class="tag">카드 수수료 별도</span></div>
            <div class="pay" data-pay="토스페이"><span class="rd"><i></i></span><span class="nm">토스페이</span><span class="tag">간편결제</span></div>
          </div>
          <div class="agree">
            <label class="chk plain" id="ag1"><span class="bx">${U.I('check', 12)}</span><span class="t"><b>주문 내용 및 취소·환불 규정을 확인했습니다 (필수)</b></span></label>
            <label class="chk plain" id="ag2"><span class="bx">${U.I('check', 12)}</span><span class="t"><b>결제대금 보관 및 구매확정 절차에 동의합니다 (필수)</b></span></label>
          </div>
        </div>
      </div>

      <aside class="co-sum">
        <div class="co-card">
          <h3>결제 금액</h3>
          <div class="co-rows">
            <div class="r"><span class="k">상품 금액</span><span class="v">${wonW(calc.subtotal)}</span></div>
            ${discount ? `<div class="r"><span class="k">쿠폰 할인</span><span class="v" style="color:var(--red)">-${wonW(discount)}</span></div>` : ''}
            <div class="r"><span class="k">고객 수수료 2%</span><span class="v">+${wonW(feeC)}</span></div>
            <div class="r total"><span class="k">총 결제금액</span><span class="v">${wonW(total)}</span></div>
          </div>
          <div class="fee-box">
            이 거래의 총 수수료는 <b>5%</b>입니다. 고객 <b>2%(${wonW(feeC)})</b>는 결제 시 더해지고, 전문가 <b>3%(${wonW(Math.round((calc.subtotal - discount) * 0.03))})</b>는 정산에서 차감됩니다.
          </div>
          <button class="btn btn-primary btn-lg btn-block mt16" id="pay-btn" disabled><span class="only-desk">${wonW(total)} </span>결제하기</button>
          <p class="buy-note" style="margin-top:10px">결제 후 전문가가 작업을 시작합니다.<br>납품까지 평균 ${calc.days}일 소요됩니다.</p>
        </div>
      </aside>
    </div>`;
  }

  /* ---------------- order detail ---------------- */
  function viewOrder(oid) {
    const o = S.order(oid); if (!o) return notFound();
    const p = o.productId ? S.product(o.productId) : null;
    const pr = S.pro(o.proId);
    const steps = [['paid', '결제완료'], ['working', '작업중'], ['delivered', '납품완료'], ['confirmed', '구매확정']];
    const orderIdx = o.status === 'paid' ? 0 : o.status === 'working' ? 1 : o.status === 'revision' ? 1 : o.status === 'delivered' ? 2 : 3;
    const autoAt = o.deliveredAt ? o.deliveredAt + 5 * S.DAY : null;
    const reviews = S.db().reviews.filter((r) => r.orderId === o.id);
    return `<div class="wrap narrow" style="max-width:860px">
      <div class="crumb" style="padding-top:16px"><a href="#/home">홈</a>${U.I('next', 11)}<a href="#/my?tab=orders">주문 내역</a>${U.I('next', 11)}<span>${esc(o.no)}</span></div>
      <div class="od-head" style="margin-top:12px">
        <div class="top"><span class="badge ${o.status === 'confirmed' ? 'green' : o.status === 'delivered' ? 'brand' : 'amber'}">${{ paid: '결제완료', working: '작업중', revision: '수정 요청', delivered: '납품완료', confirmed: '구매확정' }[o.status]}</span>
          <span class="f12 txt-mute" style="margin-left:auto">${S.dtstr(o.createdAt)}</span></div>
        <h1>${esc(o.title)}</h1>
        <div class="od-no">주문번호 ${esc(o.no)} · ${esc(pr.store)} · ${o.tier === 'QUOTE' ? '견적 거래' : o.tier}</div>
        <div class="od-steps">
          ${steps.map(([k, t], i) => `<div class="od-step ${i < orderIdx ? 'done' : i === orderIdx ? 'on' : ''}"><div class="dot">${i < orderIdx ? U.I('check', 13) : i + 1}</div><b>${t}</b></div>`).join('')}
        </div>
        ${o.status === 'delivered' ? `<div class="countdown mt16">${U.I('clock', 16)}<div>구매확정까지 <b>${left(autoAt - Date.now())}</b> 남았어요.<br><span style="font-size:11.5px;opacity:.85">5일이 지나면 자동으로 확정됩니다.</span></div></div>` : ''}
        ${o.status === 'confirmed' ? `<div class="countdown mt16" style="background:var(--green-50);color:#0A6B4E">${U.I('check', 16)}<div>구매확정된 주문입니다.<br><span style="font-size:11.5px;opacity:.85">전문가는 12시간 뒤 정산금을 출금할 수 있어요.</span></div></div>` : ''}
        <div class="od-actions">
          ${o.status === 'delivered' ? `<button class="btn btn-line" data-revision="${o.id}">수정 요청</button><button class="btn btn-primary" data-confirm="${o.id}">구매 확정</button>` : ''}
          ${o.status === 'working' || o.status === 'paid' ? `<button class="btn btn-line" data-chat-pro="${pr.id}">${U.I('chat', 16)} 전문가와 채팅</button>` : ''}
          ${o.status === 'confirmed' && !reviews.length ? `<button class="btn btn-primary" data-review="${o.id}">후기 작성하기</button>` : ''}
          ${o.status === 'confirmed' ? `<button class="btn btn-line" data-chat-pro="${pr.id}">${U.I('chat', 16)} 채팅</button>` : ''}
        </div>
      </div>

      <div class="co-card" style="margin-top:12px">
        <h3>${U.I('truck', 17)} 진행 상황</h3>
        <div class="timeline">
          ${o.timeline.map((t, i) => `<div class="tl-item ${i < o.timeline.length - 1 ? 'done' : ''}"><div class="tl-dot"></div><div class="tl-body"><b>${esc(t.t)}</b><span>${S.dtstr(t.at)}</span></div></div>`).join('')}
        </div>
        ${o.deliveredAt && o.status !== 'confirmed' ? `<div class="timeline"><div class="tl-item"><div class="tl-dot" style="border-color:var(--line-3)"></div><div class="tl-body"><b>구매확정 예정</b><span>${S.dtstr(autoAt)} (5일 자동확정)</span></div></div></div>` : ''}
      </div>

      <div class="co-card" style="margin-top:12px">
        <h3>${U.I('receipt', 17)} 결제 내역</h3>
        <div class="co-rows">
          <div class="r"><span class="k">상품 금액 (${o.tier === 'QUOTE' ? '견적' : o.tier})</span><span class="v">${wonW(o.amount.base)}</span></div>
          ${o.amount.opt ? `<div class="r"><span class="k">추가 옵션</span><span class="v">${wonW(o.amount.opt)}</span></div>` : ''}
          <div class="r"><span class="k">고객 수수료 2%</span><span class="v">${wonW(o.amount.feeCustomer)}</span></div>
          <div class="r total"><span class="k">결제 금액</span><span class="v">${wonW(o.amount.total)}</span></div>
        </div>
        <div class="fee-box">전문가 정산액은 ${wonW(o.amount.payout)}입니다. (전문가 수수료 3% ${wonW(o.amount.feePro)} 차감)</div>
      </div>

      ${reviews.length ? `<div class="co-card" style="margin-top:12px"><h3>${U.I('star', 17)} 내가 쓴 후기</h3>
        ${reviews.map((r) => `<div class="rev" style="padding-top:0"><span class="av" style="background:#4E5968">${U.initial(r.name)}</span><div class="body"><div class="top"><span class="nm">${esc(r.name)}</span>${U.stars(r.rating)}<span class="date">${dstr(r.at)}</span></div><p class="txt">${esc(r.text)}</p></div></div>`).join('')}
      </div>` : ''}
      <div style="height:40px"></div>
    </div>`;
  }

  /* ---------------- chat ---------------- */
  function viewChat(tid) {
    const db = S.db();
    const threads = db.threads.slice().sort((a, b) => {
      const la = a.messages.length ? a.messages[a.messages.length - 1].at : a.createdAt;
      const lb = b.messages.length ? b.messages[b.messages.length - 1].at : b.createdAt;
      return lb - la;
    });
    const isMobile = window.matchMedia('(max-width:900px)').matches;
    if (!tid && threads.length && !isMobile) tid = threads[0].id;
    const t = tid ? S.thread(tid) : null;
    if (t) S.markRead(t.id, 'customer');
    const list = `<div class="chat-list">
      <div class="h"><b>채팅</b><span class="badge brand" style="margin-left:auto">${threads.length}</span></div>
      <div class="items">
        ${threads.map((x) => {
          const p = S.pro(x.proId);
          const last = x.messages[x.messages.length - 1];
          const un = x.readByCustomer < x.messages.length && last && last.from === 'pro';
          return `<div class="chat-item ${t && x.id === t.id ? 'on' : ''}" data-thread="${x.id}">
            <span class="av" style="background:${p.color}">${U.initial(p.store)}</span>
            <div class="body"><div class="nm">${esc(p.store)}<span>${last ? ago(last.at) : ''}</span></div>
              <div class="last">${last ? esc(last.kind === 'quote' ? '견적서가 도착했어요' : last.kind === 'order' ? '주문이 결제되었어요' : (last.from === 'customer' ? '나: ' : '') + last.text) : '대화를 시작해 보세요'}</div></div>
            ${un ? '<span class="unread">1</span>' : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
    const room = t ? (() => {
      const p = S.pro(t.proId);
      return `<div class="chat-room">
        <div class="chat-head">
          <a class="icon-btn chat-back" href="#/chat" aria-label="목록으로">${U.I('back', 18)}</a>
          <span class="av" style="background:${p.color}">${U.initial(p.store)}</span>
          <div><div class="nm">${esc(p.store)}</div><div class="sub">${t.requestId ? '견적 요청 · ' + esc(S.request(t.requestId)?.no || '') : '주문 관련 대화'}</div></div>
          <div class="acts"><a class="btn btn-xs btn-line" href="#/pro/${p.id}">프로필</a><a class="btn btn-xs btn-soft" href="#/p/${S.db().products.find(x => x.proId === p.id)?.id || ''}">서비스</a></div>
        </div>
        <div class="chat-body" id="chat-body">
          ${t.messages.map((m) => {
            if (m.from === 'system') {
              if (m.kind === 'quote') return `<div class="msg sys"><div class="sys-card quote">${U.I('receipt', 15)}<div class="f12 txt-mute">${esc(p.store)}</div><div class="q">${wonW(m.amount)}</div><div class="m">작업일 ${m.days}일 · 안전결제</div><div class="mt8"><a class="btn btn-xs btn-primary" href="#/req/${t.requestId || ''}">견적서 보기</a></div></div></div>`;
              if (m.kind === 'order') return `<div class="msg sys"><div class="sys-card">${U.I('check', 15)}<div>${esc(m.text)}${m.amount ? `<br><b>${wonW(m.amount)}</b>` : ''}</div></div></div>`;
              return `<div class="msg sys"><div class="sys-card guide">${U.I('shield', 16)}<div><b>잇고 알리미</b>${esc(m.text)}</div></div></div>`;
            }
            const mine = m.from === 'customer';
            return `<div class="msg ${mine ? 'me' : ''}">${mine ? '' : `<span class="av" style="background:${p.color}">${U.initial(p.store)}</span>`}
              <div class="tm">${ago(m.at)}</div><div class="bubble">${esc(m.text)}</div></div>`;
          }).join('')}
        </div>
        <div class="chat-input">
          <textarea id="chat-text" rows="1" placeholder="메시지를 입력하세요"></textarea>
          <button class="send" id="chat-send">${U.I('send', 19)}</button>
        </div>
      </div>`;
    })() : `<div class="chat-room chat-empty">전문가와의 대화가 여기에 표시됩니다</div>`;
    return `<div class="wrap" style="padding-top:14px">
      <div class="chat-wrap ${tid ? '' : 'list-mode'}" id="chat-wrap">${list}${room}</div>
      <div style="height:20px"></div>
    </div>`;
  }

  /* ---------------- my ---------------- */
  function viewMy(params) {
    const db = S.db();
    const c = db.customer;
    const tab = params.tab || state.myTab;
    state.myTab = tab;
    const orders = db.orders.filter((o) => o.customer === c.name);
    const requests = db.requests.filter((r) => r.customer.name === c.name);
    const likes = db.products.filter((p) => c.liked.includes(p.id));
    const reviews = db.reviews.filter((r) => r.name === c.name);
    const qCount = requests.reduce((a, r) => a + S.quotesOf(r.id).length, 0);
    const statusBadge = (o) => `<span class="badge ${o.status === 'confirmed' ? 'green' : o.status === 'delivered' ? 'brand' : 'amber'}">${{ paid: '결제완료', working: '작업중', revision: '수정 요청', delivered: '납품완료', confirmed: '구매확정' }[o.status]}</span>`;
    const tabs = [['orders', `주문 ${orders.length}`], ['requests', `견적 요청 ${requests.length}`], ['likes', `찜 ${likes.length}`], ['coupons', `쿠폰 ${c.coupons.length}`], ['reviews', `후기 ${reviews.length}`]];
    let content = '';
    if (tab === 'orders') {
      content = orders.length ? `<div class="mylist">${orders.map((o) => {
        const p = o.productId ? S.product(o.productId) : null;
        return `<div class="row" data-go="#/order/${o.id}" style="cursor:pointer">
          <img class="thumb" src="assets/img/${p ? p.thumb : S.product('pd_card').thumb}" alt="">
          <div class="body"><div class="ttl">${esc(o.title)}</div><div class="mt"><span>${o.tier === 'QUOTE' ? '견적 거래' : o.tier}</span><span>·</span><span>${S.dtstr(o.createdAt)}</span></div></div>
          <div class="right">${statusBadge(o)}<div class="f14 price" style="margin-top:6px">${wonW(o.amount.total)}</div></div>
        </div>`;
      }).join('')}</div>` : U.empty('아직 주문이 없어요', '마음에 드는 서비스를 찾아 바로 구매해 보세요.', `<div class="mt16"><a class="btn btn-primary" href="#/search">서비스 둘러보기</a></div>`);
    } else if (tab === 'requests') {
      content = requests.length ? `<div class="mylist">${requests.map((r) => `<div class="row" data-go="#/req/${r.id}" style="cursor:pointer">
        <div class="body"><div class="ttl">${esc(r.title)}</div><div class="mt"><span>${esc(S.cat(r.cat).name)}</span><span>·</span><span>${esc(r.region)}</span><span>·</span><span>${ago(r.createdAt)}</span></div></div>
        <div class="right"><span class="badge ${S.quotesOf(r.id).length ? 'brand' : ''}">견적 ${S.quotesOf(r.id).length}</span></div>
      </div>`).join('')}</div>` : U.empty('요청한 견적이 없어요', '요청서를 쓰면 최대 5명의 전문가가 견적을 보냅니다.', `<div class="mt16"><a class="btn btn-primary" href="#/request">견적 요청하기</a></div>`);
    } else if (tab === 'likes') {
      content = likes.length ? `<div class="grid-svc">${likes.map((p) => svcCard(p)).join('')}</div>` : U.empty('찜한 서비스가 없어요', '마음에 드는 서비스의 하트를 눌러두면 여기 모아둡니다.');
    } else if (tab === 'coupons') {
      content = c.coupons.length ? `<div class="stack">${c.coupons.map((x) => `<div class="card pad" style="display:flex;gap:14px;align-items:center">
        <div style="width:52px;height:52px;border-radius:14px;background:var(--brand-50);color:var(--brand);display:grid;place-items:center">${U.I('coupon', 24)}</div>
        <div class="grow"><b style="font-size:14.5px;letter-spacing:-.03em">${esc(x.name)}</b><div class="f12 txt-mute" style="margin-top:4px">최소 결제 ${wonW(x.min)} · ${dstr(x.exp)}까지</div></div>
        <span class="badge brand">${Math.round(x.off * 100)}%</span></div>`).join('')}</div>` : U.empty('사용 가능한 쿠폰이 없어요', '첫 구매·후기 작성 시 쿠폰이 발급됩니다.');
    } else {
      content = reviews.length ? `<div class="mylist">${reviews.map((r) => `<div class="row">
        <div class="body"><div class="ttl">${esc(S.product(r.productId)?.title || '')}</div><div class="mt">${U.stars(r.rating)}<span>${dstr(r.at)}</span></div><p class="f13 txt-sub mt8">${esc(r.text)}</p></div>
        <div class="right">${r.rating}.0</div></div>`).join('')}</div>` : U.empty('작성한 후기가 없어요', '구매확정 후 후기를 남기면 감사 쿠폰을 드립니다.');
    }
    return `<div class="wrap narrow" style="max-width:860px">
      <div class="pagehead" style="padding-bottom:0"><h1>마이페이지</h1></div>
      <div class="my-head" style="margin-top:14px">
        <span class="av" style="background:#2F6BFF">김</span>
        <div><div class="nm">${esc(c.name)} <span class="badge green">본인인증</span></div>
          <div class="mt">${esc(c.phone)} · 잇고 ${c.uses}회 이용 고객 · 완료 ${c.done}건</div></div>
        <div class="acts"><a class="btn btn-line btn-sm" href="#/request">새 요청</a><a class="btn btn-soft btn-sm" href="#/chat">채팅</a></div>
      </div>
      <div class="my-stats">
        <div class="my-stat" data-mytab="orders"><div class="k">진행 중 주문</div><div class="v">${orders.filter((o) => o.status !== 'confirmed').length}</div></div>
        <div class="my-stat" data-mytab="requests"><div class="k">받은 견적</div><div class="v">${qCount}</div></div>
        <div class="my-stat" data-mytab="likes"><div class="k">찜한 서비스</div><div class="v">${likes.length}</div></div>
        <div class="my-stat" data-mytab="coupons"><div class="k">사용 가능 쿠폰</div><div class="v">${c.coupons.length}</div></div>
      </div>
      <div class="my-tabs"><div class="tabs-line">${tabs.map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-mytab="${k}">${t}</button>`).join('')}</div></div>
      <div style="margin-top:16px">${content}</div>
      <div style="height:40px"></div>
    </div>`;
  }

  /* ---------------- not found ---------------- */
  function notFound() {
    return `<div class="wrap"><div style="padding:80px 0">${U.empty('페이지를 찾을 수 없어요', '주소가 바뀌었거나 삭제된 페이지입니다.', `<div class="mt16"><a class="btn btn-primary" href="#/home">홈으로</a></div>`)}</div></div>`;
  }

  /* ---------------- router ---------------- */
  function parseHash() {
    let h = location.hash.replace(/^#/, '') || '/home';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = {};
    if (qs) qs.split('&').forEach((kv) => { const [k, v] = kv.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { parts, params, path };
  }
  let lastPath = null;
  function render() {
    const { parts, params, path } = parseHash();
    const head = parts[0] || 'home';
    if (lastPath && lastPath !== path) window.scrollTo({ top: 0 });
    lastPath = path;
    let html = '';
    switch (head) {
      case 'home': html = viewHome(); break;
      case 'search': html = viewSearch(params); break;
      case 'cat': html = viewCat(parts[1]); break;
      case 'pros': html = viewPros(); break;
      case 'pro': html = viewPro(parts[1]); break;
      case 'p': html = viewProduct(parts[1]); state.galIdx = 0; break;
      case 'request': html = viewRequest(params); break;
      case 'req': html = viewReq(parts[1]); break;
      case 'req-done': html = viewReqDone(parts[1]); break;
      case 'checkout': html = viewCheckout(parts[1]); break;
      case 'order': html = viewOrder(parts[1]); break;
      case 'chat': html = viewChat(parts[1]); break;
      case 'my': html = viewMy(params); break;
      case 'guide': html = viewGuide(); break;
      default: html = notFound();
    }
    document.body.classList.toggle('no-tab', ['p', 'checkout', 'request', 'req-done'].includes(head));
    document.body.classList.toggle('hide-ft', ['p', 'checkout'].includes(head));
    app.innerHTML = html;
    // nav active
    document.querySelectorAll('.hd-nav a').forEach((a) => {
      const k = a.getAttribute('data-nav');
      a.classList.toggle('on', (head === 'request' && k === 'request') || (head === 'search' && k === 'search') || ((head === 'pros' || head === 'pro') && k === 'pros'));
    });
    document.querySelectorAll('.tabbar a').forEach((a) => {
      const k = a.getAttribute('data-tab');
      a.classList.toggle('on', (head === 'home' && k === 'home') || ((head === 'search' || head === 'cat' || head === 'p') && k === 'search') || ((head === 'request' || head === 'req' || head === 'req-done') && k === 'request') || ((head === 'chat') && k === 'chat') || ((head === 'my' || head === 'order' || head === 'checkout') && k === 'my'));
    });
    refreshTabBadge();
    bindPage(parts, params);
  }

  /* ---------------- events ---------------- */
  function bindPage(parts, params) {
    const head = parts[0] || 'home';
    // home search
    const hf = document.getElementById('hero-form');
    if (hf) hf.addEventListener('submit', (e) => { e.preventDefault(); const q = document.getElementById('hero-q').value.trim(); nav('/search' + (q ? '?q=' + encodeURIComponent(q) : '')); });
    const lf = document.getElementById('list-search');
    if (lf) lf.addEventListener('submit', (e) => { e.preventDefault(); const q = document.getElementById('list-q').value.trim(); nav('/search' + (q ? '?q=' + encodeURIComponent(q) : '')); });

    // wizard
    if (head === 'request') bindWizard();

    // product
    if (head === 'p') bindProduct(parts[1]);

    // checkout
    if (head === 'checkout') bindCheckout(parts[1]);

    // chat
    if (head === 'chat') bindChat(parts[1]);

    // scroll to section
    document.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
      const el = document.getElementById(b.dataset.jump);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
      document.querySelectorAll('#pd-tabs button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
    }));
    // mobile chat back button
    const body = document.getElementById('chat-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  // 전역 위임 (동적 요소)
  document.addEventListener('click', (e) => {
    const t = e.target;
    const like = t.closest('[data-like]');
    if (like) { e.preventDefault(); e.stopPropagation(); const on = S.toggleLike(like.dataset.like); U.toast(on ? '찜한 서비스에 담았어요' : '찜을 해제했어요'); if (parseHash().parts[0] === 'p') render(); else like.classList.toggle('on', on); return; }
    const fcat = t.closest('[data-fcat]');
    if (fcat) { state.catFilter = fcat.dataset.fcat; render(); return; }
    const sort = t.closest('[data-sort]');
    if (sort) { state.sort = sort.dataset.sort; render(); return; }
    const revsort = t.closest('[data-revsort]');
    if (revsort) { state.revSort = revsort.dataset.revsort; render(); return; }
    const mytab = t.closest('[data-mytab]');
    if (mytab) { state.myTab = mytab.dataset.mytab; history.replaceState(null, '', '#/my?tab=' + state.myTab); render(); return; }
    const tier = t.closest('[data-tier]');
    if (tier) { const pid = parseHash().parts[1]; state.buyTier[pid] = tier.dataset.tier; render(); return; }
    const tierset = t.closest('[data-tierset]');
    if (tierset) { const pid = tierset.dataset.buy; state.buyTier[pid] = tierset.dataset.tierset; }
    const opt = t.closest('[data-opt]');
    if (opt) { const pid = parseHash().parts[1]; const arr = state.buyOpts[pid] || []; const id = opt.dataset.opt; const i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); else arr.push(id); state.buyOpts[pid] = arr; render(); return; }
    const gal = t.closest('[data-gal]');
    if (gal) { state.galIdx = Number(gal.dataset.gal); render(); return; }
    const buy = t.closest('[data-buy]');
    if (buy) {
      const pid = buy.dataset.buy;
      const tier = buy.dataset.tierset || state.buyTier[pid] || 'DELUXE';
      if (buy.dataset.tierset) state.buyTier[pid] = tier;
      sessionStorage.setItem('itgo_buy', JSON.stringify({ pid, tier, opts: state.buyOpts[pid] || [] }));
      nav('/checkout/' + pid); return;
    }
    const chatPro = t.closest('[data-chat-pro]');
    if (chatPro) {
      e.preventDefault();
      const pid = chatPro.dataset.chatPro;
      const reqQ = parseHash().params.q;
      const th = S.ensureThread(null, pid, S.db().customer.name);
      S.save();
      nav('/chat/' + th.id); return;
    }
    const thread = t.closest('[data-thread]');
    if (thread) { nav('/chat/' + thread.dataset.thread); return; }
    const hire = t.closest('[data-hire]');
    if (hire) { hireFlow(hire.dataset.hire); return; }
    const sim = t.closest('[data-sim]');
    if (sim) { const rid = sim.dataset.sim; sim.textContent = '견적을 불러오는 중…'; simulateQuotes(rid); setTimeout(() => { U.toast('새 견적이 도착했어요'); render(); }, 700); return; }
    const conf = t.closest('[data-confirm]');
    if (conf) { confirmOrderFlow(conf.dataset.confirm); return; }
    const rev = t.closest('[data-revision]');
    if (rev) { revisionFlow(rev.dataset.revision); return; }
    const review = t.closest('[data-review]');
    if (review) { reviewFlow(review.dataset.review); return; }
    const del = t.closest('[data-share]');
    if (del) { U.toast('링크를 복사했어요 (데모)'); return; }
    const optSheet = t.closest('[data-opt-sheet]');
    if (optSheet) { openOptionSheet(optSheet.dataset.optSheet); return; }
  });

  /* ---------------- wizard events ---------------- */
  function bindWizard() {
    const doNext = () => wizardNext();
    document.querySelectorAll('[data-wnext]').forEach((b) => b.addEventListener('click', doNext));
    document.querySelectorAll('[data-wback]').forEach((b) => b.addEventListener('click', () => {
      if (wiz.step === 0) { nav('/home'); return; }
      if (wiz.step === 2 && wiz.cat && wiz.sub) { wiz.sub = null; }
      wiz.step = Math.max(0, wiz.step - 1); render();
    }));
    document.querySelectorAll('[data-wcat]').forEach((b) => b.addEventListener('click', () => {
      wiz.cat = b.dataset.wcat; wiz.sub = null; wiz.answers = {}; wiz.step = 1; render();
    }));
    document.querySelectorAll('[data-wsub]').forEach((b) => b.addEventListener('click', () => {
      wiz.sub = b.dataset.wsub; wiz.step = 2;
      if (!wiz.title) wiz.title = wiz.sub + ' 문의';
      render();
    }));
    document.querySelectorAll('[data-wans]').forEach((b) => b.addEventListener('click', () => {
      wiz.answers[b.dataset.wans] = b.dataset.v;
      render();
      setTimeout(() => { if (validateStep(wizSteps()[wiz.step])) wizardNext(); }, 160);
    }));
    document.querySelectorAll('[data-wmulti]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.wmulti; const arr = wiz.answers[id] || [];
      const i = arr.indexOf(b.dataset.v); if (i >= 0) arr.splice(i, 1); else arr.push(b.dataset.v);
      wiz.answers[id] = arr; render();
    }));
    document.querySelectorAll('[data-wregion]').forEach((b) => b.addEventListener('click', () => { wiz.region = b.dataset.wregion; render(); }));
    document.querySelectorAll('[data-wdate]').forEach((b) => b.addEventListener('click', () => { wiz.answers.__date = b.dataset.wdate; render(); }));
    document.querySelectorAll('[data-wbudget]').forEach((b) => b.addEventListener('click', () => { wiz.budget = b.dataset.wbudget; render(); setTimeout(doNext, 140); }));
    const dist = document.getElementById('wiz-district');
    if (dist) dist.addEventListener('input', () => { wiz.district = dist.value; });
    const title = document.getElementById('wiz-title');
    if (title) title.addEventListener('input', () => { wiz.title = title.value; const n = document.querySelector('[data-wnext]'); if (n) n.disabled = !validateStep(wizSteps()[wiz.step]); });
    const detail = document.getElementById('wiz-detail');
    if (detail) detail.addEventListener('input', () => { wiz.detail = detail.value; const n = document.querySelector('[data-wnext]'); if (n) n.disabled = !validateStep(wizSteps()[wiz.step]); });
    const d2 = document.getElementById('wiz-date2');
    if (d2) d2.addEventListener('change', () => { wiz.date = d2.value; });
    const phone = document.getElementById('wiz-phone');
    if (phone) phone.addEventListener('input', () => { wiz.phone = phone.value; });
    const send = document.getElementById('wiz-sendcode');
    if (send) send.addEventListener('click', () => {
      wiz.codeSent = true; render();
      setTimeout(() => { const ci = document.getElementById('wiz-code'); if (ci) { wiz.code = String(Math.floor(100000 + Math.random() * 900000)); ci.value = wiz.code; } U.toast('인증번호를 보냈어요 (데모 자동 입력)'); }, 900);
    });
    const verify = document.getElementById('wiz-verify');
    if (verify) verify.addEventListener('click', () => {
      const ci = document.getElementById('wiz-code');
      if (ci && ci.value.trim().length === 6) { wiz.verified = true; wiz.phone = document.getElementById('wiz-phone').value; render(); U.toast('휴대폰 인증이 완료됐어요'); }
      else U.toast('6자리 인증번호를 입력해 주세요', { kind: 'err' });
    });
    const agree = document.getElementById('wiz-agree');
    if (agree) agree.addEventListener('click', () => { wiz.agree = !wiz.agree; render(); });
    const submit = document.getElementById('wiz-submit');
    if (submit) submit.addEventListener('click', () => { if (wiz.verified && wiz.agree) submitRequest(); });
    // date in question step
    const qd = document.getElementById('wiz-date');
    if (qd) qd.addEventListener('change', () => { const st = wizSteps()[wiz.step]; if (st.q) wiz.answers[st.q.id] = qd.value; });
  }

  /* ---------------- product events ---------------- */
  function bindProduct(pid) {
    // 찜/공유/옵션시트는 위임 처리
  }
  function openOptionSheet(pid) {
    const p = S.product(pid);
    const tier = state.buyTier[pid] || 'DELUXE';
    const opts = state.buyOpts[pid] || [];
    const calc = S.calcOrder(pid, tier, opts);
    U.sheet({
      title: '옵션 선택',
      body: `<div class="seg block" style="margin-bottom:14px">${['STANDARD', 'DELUXE', 'PREMIUM'].map((k) => `<button class="${k === tier ? 'on' : ''}" data-sheet-tier="${k}">${k}</button>`).join('')}</div>
        <div class="stack">${['STANDARD', 'DELUXE', 'PREMIUM'].map((k) => `<div class="row between" style="font-size:13px"><span class="b6">${k} · ${esc(p.tiers[k].name)}</span><span class="price">${wonW(p.tiers[k].price)}</span></div>`).join('')}</div>
        ${p.options.length ? `<div class="hr"></div><div class="f12 b7 txt-mute" style="margin-bottom:8px">추가 옵션</div>
        <div class="stack">${p.options.map((o) => `<label class="chk ${opts.includes(o.id) ? 'on' : ''}" data-sheet-opt="${o.id}"><span class="bx">${U.I('check', 12)}</span><span class="t"><b>${esc(o.name)}</b><small>${esc(o.desc || '')}</small></span><span class="p">+${won(o.add)}원</span></label>`).join('')}</div>` : ''}
        <div class="buy-total"><span class="k">총 결제금액</span><span class="v">${wonW(calc.total)}</span></div>`,
      foot: `<button class="btn btn-primary btn-block" id="sheet-apply">${wonW(calc.total)} · 적용하기</button>`,
      onMount: (wrap) => {
        wrap.querySelectorAll('[data-sheet-tier]').forEach((b) => b.addEventListener('click', () => { state.buyTier[pid] = b.dataset.sheetTier; U.closeSheet(); openOptionSheet(pid); }));
        wrap.querySelectorAll('[data-sheet-opt]').forEach((b) => b.addEventListener('click', () => {
          const arr = state.buyOpts[pid] || []; const id = b.dataset.sheetOpt; const i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); else arr.push(id);
          state.buyOpts[pid] = arr; U.closeSheet(); openOptionSheet(pid);
        }));
        wrap.querySelector('#sheet-apply').addEventListener('click', () => { U.closeSheet(); render(); });
      },
    });
  }

  /* ---------------- checkout events ---------------- */
  function bindCheckout(pid) {
    let agreed = { a1: false, a2: false };
    const btn = document.getElementById('pay-btn');
    document.querySelectorAll('.pay').forEach((p) => p.addEventListener('click', () => {
      document.querySelectorAll('.pay').forEach((x) => x.classList.remove('on')); p.classList.add('on');
    }));
    ['ag1', 'ag2'].forEach((id) => {
      const el = document.getElementById(id); if (!el) return;
      el.addEventListener('click', () => { el.classList.toggle('on'); if (id === 'ag1') agreed.a1 = el.classList.contains('on'); else agreed.a2 = el.classList.contains('on'); if (btn) btn.disabled = !(agreed.a1 && agreed.a2); });
    });
    if (btn) btn.addEventListener('click', () => {
      if (!agreed.a1 || !agreed.a2) return;
      const pay = document.querySelector('.pay.on')?.dataset.pay || '잇고페이 가상계좌';
      const sel = JSON.parse(sessionStorage.getItem('itgo_buy') || 'null') || {};
      const o = S.createOrder(pid, sel.tier || state.buyTier[pid] || 'DELUXE', sel.opts || state.buyOpts[pid] || []);
      btn.disabled = true; btn.textContent = '결제 처리 중…';
      setTimeout(() => {
        U.toast('결제가 완료되었어요');
        sessionStorage.removeItem('itgo_buy');
        S.log('고객', '결제 수단', o.no, pay);
        nav('/order/' + o.id);
      }, 700);
    });
  }

  /* ---------------- hire / order flows ---------------- */
  async function hireFlow(qid) {
    const q = S.quote(qid); if (!q) return;
    const p = S.pro(q.proId);
    const fee = Math.round(q.price * 0.02);
    const r = await U.modal({
      title: '견적을 수락할까요?',
      body: `<p><b>${esc(p.store)}</b> · ${esc(q.message.slice(0, 40))}…</p>
        <div class="co-rows" style="margin-top:14px"><div class="r"><span class="k">견적 금액</span><span class="v">${wonW(q.price)}</span></div>
        <div class="r"><span class="k">고객 수수료 2%</span><span class="v">+${wonW(fee)}</span></div>
        <div class="r total"><span class="k">결제 금액</span><span class="v">${wonW(q.price + fee)}</span></div></div>
        <p class="f12 txt-mute" style="margin-top:10px">결제대금은 납품·구매확정 전까지 잇고가 보관합니다.</p>`,
      actions: [{ k: 'ok', t: '수락하고 결제', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
    });
    if (r !== 'ok') return;
    const o = S.hireQuote(qid);
    if (o) { U.toast('견적을 수락했어요'); nav('/order/' + o.id); }
  }
  async function confirmOrderFlow(oid) {
    const r = await U.modal({
      title: '구매를 확정할까요?',
      body: '<p>확정하면 전문가에게 정산이 진행됩니다. 결과물을 충분히 확인한 뒤 확정해 주세요.<br><br>확정 후 12시간 안에는 환불 요청이 가능합니다.</p>',
      actions: [{ k: 'ok', t: '구매 확정', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
    });
    if (r !== 'ok') return;
    S.setOrderStatus(oid, 'confirmed');
    U.toast('구매확정 되었어요. 후기를 남겨주세요');
    render();
  }
  async function revisionFlow(oid) {
    const r = await U.modal({
      title: '수정을 요청할까요?',
      body: '<p>수정 요청 시 전문가에게 알림이 가고, 상태가 <b>수정 요청</b>으로 바뀝니다. 포함된 수정 횟수 안에서 진행됩니다.</p>',
      actions: [{ k: 'ok', t: '수정 요청', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
    });
    if (r !== 'ok') return;
    S.setOrderStatus(oid, 'revision', '고객이 수정을 요청했어요');
    U.toast('수정 요청을 보냈어요');
    render();
  }
  function reviewFlow(oid) {
    let rating = 5; let tags = [];
    const tagList = ['친절해요', '응답이 빨라요', '결과물이 좋아요', '시간 약속을 잘 지켜요', '재구매할래요'];
    U.sheet({
      title: '후기 작성',
      body: `<div class="f13 txt-sub">결과물에 만족하셨나요?</div>
        <div class="star-input" id="star-in" style="margin-top:10px;font-size:26px">${[1, 2, 3, 4, 5].map((n) => `<button data-star="${n}">${U.starFull(26)}</button>`).join('')}</div>
        <div class="chip-row" style="margin-top:14px" id="tag-row">${tagList.map((t) => `<button class="chip" data-tag="${t}">${t}</button>`).join('')}</div>
        <div class="field"><label>후기 내용</label><textarea class="inp" id="rev-text" placeholder="어떤 점이 좋았는지 알려주세요. 다른 고객에게 큰 도움이 됩니다."></textarea></div>`,
      foot: `<button class="btn btn-primary btn-block" id="rev-submit">후기 등록</button>`,
      onMount: (wrap) => {
        const paint = () => wrap.querySelectorAll('[data-star]').forEach((b) => b.classList.toggle('on', Number(b.dataset.star) <= rating));
        paint();
        wrap.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', () => { rating = Number(b.dataset.star); paint(); }));
        wrap.querySelectorAll('[data-tag]').forEach((b) => b.addEventListener('click', () => {
          const t = b.dataset.tag; const i = tags.indexOf(t); if (i >= 0) tags.splice(i, 1); else tags.push(t);
          b.classList.toggle('on', tags.includes(t));
        }));
        wrap.querySelector('#rev-submit').addEventListener('click', () => {
          const text = wrap.querySelector('#rev-text').value.trim();
          if (text.length < 5) { U.toast('후기 내용을 5자 이상 적어주세요', { kind: 'err' }); return; }
          S.addReview(oid, rating, text, tags);
          U.closeSheet(); U.toast('후기를 등록했어요. 감사 쿠폰을 드렸습니다');
          render();
        });
      },
    });
  }

  /* ---------------- chat events ---------------- */
  function bindChat(tid) {
    const send = document.getElementById('chat-send');
    const ta = document.getElementById('chat-text');
    if (!send || !tid) return;
    const doSend = () => {
      const v = ta.value.trim(); if (!v) return;
      S.sendMessage(tid, 'customer', v);
      ta.value = '';
      render();
      const body = document.getElementById('chat-body'); if (body) body.scrollTop = body.scrollHeight;
    };
    send.addEventListener('click', doSend);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doSend(); } });
  }

  /* ---------------- boot ---------------- */
  window.addEventListener('hashchange', () => { render(); });
  S.onChange(() => { const h = parseHash().parts[0]; if (h === 'req' || h === 'chat') render(); });
  if (!location.hash) location.hash = '/home';
  render();
  // 첫 진입 시 채팅 배지 갱신
  setTimeout(refreshTabBadge, 50);
})();
