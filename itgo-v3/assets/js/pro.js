/* =========================================================================
   잇고 v3 — 전문가 센터 (pro.html)
   ========================================================================= */
(function () {
  const S = window.ITGO, U = window.UI;
  const won = S.won, wonW = S.wonW, esc = S.esc, ago = S.ago, left = S.left, dstr = S.dstr;
  const app = document.getElementById('app');
  const ME = 'pro_ondo';
  const me = () => S.pro(ME);
  const state = { reqTab: 'all', ordTab: 'active', chatId: null, editProduct: null };

  const NAV = [
    { g: '영업' },
    { k: 'dash', t: '대시보드', ic: 'chart' },
    { k: 'requests', t: '받은 요청서', ic: 'receipt' },
    { k: 'quotes', t: '보낸 견적', ic: 'send' },
    { k: 'chat', t: '채팅', ic: 'chat' },
    { g: '상품·거래' },
    { k: 'products', t: '내 상품', ic: 'store' },
    { k: 'orders', t: '주문 관리', ic: 'truck' },
    { g: '정산' },
    { k: 'wallet', t: '지갑·출금', ic: 'wallet' },
    { k: 'cash', t: '캐시', ic: 'krw' },
    { g: '계정' },
    { k: 'verify', t: '인증 관리', ic: 'shield' },
    { k: 'profile', t: '프로필', ic: 'user' },
  ];
  const TITLES = { dash: '대시보드', requests: '받은 요청서', quotes: '보낸 견적', chat: '채팅', products: '내 상품', orders: '주문 관리', wallet: '지갑·출금', cash: '캐시', verify: '인증 관리', profile: '프로필' };
  const MTABS = [['dash', '대시보드'], ['requests', '요청서'], ['quotes', '견적'], ['chat', '채팅'], ['products', '상품'], ['orders', '주문'], ['wallet', '지갑'], ['cash', '캐시'], ['verify', '인증']];

  /* ---------- helpers ---------- */
  const myQuotes = () => S.db().quotes.filter((q) => q.proId === ME);
  const myOrders = () => S.db().orders.filter((o) => o.proId === ME);
  const myProducts = () => S.db().products.filter((p) => p.proId === ME);
  const myThreads = () => S.db().threads.filter((t) => t.proId === ME);
  const qOfReq = (rid) => S.db().quotes.find((q) => q.proId === ME && q.requestId === rid);
  const openRequests = () => S.db().requests.filter((r) => r.status !== 'hired' && ((r.mode === 'all' && r.cat === me().cat) || r.targetPro === ME)).sort((a, b) => b.createdAt - a.createdAt);
  const stBadge = (q) => {
    if (q.status === 'hired') return '<span class="badge green">계약 성사</span>';
    if (q.status === 'lost') return '<span class="badge line">미선택</span>';
    if (q.status === 'refund100') return '<span class="badge red">100% 환불</span>';
    if (q.status === 'refund30') return '<span class="badge amber">30% 환불</span>';
    if (q.status === 'viewed') return '<span class="badge brand">고객 열람</span>';
    return '<span class="badge">전달됨</span>';
  };
  const ordLabel = (o) => ({ paid: '결제완료', working: '작업중', revision: '수정 요청', delivered: '납품완료', confirmed: '구매확정' }[o.status] || o.status);
  const ordBadge = (o) => `<span class="badge ${{ paid: 'brand', working: 'amber', revision: 'red', delivered: 'brand', confirmed: 'green' }[o.status]}">${ordLabel(o)}</span>`;
  function nav(to) { location.hash = to; window.scrollTo({ top: 0 }); }

  /* ---------- sidebar ---------- */
  function renderChrome(active) {
    const p = me();
    const newReq = openRequests().filter((r) => !qOfReq(r.id)).length;
    const unread = myThreads().filter((t) => t.readByPro < t.messages.length).length;
    const nav = document.getElementById('snav');
    nav.innerHTML = NAV.map((n) => {
      if (n.g) return `<div class="sec">${n.g}</div>`;
      const badge = n.k === 'requests' && newReq ? `<span class="n">${newReq}</span>` : n.k === 'chat' && unread ? `<span class="n">${unread}</span>` : '';
      return `<a href="#/${n.k}" class="${active === n.k ? 'on' : ''}">${U.I(n.ic, 18)}${n.t}${badge}</a>`;
    }).join('');
    document.getElementById('suser').innerHTML = `<div class="card">
      <span class="av sm" style="background:${p.color}">${U.initial(p.store)}</span>
      <div class="grow"><div class="nm">${esc(p.store)}</div><div class="mt">${p.verified ? '사업자 인증' : '인증 심사중'} · 캐시 ${wonW(S.db().cash[ME].balance)}</div></div>
      <a class="out" href="index.html" aria-label="나가기">${U.I('logout', 17)}</a></div>`;
    const mt = document.getElementById('mtabs');
    mt.innerHTML = MTABS.map(([k, t]) => `<a href="#/${k}" class="${active === k ? 'on' : ''}">${t}${k === 'requests' && newReq ? ` <span class="cnt">${newReq}</span>` : ''}</a>`).join('');
    document.getElementById('ptitle').textContent = TITLES[active] || '전문가 센터';
    document.getElementById('p-me').textContent = U.initial(p.store);
    document.getElementById('p-me').style.background = p.color;
    document.getElementById('p-bell').innerHTML = U.I('bell', 20) + (unread ? '<span class="dot"></span>' : '');
    document.getElementById('p-bell').onclick = notifSheet;
    const mc = document.getElementById('m-chat'); if (mc) mc.innerHTML = U.I('chat', 21);
    const cu = document.getElementById('m-cust'); if (cu) cu.innerHTML = U.I('external', 20);
  }

  function notifSheet() {
    const items = [];
    const pend = S.pending(ME);
    if (pend.sum) items.push({ t: '정산 예치금이 있어요', d: `${wonW(pend.sum)} · ${left(pend.soonest - Date.now())} 후 출금 가능`, ic: 'wallet', go: '#/wallet' });
    myQuotes().filter((q) => q.status === 'refund100' || q.status === 'refund30').slice(0, 2).forEach((q) => items.push({ t: '견적 발송비가 환불됐어요', d: q.status === 'refund100' ? '48시간 미열람 · 100% 환불' : '열람 후 24시간 무응답 · 30% 환불', ic: 'refresh', go: '#/quotes' }));
    openRequests().filter((r) => !qOfReq(r.id)).slice(0, 3).forEach((r) => items.push({ t: '새 요청서가 도착했어요', d: r.title, ic: 'receipt', go: '#/requests' }));
    myThreads().filter((t) => t.readByPro < t.messages.length).forEach((t) => items.push({ t: '읽지 않은 메시지', d: `${t.customerName} · ${S.thread(t.id).messages.slice(-1)[0]?.text?.slice(0, 24) || ''}`, ic: 'chat', go: '#/chat/' + t.id }));
    U.sheet({
      title: '알림', body: items.length ? `<div class="stack">${items.map((x) => `<a class="card pad" href="${x.go}" style="display:flex;gap:11px;align-items:flex-start;text-decoration:none">
        <span style="width:34px;height:34px;border-radius:10px;background:var(--brand-50);color:var(--brand);display:grid;place-items:center;flex:none">${U.I(x.ic, 17)}</span>
        <span class="grow"><b style="font-size:13px;letter-spacing:-.02em;display:block">${esc(x.t)}</b><span class="f12 txt-mute" style="display:block;margin-top:2px;line-height:1.5">${esc(x.d)}</span></span></a>`).join('')}</div>` : U.empty('새 알림이 없어요', '요청서·견적·정산 소식이 여기에 표시됩니다.'),
    });
  }

  /* ---------- dashboard ---------- */
  function viewDash() {
    const p = me();
    const cash = S.db().cash[ME];
    const pend = S.pending(ME);
    const av = S.available(ME);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const newReq = openRequests().filter((r) => !qOfReq(r.id));
    const quotesToday = myQuotes().filter((q) => q.createdAt >= today).length;
    const active = myOrders().filter((o) => o.status !== 'confirmed');
    const settled = myOrders().filter((o) => o.status === 'confirmed');
    const revenue = settled.reduce((a, o) => a + o.amount.payout, 0);
    const monthQuotes = myQuotes().filter((q) => q.createdAt > Date.now() - 30 * S.DAY);
    const hired = monthQuotes.filter((q) => q.status === 'hired').length;
    const viewRate = monthQuotes.length ? Math.round((monthQuotes.filter((q) => q.status !== 'wait').length / monthQuotes.length) * 100) : 0;
    return `
      <div class="ph"><h2>${esc(p.store)}님, 오늘도 반갑습니다</h2><p>${S.dtstr(Date.now()).slice(0, 10)} 기준</p>
        <div class="r"><a class="btn btn-sm btn-line" href="#/cash">캐시 충전</a><a class="btn btn-sm btn-primary" href="#/requests">요청서 보기</a></div></div>
      <div class="pstats">
        <div class="pstat brand"><div class="k">${U.I('receipt', 13)} 새 요청서</div><div class="v">${newReq.length}<small>건</small></div><div class="d">견적 미발송 · 내 분야</div></div>
        <div class="pstat"><div class="k">${U.I('send', 13)} 이번 달 견적</div><div class="v">${monthQuotes.length}<small>건</small></div><div class="d pos">계약 ${hired}건 · 열람률 ${viewRate}%</div></div>
        <div class="pstat"><div class="k">${U.I('truck', 13)} 진행 중 주문</div><div class="v">${active.length}<small>건</small></div><div class="d">${active.filter((o) => o.status === 'delivered').length}건 구매확정 대기</div></div>
        <div class="pstat"><div class="k">${U.I('wallet', 13)} 정산 예정</div><div class="v">${won(pend.sum + av)}<small>원</small></div><div class="d">출금 가능 ${wonW(av)}</div></div>
      </div>

      <div class="pgrid c3" style="margin-top:16px">
        <div class="stack" style="gap:14px">
          <div class="pcard">
            <div class="hd"><h3>새 요청서</h3><span class="r">${newReq.length}건</span><a class="link" href="#/requests" style="margin-left:auto;font-size:12px">전체</a></div>
            <div class="bd flush">
              ${newReq.slice(0, 3).map((r) => `<div class="rrow" style="padding:14px 18px">
                <div class="main"><div class="top"><span class="badge brand">${esc(S.cat(r.cat).name)}</span><span class="badge line">${esc(r.sub)}</span><span class="f12 txt-mute" style="margin-left:auto">${ago(r.createdAt)}</span></div>
                  <h4>${esc(r.title)}</h4>
                  <div class="meta"><span>${esc(r.region)}</span><span>·</span><span>예산 ${esc(r.budget)}</span></div>
                  <div class="cust mt8"><span class="badge green">잇고 ${r.customer.uses}회 이용 고객</span><span>완료 ${r.customer.done}건</span></div>
                </div>
                <div class="right"><span class="f12 txt-mute">발송비 ${wonW(S.feeOf(r.cat))}</span><button class="btn btn-sm btn-primary" data-quote="${r.id}">견적 보내기</button></div>
              </div>`).join('') || U.empty('새 요청서가 없어요', '내 분야의 요청이 올라오면 알림으로 알려드립니다.')}
            </div>
          </div>

          <div class="pcard">
            <div class="hd"><h3>진행 중 주문</h3><span class="r">${active.length}건</span><a class="link" href="#/orders" style="margin-left:auto;font-size:12px">전체</a></div>
            <div class="bd flush">
              ${active.slice(0, 4).map((o) => `<div class="rrow" style="padding:14px 18px">
                <div class="main"><div class="top">${ordBadge(o)}<span class="f12 txt-mute" style="margin-left:auto">${esc(o.no)}</span></div>
                  <h4>${esc(o.title)}</h4>
                  <div class="meta"><span>${esc(o.customer)}</span><span>·</span><span>${o.tier === 'QUOTE' ? '견적 거래' : o.tier}</span><span>·</span><span>결제 ${wonW(o.amount.total)}</span></div>
                </div>
                <div class="right"><span class="f12 txt-mute">정산 ${wonW(o.amount.payout)}</span>
                  ${o.status === 'paid' ? `<button class="btn btn-sm btn-primary" data-start="${o.id}">작업 시작</button>` : o.status === 'delivered' ? `<span class="f12 txt-mute">고객 확정 대기</span>` : `<button class="btn btn-sm btn-primary" data-deliver="${o.id}">납품 완료</button>`}
                </div>
              </div>`).join('') || U.empty('진행 중인 주문이 없어요', '견적이 성사되면 여기에서 관리할 수 있습니다.')}
            </div>
          </div>
        </div>

        <div class="stack" style="gap:14px">
          <div class="pcard">
            <div class="hd"><h3>캐시·지갑</h3><a class="link" href="#/cash" style="margin-left:auto;font-size:12px">관리</a></div>
            <div class="bd">
              <div class="f12 txt-mute">보유 캐시</div>
              <div class="money-big" style="font-size:26px">${won(cash.balance)}<span style="font-size:14px;font-weight:700;margin-left:2px">원</span></div>
              <div class="pend mt12">${U.I('clock', 15)}<div>예치 중 <b>${wonW(pend.sum)}</b><br>${pend.soonest ? `${left(pend.soonest - Date.now())} 후 출금 가능` : '예치 중인 금액이 없어요'}</div></div>
              <div class="row between mt12"><span class="f12 txt-mute">출금 가능</span><b style="font-size:14px">${wonW(av)}</b></div>
              <div class="row between" style="margin-top:6px"><span class="f12 txt-mute">누적 정산</span><b style="font-size:14px">${wonW(revenue)}</b></div>
              <a class="btn btn-line btn-sm btn-block mt16" href="#/wallet">출금 신청</a>
            </div>
          </div>

          <div class="pcard">
            <div class="hd"><h3>최근 견적</h3><a class="link" href="#/quotes" style="margin-left:auto;font-size:12px">전체</a></div>
            <div class="bd flush">
              ${myQuotes().slice(0, 4).map((q) => {
                const r = S.request(q.requestId);
                return `<div class="qrow"><div class="grow"><div class="t">${esc(r ? r.title : '요청서')}</div><div class="m">${esc(r ? S.cat(r.cat).name : '')} · ${ago(q.createdAt)} · ${wonW(q.fee)} 차감</div></div>
                  <div class="stat">${stBadge(q)}<div class="amt mt8">${wonW(q.price)}</div></div></div>`;
              }).join('') || U.empty('보낸 견적이 없어요')}
            </div>
          </div>

          <div class="pcard">
            <div class="hd"><h3>인증 상태</h3></div>
            <div class="bd">
              <div class="row" style="gap:6px;flex-wrap:wrap"><span class="badge green">사업자</span><span class="badge green">본인</span><span class="badge green">주소</span></div>
              <p class="f12 txt-mute mt8" style="line-height:1.6">3종 인증이 완료되어 개인 판매가 아닌 사업자로 노출됩니다.</p>
              <a class="link" href="#/verify" style="margin-top:8px;display:inline-flex">인증 관리 ${U.I('next', 12)}</a>
            </div>
          </div>
        </div>
      </div>
      <div style="height:20px"></div>`;
  }

  /* ---------- requests ---------- */
  function viewRequests() {
    const all = openRequests();
    const designated = all.filter((r) => r.mode === 'designated' && r.targetPro === ME);
    const list = state.reqTab === 'designated' ? designated : all;
    return `
      <div class="ph"><h2>받은 요청서</h2><p>내 분야 요청 ${all.length}건 · 견적을 보내면 발송비가 차감됩니다</p>
        <div class="r"><span class="badge line">보유 캐시 ${wonW(S.db().cash[ME].balance)}</span></div></div>
      <div class="tab-scroll">
        <button class="${state.reqTab === 'all' ? 'on' : ''}" data-reqtab="all">전체 요청 <span class="cnt">${all.length}</span></button>
        <button class="${state.reqTab === 'designated' ? 'on' : ''}" data-reqtab="designated">지정 요청 <span class="cnt">${designated.length}</span></button>
        <button class="${state.reqTab === 'sent' ? 'on' : ''}" data-reqtab="sent">발송 완료 <span class="cnt">${all.filter((r) => qOfReq(r.id)).length}</span></button>
      </div>
      <div class="pcard">
        <div class="bd flush">
        ${(state.reqTab === 'sent' ? all.filter((r) => qOfReq(r.id)) : list).map((r) => {
          const q = qOfReq(r.id);
          const c = S.cat(r.cat);
          const answers = Object.entries(r.answers || {}).slice(0, 4);
          return `<div class="rrow">
            <div class="main">
              <div class="top"><span class="badge brand">${esc(c.name)}</span><span class="badge line">${esc(r.sub)}</span>
                ${r.mode === 'designated' ? '<span class="badge purple">지정 요청</span>' : ''}
                <span class="f12 txt-mute" style="margin-left:auto">${ago(r.createdAt)} · ${esc(r.no)}</span></div>
              <h4>${esc(r.title)}</h4>
              <div class="meta"><span>${esc(r.region)}</span><span>·</span><span>예산 ${esc(r.budget)}</span><span>·</span><span>희망 ${r.date ? dstr(r.date) : '협의'}</span><span>·</span><span>조회 ${r.views || 0}</span></div>
              <div class="cust mt8"><span class="badge green">잇고 ${r.customer.uses}회 이용 고객</span><span>완료 ${r.customer.done}건 · 환불 ${r.customer.refunds || 0}건</span></div>
              <div class="quote" style="display:grid;grid-template-columns:1fr 1fr;gap:7px 14px">
                ${answers.map(([k, v]) => {
                  const qq = S.questionsFor(r.cat, r.sub).find((q) => q.id === k);
                  return `<div><div style="font-size:10.5px;color:var(--mute)">${esc(qq ? qq.q : k)}</div><div style="font-size:12px;font-weight:700;margin-top:1px">${esc(Array.isArray(v) ? v.join(', ') : v)}</div></div>`;
                }).join('')}
              </div>
              ${r.detail ? `<div class="f12 txt-sub" style="margin-top:8px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(r.detail)}</div>` : ''}
            </div>
            <div class="right">
              ${q ? `${stBadge(q)}<div class="amt">${wonW(q.price)}</div><span class="f12 txt-mute">${q.days}일 · ${ago(q.createdAt)}</span>`
                : `<span class="f12 txt-mute">발송비 ${wonW(S.feeOf(r.cat))}</span><button class="btn btn-sm btn-primary" data-quote="${r.id}">견적 보내기</button>`}
              <a class="btn btn-xs btn-line" href="#/chat">채팅</a>
            </div>
          </div>`;
        }).join('') || U.empty('받은 요청서가 없어요', '내 분야의 요청이 올라오면 이곳에 표시됩니다.')}
        </div>
      </div>
      <div class="note mt16">${U.I('info', 15)} 견적 발송비는 분야별로 차감됩니다. 48시간 동안 고객이 열람하지 않으면 100%, 열람 후 24시간 무응답이면 30%가 캐시로 환불됩니다.</div>
      <div style="height:20px"></div>`;
  }

  function quoteSheet(rid) {
    const r = S.request(rid);
    const c = S.cat(r.cat);
    const fee = S.feeOf(r.cat);
    const bal = S.db().cash[ME].balance;
    U.sheet({
      title: '견적 보내기',
      body: `<div class="note brand">${U.I('receipt', 15)}<div><b>${esc(r.title)}</b><br>${esc(r.region)} · 예산 ${esc(r.budget)} · ${esc(c.name)}</div></div>
        <div class="field"><label>견적 금액 <span class="req">*</span></label><input class="inp" id="q-price" type="number" inputmode="numeric" placeholder="예) 120000" value=""><p class="hint">부가세 포함 금액으로 입력해 주세요. 고객에게는 수수료 2%가 더해져 결제됩니다.</p></div>
        <div class="field"><label>작업 기간 <span class="req">*</span></label>
          <div class="sel"><select id="q-days">${[1, 2, 3, 4, 5, 7, 10, 14].map((d) => `<option value="${d}" ${d === 3 ? 'selected' : ''}>${d}일</option>`).join('')}</select>${U.I('down', 16)}</div></div>
        <div class="field"><label>전문가 한마디 <span class="req">*</span></label><textarea class="inp" id="q-msg" style="min-height:110px" placeholder="작업 방식, 포함 항목, 일정 등을 간단히 적어주세요. (20자 이상)"></textarea></div>
        <div class="fee-box" style="margin-top:14px;background:var(--bg-2)">
          <div class="row between"><span>견적 발송비 (${esc(c.name)})</span><b>${wonW(fee)}</b></div>
          <div class="row between" style="margin-top:6px"><span>발송 후 캐시</span><b>${wonW(bal - fee)}</b></div>
        </div>`,
      foot: `<button class="btn btn-primary btn-block" id="q-send">${wonW(fee)} 차감하고 견적 보내기</button>`,
      onMount: (wrap) => {
        wrap.querySelector('#q-send').addEventListener('click', () => {
          const price = Number(wrap.querySelector('#q-price').value);
          const days = Number(wrap.querySelector('#q-days').value);
          const msg = wrap.querySelector('#q-msg').value.trim();
          if (!price || price < 10000) { U.toast('견적 금액을 10,000원 이상 입력해 주세요', { kind: 'err' }); return; }
          if (msg.length < 20) { U.toast('전문가 한마디를 20자 이상 적어주세요', { kind: 'err' }); return; }
          const res = S.addQuote(rid, ME, price, days, msg);
          if (!res.ok) { U.toast(res.msg, { kind: 'err' }); return; }
          U.closeSheet();
          U.toast(`견적을 보냈어요 · 캐시 ${wonW(fee)} 차감`);
          render();
        });
      },
    });
  }

  /* ---------- quotes ---------- */
  function viewQuotes() {
    const qs = myQuotes().sort((a, b) => b.createdAt - a.createdAt);
    const refunded = qs.filter((q) => q.status === 'refund100' || q.status === 'refund30');
    const refundSum = refunded.reduce((a, q) => a + (q.status === 'refund100' ? q.fee : Math.round(q.fee * 0.3)), 0);
    return `
      <div class="ph"><h2>보낸 견적</h2><p>전체 ${qs.length}건 · 환불 ${refunded.length}건</p>
        <div class="r"><span class="badge line">캐시 ${wonW(S.db().cash[ME].balance)}</span></div></div>
      <div class="pstats" style="grid-template-columns:repeat(4,1fr)">
        <div class="pstat"><div class="k">전달됨</div><div class="v">${qs.filter((q) => q.status === 'wait').length}<small>건</small></div><div class="d">고객 미열람</div></div>
        <div class="pstat"><div class="k">열람</div><div class="v">${qs.filter((q) => q.status === 'viewed').length}<small>건</small></div><div class="d">24시간 내 응답 대기</div></div>
        <div class="pstat"><div class="k">계약 성사</div><div class="v">${qs.filter((q) => q.status === 'hired').length}<small>건</small></div><div class="d">${qs.length ? Math.round((qs.filter((q) => q.status === 'hired').length / qs.length) * 100) : 0}% 전환</div></div>
        <div class="pstat"><div class="k">환불 합계</div><div class="v">${won(refundSum)}<small>원</small></div><div class="d">자동 환불 정책</div></div>
      </div>
      <div class="pcard" style="margin-top:14px">
        <div class="hd"><h3>견적 내역</h3><span class="r">자동 환불 규정 · 48시간 미열람 100% / 열람 후 24시간 무응답 30%</span></div>
        <div class="bd flush">
          ${qs.map((q) => {
            const r = S.request(q.requestId);
            return `<div class="qrow">
              <div class="grow">
                <div class="t">${esc(r ? r.title : '요청서가 삭제됨')}</div>
                <div class="m">${esc(r ? S.cat(r.cat).name : '-')} · 보냄 ${ago(q.createdAt)} · 발송비 ${wonW(q.fee)}${q.viewedAt ? ` · 열람 ${ago(q.viewedAt)}` : ''}${q.refundedAt ? ` · 환불 ${ago(q.refundedAt)}` : ''}</div>
              </div>
              <div class="amt">${wonW(q.price)}</div>
              <div class="stat">${stBadge(q)}</div>
              <div style="display:flex;gap:4px">
                ${q.status === 'wait' ? `<button class="btn btn-xs btn-line" data-sim48="${q.id}">48시간 경과</button>` : ''}
                ${q.status === 'viewed' ? `<button class="btn btn-xs btn-line" data-sim24="${q.id}">24시간 무응답</button>` : ''}
                ${q.status === 'hired' ? `<a class="btn btn-xs btn-soft" href="#/orders">주문</a>` : ''}
                ${q.status === 'refund100' || q.status === 'refund30' ? `<span class="badge line">환불 처리됨</span>` : ''}
              </div>
            </div>`;
          }).join('') || U.empty('보낸 견적이 없어요', '받은 요청서에서 견적을 보내보세요.')}
        </div>
      </div>
      <div class="pgrid c2" style="margin-top:14px">
        <div class="pcard">
          <div class="hd"><h3>분야별 견적 발송비</h3><span class="r">관리자 설정 기준</span></div>
          <div class="bd">
            <table class="tbl"><thead><tr><th>분야</th><th>구분</th><th class="num">발송비</th></tr></thead><tbody>
              ${S.CATS.map((c) => `<tr><td>${esc(c.name)}</td><td class="txt-mute">${S.feeGroup(c.id)}</td><td class="num"><b>${wonW(S.feeOf(c.id))}</b></td></tr>`).join('')}
            </tbody></table>
          </div>
        </div>
        <div class="pcard">
          <div class="hd"><h3>환불 내역</h3></div>
          <div class="bd flush">
            ${refunded.length ? refunded.map((q) => `<div class="tx"><span class="ic plus">${U.I('refresh', 15)}</span><div class="grow"><div class="t">${q.status === 'refund100' ? '100% 자동 환불' : '30% 자동 환불'}</div><div class="m">${esc(S.request(q.requestId)?.title || '')} · ${ago(q.refundedAt || q.createdAt)}</div></div><span class="amt plus">+${wonW(q.status === 'refund100' ? q.fee : Math.round(q.fee * 0.3))}</span></div>`).join('')
              : `<div class="bd"><p class="f12 txt-mute" style="line-height:1.65">아직 환불 내역이 없습니다. 견적이 열람되지 않거나 응답이 없으면 발송비가 자동으로 돌아옵니다.</p></div>`}
          </div>
        </div>
      </div>
      <div style="height:20px"></div>`;
  }

  /* ---------- products ---------- */
  function viewProducts() {
    const list = myProducts();
    const limit = 25;
    return `
      <div class="ph"><h2>내 상품</h2><p>1인당 최대 ${limit}개까지 등록할 수 있습니다</p>
        <div class="r"><a class="btn btn-sm btn-primary" href="#/product/new">${U.I('plus', 15)} 상품 등록</a></div></div>
      <div class="pcard">
        <div class="bd">
          <div class="row between"><b style="font-size:13.5px">등록 ${list.length} / ${limit}</b><span class="f12 txt-mute">남은 슬롯 ${limit - list.length}개</span></div>
          <div class="gauge"><div class="bar"><i style="width:${(list.length / limit) * 100}%"></i></div></div>
        </div>
      </div>
      <div class="pcard" style="margin-top:12px">
        <div class="hd"><h3>등록 상품</h3><span class="r">3단 패키지 · 추가 옵션</span></div>
        <div class="bd flush">
          ${list.map((p) => `<div class="rrow">
            <img src="assets/img/${p.thumb}" alt="" style="width:92px;height:70px;border-radius:9px;object-fit:cover;flex:none">
            <div class="main">
              <div class="top"><span class="badge line">${esc(S.cat(p.cat).name)}</span><span class="badge">${esc(p.sub)}</span>${p.badge ? `<span class="badge amber">${esc(p.badge)}</span>` : ''}</div>
              <h4>${esc(p.title)}</h4>
              <div class="meta"><span>★ ${p.rating} (${won(p.reviews)})</span><span>·</span><span>구매 ${won(p.sold)}</span><span>·</span><span>등록 ${dstr(p.createdAt)}</span></div>
              <div class="row mt8" style="gap:6px;flex-wrap:wrap">
                <span class="badge line">STANDARD ${wonW(p.tiers.STANDARD.price)}</span>
                <span class="badge brand">DELUXE ${wonW(p.tiers.DELUXE.price)}</span>
                <span class="badge line">PREMIUM ${wonW(p.tiers.PREMIUM.price)}</span>
              </div>
            </div>
            <div class="right">
              <a class="btn btn-xs btn-line" href="index.html#/p/${p.id}">고객 화면</a>
              <button class="btn btn-xs btn-soft" data-edit="${p.id}">수정</button>
            </div>
          </div>`).join('') || U.empty('등록한 상품이 없어요', '3단 패키지로 상품을 등록하면 고객이 바로 구매할 수 있습니다.', `<div class="mt16"><a class="btn btn-primary" href="#/product/new">상품 등록하기</a></div>`)}
        </div>
      </div>
      <div class="note mt16">${U.I('info', 15)} 상품은 고객 화면의 카테고리와 검색에 노출됩니다. 가격·작업일·수정 횟수는 3단 패키지로 각각 설정해 주세요.</div>
      <div style="height:20px"></div>`;
  }

  function viewProductForm(pid) {
    const p = pid ? S.product(pid) : null;
    const thumbs = ['mk-card.jpg', 'mk-logo.jpg', 'mk-detail.jpg', 'mk-banner.jpg', 'mk-ppt.jpg', 'mk-web.jpg', 'svc-web.jpg', 'svc-card.jpg', 'svc-clean.jpg', 'svc-interior.jpg', 'svc-aircon.jpg', 'svc-move.jpg', 'svc-repair.jpg'];
    const cur = p || { title: '', cat: me().cat, sub: me().subs[0], summary: '', thumb: 'mk-card.jpg', tiers: { STANDARD: { price: 30000, days: 3, revisions: '1회', name: '기본' }, DELUXE: { price: 50000, days: 3, revisions: '2회', name: '표준' }, PREMIUM: { price: 80000, days: 4, revisions: '3회', name: '고급' } }, options: [] };
    const opts = cur.options && cur.options.length ? cur.options : [{ name: '', desc: '', add: '' }];
    return `
      <div class="ph"><h2>${p ? '상품 수정' : '상품 등록'}</h2><p>3단 패키지와 추가 옵션을 설정합니다</p>
        <div class="r"><a class="btn btn-sm btn-line" href="#/products">목록</a></div></div>
      <div class="pcard"><div class="bd">
        <div class="form-grid">
          <div><label class="lab">카테고리</label><div class="sel"><select class="inp" id="f-cat" style="height:48px;padding:0 12px">${S.CATS.map((c) => `<option value="${c.id}" ${cur.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div>
          <div><label class="lab">세부 분야</label><input class="inp" id="f-sub" value="${esc(cur.sub)}"></div>
          <div class="full"><label class="lab">상품명</label><input class="inp" id="f-title" value="${esc(cur.title)}" placeholder="예) 카페·브랜드 명함 디자인 + 인쇄"></div>
          <div class="full"><label class="lab">한 줄 소개</label><input class="inp" id="f-summary" value="${esc(cur.summary || '')}" placeholder="고객이 목록에서 보게 되는 설명입니다."></div>
          <div class="full"><label class="lab">대표 이미지</label>
            <div class="thumb-pick" id="thumb-pick">${thumbs.map((t) => `<button type="button" data-thumb="${t}" class="${cur.thumb === t ? 'on' : ''}"><img src="assets/img/${t}" alt=""></button>`).join('')}</div></div>
        </div>
        <div class="hr"></div>
        <label class="lab">3단 패키지</label>
        <div class="tier-grid">
          ${['STANDARD', 'DELUXE', 'PREMIUM'].map((k, i) => {
            const t = cur.tiers[k];
            return `<div class="tier-box ${k === 'DELUXE' ? 'hi' : ''}"><h5>${k} ${k === 'DELUXE' ? '<span class="badge brand" style="margin-left:auto">추천</span>' : ''}</h5>
              <div class="mini">
                <div><label>패키지명</label><input class="inp" data-tier-name="${k}" value="${esc(t.name || '')}" placeholder="${['기본', '표준', '고급'][i]}"></div>
                <div><label>가격</label><input class="inp" type="number" data-tier-price="${k}" value="${t.price}"></div>
                <div><label>작업일</label><input class="inp" type="number" data-tier-days="${k}" value="${t.days}"></div>
                <div><label>수정 횟수</label><input class="inp" data-tier-rev="${k}" value="${esc(t.revisions || '1회')}"></div>
              </div></div>`;
          }).join('')}
        </div>
        <div class="hr"></div>
        <label class="lab">추가 옵션 <span class="opt">최대 4개</span></label>
        <div id="opt-rows">
          ${opts.map((o) => `<div class="opt-edit"><input class="inp" data-opt-name placeholder="옵션명" value="${esc(o.name || '')}"><input class="inp" data-opt-desc placeholder="설명" value="${esc(o.desc || '')}"><input class="inp" data-opt-add type="number" placeholder="추가금" value="${o.add || ''}" style="max-width:120px"><button class="btn btn-xs btn-line" data-opt-del>삭제</button></div>`).join('')}
        </div>
        <button class="btn btn-sm btn-line mt12" id="opt-add">${U.I('plus', 14)} 옵션 추가</button>
        <div class="hr"></div>
        <div class="row between"><span class="f12 txt-mute">등록 후 고객 화면에 즉시 노출됩니다.</span>
          <div style="display:flex;gap:8px"><a class="btn btn-line" href="#/products">취소</a><button class="btn btn-primary" id="f-save">${p ? '수정 저장' : '등록하기'}</button></div></div>
      </div></div>
      <div style="height:20px"></div>`;
  }

  /* ---------- orders ---------- */
  function viewOrders() {
    const all = myOrders().sort((a, b) => b.createdAt - a.createdAt);
    const active = all.filter((o) => o.status !== 'confirmed');
    const done = all.filter((o) => o.status === 'confirmed');
    const list = state.ordTab === 'done' ? done : active;
    const total = done.reduce((a, o) => a + o.amount.payout, 0);
    return `
      <div class="ph"><h2>주문 관리</h2><p>작업 시작 → 납품 완료 → 고객 구매확정 → 12시간 후 정산</p></div>
      <div class="pstats">
        <div class="pstat"><div class="k">진행 중</div><div class="v">${active.length}<small>건</small></div><div class="d">${active.filter((o) => o.status === 'delivered').length}건 확정 대기</div></div>
        <div class="pstat"><div class="k">이번 달 완료</div><div class="v">${done.length}<small>건</small></div><div class="d">정산 ${wonW(total)}</div></div>
        <div class="pstat"><div class="k">평균 작업일</div><div class="v">3.2<small>일</small></div><div class="d">최근 30일</div></div>
        <div class="pstat"><div class="k">고객 만족도</div><div class="v">4.9<small>/5</small></div><div class="d">후기 ${won(me().reviews)}건</div></div>
      </div>
      <div class="tab-scroll" style="margin-top:16px">
        <button class="${state.ordTab === 'active' ? 'on' : ''}" data-ordtab="active">진행 중 <span class="cnt">${active.length}</span></button>
        <button class="${state.ordTab === 'done' ? 'on' : ''}" data-ordtab="done">완료 <span class="cnt">${done.length}</span></button>
      </div>
      <div class="pcard"><div class="bd flush">
        ${list.map((o) => `<div class="rrow">
          <img src="assets/img/${o.productId ? S.product(o.productId).thumb : 'mk-card.jpg'}" alt="" style="width:86px;height:66px;border-radius:9px;object-fit:cover;flex:none">
          <div class="main">
            <div class="top">${ordBadge(o)}<span class="badge line">${o.tier === 'QUOTE' ? '견적 거래' : o.tier}</span><span class="f12 txt-mute" style="margin-left:auto">${esc(o.no)} · ${ago(o.createdAt)}</span></div>
            <h4>${esc(o.title)}</h4>
            <div class="meta"><span>고객 ${esc(o.customer)}</span><span>·</span><span>결제 ${wonW(o.amount.total)}</span><span>·</span><span>정산 ${wonW(o.amount.payout)}</span></div>
            ${o.status === 'delivered' ? `<div class="pend" style="margin-top:9px">${U.I('clock', 14)}<div>고객 구매확정 대기 중입니다. ${left(o.deliveredAt + 5 * S.DAY - Date.now())} 후 자동확정 → 12시간 예치 후 출금 가능</div></div>` : ''}
            ${o.status === 'revision' ? `<div class="note red" style="margin-top:9px">${U.I('alert', 14)} 고객이 수정을 요청했습니다. 채팅으로 범위를 확인해 주세요.</div>` : ''}
            ${o.status === 'confirmed' ? `<div class="note green" style="margin-top:9px">${U.I('check', 14)} 구매확정 · ${Date.now() >= o.confirmedAt + 12 * S.HOUR ? '출금 가능' : `${left(o.confirmedAt + 12 * S.HOUR - Date.now())} 후 출금 가능`}</div>` : ''}
          </div>
          <div class="right">
            ${o.status === 'paid' ? `<button class="btn btn-sm btn-primary" data-start="${o.id}">작업 시작</button>` : ''}
            ${o.status === 'working' || o.status === 'revision' ? `<button class="btn btn-sm btn-primary" data-deliver="${o.id}">납품 완료</button>` : ''}
            <a class="btn btn-xs btn-line" href="#/chat">채팅</a>
          </div>
        </div>`).join('') || U.empty('주문이 없어요', '견적이 성사되거나 상품이 판매되면 여기에서 관리합니다.')}
      </div></div>
      <div style="height:20px"></div>`;
  }

  async function deliverFlow(oid) {
    const o = S.order(oid);
    const r = await U.modal({
      title: '납품 완료로 바꿀까요?',
      body: `<p><b>${esc(o.title)}</b><br>고객에게 납품 알림이 가고, 5일 안에 확정하지 않으면 자동 확정됩니다.</p>
        <div class="field" style="margin-top:14px"><label class="lab">납품 메모 <span class="opt">선택</span></label><input class="inp" id="dl-note" placeholder="예) 최종 시안 3종 전달드렸습니다."></div>`,
      actions: [{ k: 'ok', t: '납품 완료', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
    });
    if (r !== 'ok') return;
    const note = document.getElementById('dl-note')?.value;
    S.setOrderStatus(oid, 'delivered', note ? `납품 완료 · ${note}` : '작업물이 납품되었어요');
    U.toast('납품 완료로 변경했어요');
    render();
  }

  /* ---------- wallet ---------- */
  function viewWallet() {
    const pend = S.pending(ME);
    const av = S.available(ME);
    const w = S.db().wallet[ME] || { history: [] };
    const orders = myOrders().filter((o) => o.confirmedAt);
    return `
      <div class="ph"><h2>지갑·출금</h2><p>구매확정 후 12시간 예치 뒤 출금할 수 있습니다</p>
        <div class="r"><button class="btn btn-sm btn-primary" data-withdraw="1" ${av < 10000 ? 'disabled' : ''}>출금 신청</button></div></div>
      <div class="pgrid c2">
        <div class="pcard"><div class="bd">
          <div class="f12 txt-mute">출금 가능 금액</div>
          <div class="money-big">${won(av)}<span style="font-size:15px;font-weight:700;margin-left:3px">원</span></div>
          <div class="money-sub">최소 출금 10,000원 · 전액 출금만 가능</div>
          <div class="prog thick" style="margin-top:16px"><i style="width:${pend.sum + av ? Math.round((av / (pend.sum + av)) * 100) : 0}%"></i></div>
          <div class="row between mt8"><span class="f12 txt-mute">출금 가능 ${wonW(av)}</span><span class="f12 txt-mute">예치 ${wonW(pend.sum)}</span></div>
          <button class="btn btn-primary btn-block mt16" data-withdraw="1" ${av < 10000 ? 'disabled' : ''}>${av < 10000 ? '출금 가능 금액이 부족해요' : wonW(av) + ' 출금 신청'}</button>
        </div></div>
        <div class="pcard"><div class="bd">
          <div class="row between"><b style="font-size:13.5px">예치 중</b><span class="badge amber">${wonW(pend.sum)}</span></div>
          <p class="f12 txt-mute mt8" style="line-height:1.6">고객이 구매확정한 금액은 12시간 동안 예치됩니다. 이 시간에 환불 요청이 접수되면 출금이 정지됩니다.</p>
          <div class="pend mt12">${U.I('clock', 15)}<div>${pend.soonest ? `가장 빠른 해제까지 <b>${left(pend.soonest - Date.now())}</b>` : '예치 중인 금액이 없습니다.'}</div></div>
          <div class="hr"></div>
          <div class="f12 b7 txt-mute" style="margin-bottom:8px">확정된 거래</div>
          ${orders.slice(0, 4).map((o) => `<div class="tx"><span class="ic">${U.I('receipt', 14)}</span><div class="grow"><div class="t">${esc(o.title)}</div><div class="m">${esc(o.no)} · 확정 ${ago(o.confirmedAt)}</div></div><span class="amt">${wonW(o.amount.payout)}</span></div>`).join('') || '<p class="f12 txt-mute">아직 확정된 거래가 없습니다.</p>'}
        </div></div>
      </div>
      <div class="pcard" style="margin-top:12px">
        <div class="hd"><h3>출금 내역</h3><span class="r">누적 ${wonW((S.db().wallet[ME] || {}).withdrawn || 0)}</span></div>
        <div class="bd">
          ${(w.history || []).length ? w.history.map((x) => `<div class="tx"><span class="ic minus">${U.I('wallet', 14)}</span><div class="grow"><div class="t">출금 신청</div><div class="m">${S.dtstr(x.at)} · ${x.status}</div></div><span class="amt minus">-${wonW(x.amount)}</span></div>`).join('')
            : '<p class="f12 txt-mute" style="line-height:1.65">아직 출금 내역이 없습니다. 구매확정 후 12시간이 지나면 출금 신청할 수 있습니다.</p>'}
        </div>
      </div>
      <div class="note mt16">${U.I('info', 15)} 출금은 등록된 사업자 계좌로만 가능하며, 세금계산서 발행 여부는 정산 내역에서 확인할 수 있습니다. (데모 환경에서는 실제 송금이 일어나지 않습니다)</div>
      <div style="height:20px"></div>`;
  }

  async function withdrawFlow() {
    const av = S.available(ME);
    if (av < 10000) { U.toast('출금 가능 금액이 10,000원 이상이어야 합니다', { kind: 'err' }); return; }
    const r = await U.modal({
      title: '출금 신청',
      body: `<p>출금 가능 금액 <b>${wonW(av)}</b>을 사업자 계좌로 신청합니다. 전액 출금만 가능합니다.</p>
        <div class="spec-table" style="margin-top:14px"><div class="r"><div class="k">받는 분</div><div class="v">박지훈 (스튜디오 온도)</div></div>
        <div class="r"><div class="k">계좌</div><div class="v">국민은행 ***-**-****</div></div>
        <div class="r"><div class="k">출금액</div><div class="v">${wonW(av)}</div></div></div>
        <p class="f12 txt-mute" style="margin-top:10px">영업일 기준 1~2일 내 입금됩니다.</p>`,
      actions: [{ k: 'ok', t: '신청하기', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
    });
    if (r !== 'ok') return;
    const res = S.withdraw(ME);
    if (res.ok) { U.toast(`${wonW(res.amount)} 출금을 신청했어요`); render(); }
    else U.toast(res.msg, { kind: 'err' });
  }

  /* ---------- cash ---------- */
  function viewCash() {
    const c = S.db().cash[ME];
    return `
      <div class="ph"><h2>캐시</h2><p>견적 발송비로 사용됩니다. 충전 캐시는 현금 환불이 제한됩니다.</p>
        <div class="r"><button class="btn btn-sm btn-primary" data-charge="1">충전하기</button></div></div>
      <div class="pgrid c2">
        <div class="pcard"><div class="bd">
          <div class="f12 txt-mute">보유 캐시</div>
          <div class="money-big">${won(c.balance)}<span style="font-size:15px;font-weight:700;margin-left:3px">원</span></div>
          <div class="money-sub">최근 30일 사용 ${wonW(Math.abs(c.history.filter((h) => h.type === 'spend' && h.at > Date.now() - 30 * S.DAY).reduce((a, h) => a + h.amount, 0)))}</div>
          <div style="display:flex;gap:6px;margin-top:16px;flex-wrap:wrap">
            ${[30000, 50000, 100000, 200000].map((a) => `<button class="chip" data-charge="${a}">+${won(a)}원</button>`).join('')}
          </div>
          <div class="note mt16">${U.I('info', 15)} 충전 캐시는 견적 발송에만 사용되고, 자동 환불된 금액도 캐시로 돌아옵니다. 보너스 캐시는 출금할 수 없습니다.</div>
        </div></div>
        <div class="pcard">
          <div class="hd"><h3>사용·충전 내역</h3><span class="r">${c.history.length}건</span></div>
          <div class="bd">
            ${c.history.slice(0, 12).map((h) => `<div class="tx"><span class="ic ${h.amount > 0 ? 'plus' : 'minus'}">${U.I(h.type === 'refund' ? 'refresh' : h.amount > 0 ? 'plus' : 'send', 14)}</span>
              <div class="grow"><div class="t">${esc(h.note)}</div><div class="m">${S.dtstr(h.at)}</div></div>
              <div><div class="amt ${h.amount > 0 ? 'plus' : 'minus'}">${h.amount > 0 ? '+' : ''}${won(h.amount)}</div><div class="bal">잔액 ${wonW(h.balance)}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="pcard" style="margin-top:12px">
        <div class="hd"><h3>분야별 발송비</h3><span class="r">관리자 설정에 따라 변경됩니다</span></div>
        <div class="bd flush"><table class="tbl"><thead><tr><th>구분</th><th>분야</th><th class="num">발송비</th><th class="num">발송 가능 건수</th></tr></thead><tbody>
          ${S.CATS.map((cat) => { const f = S.feeOf(cat.id); return `<tr><td class="txt-mute">${S.feeGroup(cat.id)}</td><td>${esc(cat.name)}</td><td class="num"><b>${wonW(f)}</b></td><td class="num">${Math.floor(c.balance / f)}건</td></tr>`; }).join('')}
        </tbody></table></div>
      </div>
      <div style="height:20px"></div>`;
  }

  function chargeSheet(amount) {
    let amt = Number(amount) || 50000;
    U.sheet({
      title: '캐시 충전',
      body: `<div class="chip-row">${[30000, 50000, 100000, 200000, 300000].map((a) => `<button class="chip ${a === amt ? 'on' : ''}" data-amt="${a}">${won(a)}원</button>`).join('')}</div>
        <div class="field"><label>충전 금액</label><input class="inp" id="ch-amt" type="number" value="${amt}"><p class="hint">부가세 포함 금액으로 충전됩니다.</p></div>
        <div class="fee-box" style="margin-top:14px;background:var(--bg-2)"><div class="row between"><span>충전 후 잔액</span><b>${wonW(S.db().cash[ME].balance + amt)}</b></div></div>
        <div class="pay-methods" style="margin-top:14px"><div class="pay on"><span class="rd"><i></i></span><span class="nm">카드 결제</span><span class="tag">즉시 충전</span></div>
        <div class="pay"><span class="rd"><i></i></span><span class="nm">가상계좌 입금</span><span class="tag">입금 확인 후</span></div></div>`,
      foot: `<button class="btn btn-primary btn-block" id="ch-do">${wonW(amt)} 충전하기</button>`,
      onMount: (wrap) => {
        wrap.querySelectorAll('[data-amt]').forEach((b) => b.addEventListener('click', () => { amt = Number(b.dataset.amt); U.closeSheet(); chargeSheet(amt); }));
        wrap.querySelector('#ch-do').addEventListener('click', () => {
          const v = Number(wrap.querySelector('#ch-amt').value);
          if (!v || v < 10000) { U.toast('10,000원 이상 충전해 주세요', { kind: 'err' }); return; }
          S.chargeCash(ME, v);
          U.closeSheet(); U.toast(`${wonW(v)} 충전했어요`); render();
        });
      },
    });
  }

  /* ---------- verify ---------- */
  function viewVerify() {
    const p = me();
    const ap = S.db().admin.approvals.filter((a) => a.proId === ME);
    const pending = ap.find((a) => a.status === 'pending');
    return `
      <div class="ph"><h2>인증 관리</h2><p>개인은 판매할 수 없습니다. 사업자·본인·주소 인증 후 관리자 승인이 필요합니다.</p></div>
      ${pending ? `<div class="note amber mb">${U.I('clock', 15)} <div><b>입점 심사가 진행 중입니다.</b><br>${S.dtstr(pending.at)} 신청 · 영업일 기준 1~2일 내 결과를 알려드립니다.</div></div>` : ''}
      <div class="vcard ${p.badges.includes('사업자') ? 'done' : ''}">
        <span class="ic">${U.I('store', 20)}</span>
        <div class="grow"><h4>사업자 인증 ${p.badges.includes('사업자') ? '<span class="badge green">승인 완료</span>' : '<span class="badge">미인증</span>'}</h4>
          <p>사업자등록번호와 대표자 정보를 확인합니다. 세금계산서 발행과 정산 계좌가 연결됩니다.</p>
          <p class="f12 txt-mute mt8">등록 정보 · 000-00-00000 / 박지훈 / 스튜디오 온도</p></div>
        <button class="btn btn-xs btn-line" data-verify="사업자">${p.badges.includes('사업자') ? '정보 변경' : '인증 신청'}</button>
      </div>
      <div class="vcard done">
        <span class="ic">${U.I('user', 20)}</span>
        <div class="grow"><h4>본인 인증 <span class="badge green">승인 완료</span></h4>
          <p>휴대폰 본인확인으로 대표자 본인 여부를 확인합니다.</p>
          <p class="f12 txt-mute mt8">박지훈 · 010-****-3341</p></div>
        <button class="btn btn-xs btn-line" data-verify="본인">재인증</button>
      </div>
      <div class="vcard ${pending ? 'wait' : 'done'}">
        <span class="ic">${U.I('pin', 20)}</span>
        <div class="grow"><h4>주소 인증 ${pending ? '<span class="badge amber">심사중</span>' : '<span class="badge green">승인 완료</span>'}</h4>
          <p>활동 지역과 사업장 주소를 확인합니다. 방문 서비스는 주소 인증이 필요합니다.</p>
          <p class="f12 txt-mute mt8">서울 마포구 성미산로 00, 3층</p></div>
        <button class="btn btn-xs btn-line" data-verify="주소">${pending ? '서류 보기' : '인증 신청'}</button>
      </div>
      <div class="pcard" style="margin-top:14px">
        <div class="hd"><h3>제출 서류</h3><span class="r">최근 1년</span></div>
        <div class="bd flush"><table class="tbl"><thead><tr><th>종류</th><th>제출일</th><th>상태</th><th>비고</th></tr></thead><tbody>
          ${ap.map((a) => `<tr><td>${esc(a.type)}</td><td>${S.dtstr(a.at).slice(0, 10)}</td><td>${a.status === 'approved' ? '<span class="badge green">승인</span>' : a.status === 'pending' ? '<span class="badge amber">심사중</span>' : '<span class="badge red">반려</span>'}</td><td class="txt-mute">${esc(a.memo || '')}</td></tr>`).join('') || '<tr><td colspan="4" class="txt-mute">제출 이력이 없습니다.</td></tr>'}
        </tbody></table></div>
      </div>
      <div class="note mt16">${U.I('info', 15)} 인증 서류는 심사 목적으로만 사용되고, 승인 후 90일 뒤 파기됩니다. (데모 환경에서는 실제 업로드가 일어나지 않습니다)</div>
      <div style="height:20px"></div>`;
  }

  function verifySheet(type) {
    U.sheet({
      title: type + ' 인증 신청',
      body: `<div class="note brand">${U.I('shield', 15)} <div>${type === '사업자' ? '사업자등록증 사본과 대표자 신분증을 준비해 주세요.' : type === '본인' ? '휴대폰 본인확인 후 인증이 완료됩니다.' : '사업장 주소가 확인되는 서류(임대차계약서 등)를 제출해 주세요.'}</div></div>
        <div class="field"><label>${type === '사업자' ? '사업자등록번호' : type === '본인' ? '휴대폰 번호' : '사업장 주소'}</label>
          <input class="inp" value="${type === '사업자' ? '000-00-00000' : type === '본인' ? '010-****-3341' : '서울 마포구 성미산로 00, 3층'}"></div>
        <div class="field"><label>서류 첨부</label><label class="chk" style="justify-content:center;min-height:88px"><span class="bx">${U.I('upload', 13)}</span><span class="t" style="text-align:center"><b>파일 선택</b><small>PDF·JPG·PNG · 10MB 이하</small></span></label></div>`,
      foot: `<button class="btn btn-primary btn-block" id="v-send">인증 신청하기</button>`,
      onMount: (wrap) => {
        wrap.querySelector('#v-send').addEventListener('click', () => {
          const d = S.db();
          d.admin.approvals.unshift({ id: S.uid('ap'), proId: ME, at: Date.now(), status: 'pending', type: type + ' 인증', docs: ['제출 서류'], memo: '업주 재신청' });
          S.log('업주', '인증 신청', me().store, type);
          S.save(); U.closeSheet(); U.toast('인증을 신청했어요. 관리자 심사 후 반영됩니다'); render();
        });
      },
    });
  }

  /* ---------- chat ---------- */
  function viewChat(tid) {
    const threads = myThreads().sort((a, b) => {
      const la = a.messages.length ? a.messages[a.messages.length - 1].at : a.createdAt;
      const lb = b.messages.length ? b.messages[b.messages.length - 1].at : b.createdAt;
      return lb - la;
    });
    const isMobile = window.matchMedia('(max-width:960px)').matches;
    if (!tid && threads.length && !isMobile) tid = threads[0].id;
    const t = tid ? S.thread(tid) : null;
    if (t) S.markRead(t.id, 'pro');
    const list = `<div class="chat-list">
      <div class="h"><b>채팅</b><span class="badge brand" style="margin-left:auto">${threads.length}</span></div>
      <div class="items">${threads.map((x) => {
        const last = x.messages[x.messages.length - 1];
        const un = x.readByPro < x.messages.length && last && last.from === 'customer';
        return `<div class="chat-item ${t && x.id === t.id ? 'on' : ''}" data-thread="${x.id}">
          <span class="av" style="background:#4E5968">${U.initial(x.customerName)}</span>
          <div class="body"><div class="nm">${esc(x.customerName)}<span>${last ? ago(last.at) : ''}</span></div>
            <div class="last">${last ? esc(last.kind === 'quote' ? '[견적서]' : last.kind === 'order' ? '[주문]' : (last.from === 'pro' ? '나: ' : '') + last.text) : ''}</div></div>
          ${un ? '<span class="unread">1</span>' : ''}</div>`;
      }).join('') || '<div class="chat-empty">아직 대화가 없어요</div>'}</div></div>`;
    const room = t ? `<div class="chat-room">
      <div class="chat-head">
        <a class="icon-btn chat-back" href="#/chat" aria-label="목록">${U.I('back', 18)}</a>
        <span class="av" style="background:#4E5968">${U.initial(t.customerName)}</span>
        <div><div class="nm">${esc(t.customerName)}</div><div class="sub">${t.requestId ? esc(S.request(t.requestId)?.no || '') : t.orderId ? esc(S.order(t.orderId)?.no || '') : '일반 문의'}</div></div>
        <div class="acts">${t.requestId ? `<a class="btn btn-xs btn-line" href="index.html#/req/${t.requestId}">요청서</a>` : ''}<span class="badge green">잇고 인증</span></div>
      </div>
      <div class="chat-body" id="chat-body">
        ${t.messages.map((m) => {
          if (m.from === 'system') {
            if (m.kind === 'quote') return `<div class="msg sys"><div class="sys-card quote">${U.I('receipt', 15)}<div class="f12 txt-mute">보낸 견적</div><div class="q">${wonW(m.amount)}</div><div class="m">작업일 ${m.days}일</div></div></div>`;
            if (m.kind === 'order') return `<div class="msg sys"><div class="sys-card">${U.I('check', 15)}<div>${esc(m.text)}${m.amount ? `<br><b>${wonW(m.amount)}</b>` : ''}</div></div></div>`;
            return `<div class="msg sys"><div class="sys-card guide">${U.I('shield', 16)}<div><b>잇고 알리미</b>${esc(m.text)}</div></div></div>`;
          }
          const mine = m.from === 'pro';
          return `<div class="msg ${mine ? 'me' : ''}">${mine ? '' : `<span class="av" style="background:#4E5968">${U.initial(t.customerName)}</span>`}
            <div class="tm">${ago(m.at)}</div><div class="bubble">${esc(m.text)}</div></div>`;
        }).join('')}
      </div>
      <div class="chat-input"><textarea id="chat-text" rows="1" placeholder="고객에게 보낼 메시지"></textarea><button class="send" id="chat-send">${U.I('send', 19)}</button></div>
    </div>` : `<div class="chat-empty">대화를 선택해 주세요</div>`;
    return `<div class="chat-wrap ${tid ? '' : 'list-mode'}" style="height:calc(100vh - 120px)">${list}${room}</div>`;
  }

  /* ---------- profile ---------- */
  function viewProfile() {
    const p = me();
    return `
      <div class="ph"><h2>프로필</h2><p>고객에게 노출되는 정보입니다. 응답이 빠를수록 견적 선택률이 높아집니다.</p></div>
      <div class="pcard"><div class="bd">
        <div class="row" style="gap:14px">
          <span class="av xl" style="background:${p.color}">${U.initial(p.store)}</span>
          <div class="grow"><div class="row" style="gap:6px"><b style="font-size:17px;letter-spacing:-.04em">${esc(p.store)}</b>${p.badges.map((b) => `<span class="badge ${b === '우수고수' ? 'amber' : 'green'}">${b}</span>`).join('')}</div>
            <div class="f12 txt-mute" style="margin-top:4px">${esc(p.owner)} · ${p.since}년부터 활동 · ${esc(p.region)}</div></div>
          <span class="badge line">프로필 완성도 92%</span>
        </div>
        <div class="hr"></div>
        <div class="form-grid">
          <div class="full"><label class="lab">대표 소개</label><textarea class="inp" id="pf-intro" style="min-height:100px">${esc(p.intro)}</textarea></div>
          <div><label class="lab">활동 지역</label><input class="inp" id="pf-region" value="${esc(p.region)}"></div>
          <div><label class="lab">평균 응답 시간(분)</label><input class="inp" id="pf-resp" type="number" value="${p.resp}"></div>
          <div class="full"><label class="lab">전문 분야</label><div class="chip-row">${p.subs.map((s) => `<span class="chip on">${esc(s)}</span>`).join('')}<button class="chip">+ 추가</button></div></div>
        </div>
        <div class="row between mt20"><span class="f12 txt-mute">변경 사항은 고객 화면에 즉시 반영됩니다.</span><button class="btn btn-primary" id="pf-save">저장</button></div>
      </div></div>
      <div class="pcard" style="margin-top:12px">
        <div class="hd"><h3>활동 지표</h3><span class="r">최근 30일</span></div>
        <div class="bd"><div class="pstats" style="grid-template-columns:repeat(4,1fr)">
          <div class="pstat" style="border:0;background:var(--bg-2)"><div class="k">프로필 조회</div><div class="v">${won(p.hired * 3)}</div></div>
          <div class="pstat" style="border:0;background:var(--bg-2)"><div class="k">견적 전환율</div><div class="v">${Math.min(38, 12 + (p.reviews % 20))}<small>%</small></div></div>
          <div class="pstat" style="border:0;background:var(--bg-2)"><div class="k">재거래율</div><div class="v">${(58 + (p.reviews % 24))}<small>%</small></div></div>
          <div class="pstat" style="border:0;background:var(--bg-2)"><div class="k">응답률</div><div class="v">98<small>%</small></div></div>
        </div></div>
      </div>
      <div style="height:20px"></div>`;
  }

  /* ---------- router ---------- */
  function parseHash() {
    const h = (location.hash || '#/dash').replace(/^#/, '');
    const [path] = h.split('?');
    return path.split('/').filter(Boolean);
  }
  let lastPath = null;
  function render() {
    const parts = parseHash();
    const head = parts[0] || 'dash';
    const cur = parts.join('/');
    if (lastPath && lastPath !== cur) window.scrollTo({ top: 0 });
    lastPath = cur;
    let html = '';
    let active = head;
    switch (head) {
      case 'requests': html = viewRequests(); break;
      case 'quotes': html = viewQuotes(); break;
      case 'products': html = viewProducts(); break;
      case 'product': html = viewProductForm(parts[1] === 'new' ? null : parts[1]); active = 'products'; break;
      case 'orders': html = viewOrders(); break;
      case 'wallet': html = viewWallet(); break;
      case 'cash': html = viewCash(); break;
      case 'verify': html = viewVerify(); break;
      case 'chat': html = viewChat(parts[1]); break;
      case 'profile': html = viewProfile(); break;
      default: html = viewDash(); active = 'dash';
    }
    renderChrome(active);
    app.innerHTML = html;
    const body = document.getElementById('chat-body'); if (body) body.scrollTop = body.scrollHeight;
    bind(head, parts);
  }

  /* ---------- events ---------- */
  function bind(head, parts) {
    document.querySelectorAll('[data-reqtab]').forEach((b) => b.addEventListener('click', () => { state.reqTab = b.dataset.reqtab; render(); }));
    document.querySelectorAll('[data-ordtab]').forEach((b) => b.addEventListener('click', () => { state.ordTab = b.dataset.ordtab; render(); }));
    document.querySelectorAll('[data-quote]').forEach((b) => b.addEventListener('click', () => quoteSheet(b.dataset.quote)));
    document.querySelectorAll('[data-sim48]').forEach((b) => b.addEventListener('click', () => {
      const q = S.quote(b.dataset.sim48); q.createdAt = Date.now() - 49 * S.HOUR; S.save(true); S.sweep();
      U.toast('48시간 미열람 상태로 변경했어요. 발송비가 100% 환불됩니다'); render();
    }));
    document.querySelectorAll('[data-sim24]').forEach((b) => b.addEventListener('click', () => {
      const q = S.quote(b.dataset.sim24); q.status = 'viewed'; q.viewedAt = Date.now() - 25 * S.HOUR; q.replied = false; S.save(true); S.sweep();
      U.toast('열람 후 24시간 무응답 상태로 변경했어요. 30%가 환불됩니다'); render();
    }));
    document.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => {
      S.setOrderStatus(b.dataset.start, 'working'); U.toast('작업을 시작했어요'); render();
    }));
    document.querySelectorAll('[data-deliver]').forEach((b) => b.addEventListener('click', () => deliverFlow(b.dataset.deliver)));
    document.querySelectorAll('[data-withdraw]').forEach((b) => b.addEventListener('click', withdrawFlow));
    document.querySelectorAll('[data-charge]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.charge; chargeSheet(v === '1' ? 50000 : Number(v)); }));
    document.querySelectorAll('[data-verify]').forEach((b) => b.addEventListener('click', () => verifySheet(b.dataset.verify)));
    document.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => nav('/product/' + b.dataset.edit)));
    document.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => nav('/chat/' + b.dataset.thread)));

    // product form
    if (head === 'product') {
      const picker = document.getElementById('thumb-pick');
      if (picker) picker.querySelectorAll('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
        picker.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on');
      }));
      const add = document.getElementById('opt-add');
      if (add) add.addEventListener('click', () => {
        const rows = document.getElementById('opt-rows');
        if (rows.children.length >= 4) { U.toast('옵션은 최대 4개까지 추가할 수 있어요', { kind: 'err' }); return; }
        const div = document.createElement('div'); div.className = 'opt-edit';
        div.innerHTML = '<input class="inp" data-opt-name placeholder="옵션명"><input class="inp" data-opt-desc placeholder="설명"><input class="inp" data-opt-add type="number" placeholder="추가금" style="max-width:120px"><button class="btn btn-xs btn-line" data-opt-del>삭제</button>';
        rows.appendChild(div);
        div.querySelector('[data-opt-del]').addEventListener('click', () => div.remove());
      });
      document.querySelectorAll('[data-opt-del]').forEach((b) => b.addEventListener('click', () => b.closest('.opt-edit').remove()));
      const save = document.getElementById('f-save');
      if (save) save.addEventListener('click', () => {
        const pid = parts[1] === 'new' ? null : parts[1];
        const title = document.getElementById('f-title').value.trim();
        if (title.length < 4) { U.toast('상품명을 4자 이상 입력해 주세요', { kind: 'err' }); return; }
        const cat = document.getElementById('f-cat').value;
        const sub = document.getElementById('f-sub').value.trim() || S.cat(cat).subs[0];
        const summary = document.getElementById('f-summary').value.trim();
        const thumb = document.querySelector('#thumb-pick button.on')?.dataset.thumb || 'mk-card.jpg';
        const tiers = {};
        ['STANDARD', 'DELUXE', 'PREMIUM'].forEach((k) => {
          tiers[k] = {
            key: k,
            name: document.querySelector(`[data-tier-name="${k}"]`).value || k,
            price: Number(document.querySelector(`[data-tier-price="${k}"]`).value) || 10000,
            days: Number(document.querySelector(`[data-tier-days="${k}"]`).value) || 3,
            revisions: document.querySelector(`[data-tier-rev="${k}"]`).value || '1회',
            includes: [k + ' 기본 포함'],
            desc: document.querySelector(`[data-tier-name="${k}"]`).value || k,
          };
        });
        const options = [...document.querySelectorAll('.opt-edit')].map((r) => ({
          id: 'op' + Math.random().toString(36).slice(2, 6),
          name: r.querySelector('[data-opt-name]').value.trim(),
          desc: r.querySelector('[data-opt-desc]').value.trim(),
          add: Number(r.querySelector('[data-opt-add]').value) || 0,
          days: 0,
        })).filter((o) => o.name);
        if (pid) {
          const p = S.product(pid);
          Object.assign(p, { title, cat, sub, summary, thumb, tiers, options });
          S.log('업주', '상품 수정', p.title, title);
        } else {
          if (myProducts().length >= 25) { U.toast('상품은 최대 25개까지 등록할 수 있어요', { kind: 'err' }); return; }
          const p = {
            id: S.uid('pd'), proId: ME, cat, sub, title, thumb, gallery: [thumb], rating: 0, reviews: 0, sold: 0,
            createdAt: Date.now(), badge: '', summary, common: '결제 후 자료를 전달해 주시면 작업을 시작합니다.', specs: [['작업일', '패키지 기준'], ['수정', '패키지 기준']],
            tiers, options, faq: [],
          };
          S.db().products.unshift(p);
          S.log('업주', '상품 등록', p.title, `${cat} · ${wonW(tiers.STANDARD.price)}부터`);
        }
        S.save(); U.toast(pid ? '상품을 수정했어요' : '상품을 등록했어요'); nav('/products');
      });
    }
    // profile save
    const pf = document.getElementById('pf-save');
    if (pf) pf.addEventListener('click', () => {
      const p = me();
      p.intro = document.getElementById('pf-intro').value.trim();
      p.region = document.getElementById('pf-region').value.trim();
      p.resp = Number(document.getElementById('pf-resp').value) || p.resp;
      S.log('업주', '프로필 수정', p.store, p.region);
      S.save(); U.toast('프로필을 저장했어요'); render();
    });
    // chat
    const send = document.getElementById('chat-send');
    const ta = document.getElementById('chat-text');
    if (send && parts[1]) {
      const doSend = () => {
        const v = ta.value.trim(); if (!v) return;
        S.sendMessage(parts[1], 'pro', v); ta.value = ''; render();
        const b = document.getElementById('chat-body'); if (b) b.scrollTop = b.scrollHeight;
      };
      send.addEventListener('click', doSend);
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doSend(); } });
    }
  }

  window.addEventListener('hashchange', render);
  if (!location.hash) location.hash = '/dash';
  render();
})();
