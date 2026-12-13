/* =========================================================================
   잇고 v3 — 관리자 (admin.html)
   ========================================================================= */
(function () {
  const S = window.ITGO, U = window.UI;
  const won = S.won, wonW = S.wonW, esc = S.esc, ago = S.ago, dstr = S.dstr;
  const app = document.getElementById('app');
  const AUTH = 'itgo_v3_admin';
  const authed = () => sessionStorage.getItem(AUTH) === '1';
  const state = { logFilter: 'all', settleFilter: 'all' };

  const NAV = [
    { g: '운영' },
    { k: 'dash', t: '대시보드', ic: 'chart' },
    { k: 'approvals', t: '입점·인증 심사', ic: 'badge' },
    { k: 'reports', t: '신고·직거래', ic: 'flag' },
    { g: '거래' },
    { k: 'settle', t: '정산·수수료', ic: 'krw' },
    { k: 'fees', t: '견적 발송비', ic: 'settings' },
    { k: 'pros', t: '업주 관리', ic: 'users' },
    { g: '시스템' },
    { k: 'logs', t: '감사 로그', ic: 'receipt' },
  ];
  const TITLES = { dash: '대시보드', approvals: '입점·인증 심사', reports: '신고·직거래 모니터링', settle: '정산·수수료', fees: '견적 발송비 설정', pros: '업주 관리', logs: '감사 로그' };
  const MTABS = [['dash', '대시보드'], ['approvals', '심사'], ['reports', '신고'], ['settle', '정산'], ['fees', '발송비'], ['pros', '업주'], ['logs', '로그']];

  /* ---------- aggregates ---------- */
  function feeRevenue() {
    let gmv = 0, fee = 0;
    S.db().orders.forEach((o) => { gmv += o.amount.total; fee += o.amount.feeCustomer + o.amount.feePro; });
    return { gmv, fee };
  }
  function quoteRevenue() {
    let spend = 0, refund = 0;
    Object.keys(S.db().cash).forEach((pid) => {
      (S.db().cash[pid].history || []).forEach((h) => {
        if (h.type === 'spend') spend += Math.abs(h.amount);
        if (h.type === 'refund') refund += h.amount;
      });
    });
    return { spend, refund, net: spend - refund };
  }
  function pendingApprovals() { return S.db().admin.approvals.filter((a) => a.status === 'pending'); }
  function openReports() { return S.db().admin.reports.filter((r) => r.status === 'open'); }

  /* ---------- chrome ---------- */
  function renderChrome(active) {
    const counts = { approvals: pendingApprovals().length, reports: openReports().length };
    document.getElementById('snav').innerHTML = NAV.map((n) => {
      if (n.g) return `<div class="sec">${n.g}</div>`;
      const c = counts[n.k];
      return `<a href="#/${n.k}" class="${active === n.k ? 'on' : ''}">${U.I(n.ic, 18)}${n.t}${c ? `<span class="n">${c}</span>` : ''}</a>`;
    }).join('');
    document.getElementById('suser').innerHTML = `<div class="card"><span class="av sm" style="background:#191F28">관</span>
      <div class="grow"><div class="nm">운영자</div><div class="mt">admin@itgo.kr · 최고 관리자</div></div></div>`;
    document.getElementById('mtabs').innerHTML = MTABS.map(([k, t]) => `<a href="#/${k}" class="${active === k ? 'on' : ''}">${t}${counts[k] ? ` <span class="cnt">${counts[k]}</span>` : ''}</a>`).join('');
    document.getElementById('ptitle').textContent = TITLES[active] || '관리자';
    const mc = document.getElementById('m-cust'); if (mc) mc.innerHTML = U.I('external', 20);
    const mo = document.getElementById('m-out'); if (mo) { mo.innerHTML = U.I('logout', 20); mo.onclick = logout; }
  }

  /* ---------- dashboard ---------- */
  function viewDash() {
    const { gmv, fee } = feeRevenue();
    const q = quoteRevenue();
    const pend = pendingApprovals();
    const rep = openReports();
    const pros = S.db().pros;
    const activePros = pros.filter((p) => p.verified).length;
    const orders = S.db().orders;
    const days = [...Array(7)].map((_, i) => {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i));
      const next = d.getTime() + S.DAY;
      const cnt = orders.filter((o) => o.createdAt >= d.getTime() && o.createdAt < next).length;
      const qs = S.db().quotes.filter((x) => x.createdAt >= d.getTime() && x.createdAt < next).length;
      return { label: `${d.getMonth() + 1}/${d.getDate()}`, cnt, qs };
    });
    const maxV = Math.max(1, ...days.map((d) => d.cnt * 3 + d.qs));
    const chart = `<div class="pcard">
      <div class="hd"><h3>최근 7일 활동</h3><span class="r">주문 · 견적 발송</span></div>
      <div class="bd">
        <div style="display:flex;align-items:flex-end;gap:12px;height:180px;background:repeating-linear-gradient(to top,transparent 0,transparent 44px,var(--line-2) 44px,var(--line-2) 45px);border-radius:4px">
          ${days.map((d) => {
            const v = d.cnt * 3 + d.qs;
            const h = Math.max(4, Math.round((v / maxV) * 140));
            const hc = v ? Math.round((d.cnt * 3 / v) * h) : 0;
            const hq = v ? h - hc : 0;
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;justify-content:flex-end">
              <span style="font-size:10px;color:var(--mute);font-weight:600">${v}</span>
              <div style="width:66%;display:flex;align-items:flex-end;gap:3px;height:${h}px">
                <i style="flex:1.5;height:${hc}px;background:var(--brand);border-radius:3px 3px 0 0;display:block"></i>
                <i style="flex:1;height:${hq}px;background:var(--brand-100);border-radius:3px 3px 0 0;display:block"></i>
              </div>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;align-items:flex-end;gap:12px;margin-top:6px">
          ${days.map((d) => `<div style="flex:1;text-align:center;font-size:10.5px;color:var(--mute)">${d.label}</div>`).join('')}
        </div>
        <div class="row" style="gap:14px;margin-top:10px"><span class="f12 txt-mute"><span style="display:inline-block;width:8px;height:8px;background:var(--brand);border-radius:2px;margin-right:4px"></span>주문</span>
          <span class="f12 txt-mute"><span style="display:inline-block;width:8px;height:8px;background:var(--brand-100);border-radius:2px;margin-right:4px"></span>견적 발송</span></div>
        <div class="hr"></div>
        <div class="row" style="gap:26px">
          <div><div class="f12 txt-mute">이번 주 주문</div><b style="font-size:15px">${days.reduce((a, d) => a + d.cnt, 0)}건</b></div>
          <div><div class="f12 txt-mute">이번 주 견적</div><b style="font-size:15px">${days.reduce((a, d) => a + d.qs, 0)}건</b></div>
          <div><div class="f12 txt-mute">평균 객단가</div><b style="font-size:15px">${orders.length ? wonW(Math.round(gmv / orders.length)) : '0원'}</b></div>
        </div>
      </div>
    </div>`;
    return `
      <div class="ph"><h2>운영 현황</h2><p>${S.dtstr(Date.now()).slice(0, 10)} 기준 · 데모 데이터</p>
        <div class="r"><button class="btn btn-sm btn-line" id="refresh">${U.I('refresh', 15)} 새로고침</button></div></div>

      <div class="pstats">
        <div class="pstat"><div class="k">거래액 (GMV)</div><div class="v">${won(gmv)}<small>원</small></div><div class="d pos">주문 ${orders.length}건</div></div>
        <div class="pstat"><div class="k">거래 수수료 수입</div><div class="v">${won(fee)}<small>원</small></div><div class="d">총 5% · 고객2%+업주3%</div></div>
        <div class="pstat"><div class="k">견적 발송비 수입</div><div class="v">${won(q.net)}<small>원</small></div><div class="d">환불 ${wonW(q.refund)} 차감 후</div></div>
        <div class="pstat brand"><div class="k">심사 대기</div><div class="v">${pend.length}<small>건</small></div><div class="d">신고 미처리 ${rep.length}건</div></div>
      </div>

      <div class="pgrid c3" style="margin-top:16px">
        <div class="stack" style="gap:14px">
          ${chart}
          <div class="pcard">
            <div class="hd"><h3>최근 정산</h3><a class="link" href="#/settle" style="margin-left:auto;font-size:12px">전체</a></div>
            <div class="bd flush"><table class="tbl"><thead><tr><th>주문</th><th class="num">결제</th><th class="num">수수료</th><th class="num">정산</th></tr></thead><tbody>
              ${orders.slice(0, 6).map((o) => `<tr><td><b>${esc(o.no)}</b><div class="f12 txt-mute" style="max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(S.pro(o.proId).store)} · ${esc(o.title)}</div></td><td class="num">${wonW(o.amount.total)}</td><td class="num"><b>${wonW(o.amount.feeCustomer + o.amount.feePro)}</b></td><td class="num">${wonW(o.amount.payout)}</td></tr>`).join('')}
            </tbody></table></div>
          </div>
        </div>

        <div class="stack" style="gap:14px">
          <div class="pcard">
            <div class="hd"><h3>처리할 일</h3></div>
            <div class="bd flush">
              <a class="rrow" href="#/approvals" style="text-decoration:none"><div class="main"><div class="top"><span class="badge amber">심사 대기</span><span class="f12 txt-mute" style="margin-left:auto">${pend.length}건</span></div>
                <h4>입점·인증 신청 검토</h4><div class="meta"><span>사업자·본인·주소 서류 확인</span></div></div></a>
              <a class="rrow" href="#/reports" style="text-decoration:none"><div class="main"><div class="top"><span class="badge red">신고</span><span class="f12 txt-mute" style="margin-left:auto">${rep.length}건</span></div>
                <h4>신고·직거래 감지 처리</h4><div class="meta"><span>안내 발송 또는 환불 판단</span></div></div></a>
              <a class="rrow" href="#/fees" style="text-decoration:none"><div class="main"><div class="top"><span class="badge">설정</span></div>
                <h4>분야별 견적 발송비</h4><div class="meta"><span>현재 ${S.CATS.length}개 분야 설정됨</span></div></div></a>
            </div>
          </div>

          <div class="pcard">
            <div class="hd"><h3>최근 활동 로그</h3><a class="link" href="#/logs" style="margin-left:auto;font-size:12px">전체</a></div>
            <div class="bd flush">
              ${S.db().admin.logs.slice(0, 8).map((l) => `<div class="tx" style="padding:11px 18px"><span class="ic">${U.I('dots', 14)}</span><div class="grow"><div class="t">${esc(l.action)} <span class="badge line">${esc(l.actor)}</span></div><div class="m">${esc(l.target)} · ${esc(l.detail || '')}</div></div><span class="f12 txt-mute" style="white-space:nowrap">${ago(l.at)}</span></div>`).join('')}
            </div>
          </div>

          <div class="pcard">
            <div class="hd"><h3>업주 현황</h3><a class="link" href="#/pros" style="margin-left:auto;font-size:12px">전체</a></div>
            <div class="bd">
              <div class="row between"><span class="f12 txt-mute">활성 업주</span><b>${activePros} / ${pros.length}명</b></div>
              <div class="prog thick" style="margin-top:8px"><i style="width:${Math.round(activePros / pros.length * 100)}%"></i></div>
              <div class="row between" style="margin-top:10px"><span class="f12 txt-mute">인증 대기</span><b>${pend.length}명</b></div>
              <div class="row between" style="margin-top:6px"><span class="f12 txt-mute">평균 평점</span><b>${(pros.reduce((a, p) => a + p.rating, 0) / pros.length).toFixed(2)}</b></div>
            </div>
          </div>
        </div>
      </div>
      <div style="height:20px"></div>`;
  }

  /* ---------- approvals ---------- */
  function viewApprovals() {
    const list = S.db().admin.approvals;
    const pend = list.filter((a) => a.status === 'pending');
    const done = list.filter((a) => a.status !== 'pending');
    return `
      <div class="ph"><h2>입점·인증 심사</h2><p>개인 판매 방지를 위해 사업자·본인·주소 3종을 확인합니다.</p></div>
      <div class="pstats" style="grid-template-columns:repeat(3,1fr)">
        <div class="pstat brand"><div class="k">심사 대기</div><div class="v">${pend.length}<small>건</small></div><div class="d">영업일 1~2일 내 처리</div></div>
        <div class="pstat"><div class="k">승인</div><div class="v">${list.filter((a) => a.status === 'approved').length}<small>건</small></div><div class="d">누적</div></div>
        <div class="pstat"><div class="k">반려</div><div class="v">${list.filter((a) => a.status === 'rejected').length}<small>건</small></div><div class="d">사유 통보됨</div></div>
      </div>
      <div class="pcard" style="margin-top:14px">
        <div class="hd"><h3>심사 대기</h3><span class="r">${pend.length}건</span></div>
        <div class="bd flush">
          ${pend.map((a) => {
            const p = S.pro(a.proId);
            return `<div class="rrow">
              <span class="av md" style="background:${p.color}">${U.initial(p.store)}</span>
              <div class="main"><div class="top"><span class="badge amber">${esc(a.type)}</span><span class="f12 txt-mute" style="margin-left:auto">${ago(a.at)}</span></div>
                <h4>${esc(p.store)} <span class="f12 txt-mute" style="font-weight:500">· ${esc(p.owner)}</span></h4>
                <div class="meta"><span>${esc(p.region)}</span><span>·</span><span>${esc(S.cat(p.cat).name)}</span><span>·</span><span>신청 ${dstr(a.at)}</span></div>
                <div class="row mt8" style="gap:5px;flex-wrap:wrap">${(a.docs || []).map((d) => `<span class="badge line">${U.I('file', 11)} ${esc(d)}</span>`).join('')}</div>
              </div>
              <div class="right"><button class="btn btn-xs btn-line" data-view-doc="${a.id}">서류 보기</button>
                <div class="row" style="gap:4px;margin-top:6px"><button class="btn btn-xs btn-line" data-reject="${a.id}">반려</button><button class="btn btn-xs btn-primary" data-approve="${a.id}">승인</button></div></div>
            </div>`;
          }).join('') || U.empty('심사 대기 중인 신청이 없어요', '새 신청이 들어오면 이곳에서 확인할 수 있습니다.')}
        </div>
      </div>
      <div class="pcard" style="margin-top:14px">
        <div class="hd"><h3>처리 완료</h3></div>
        <div class="bd flush"><table class="tbl"><thead><tr><th>업주</th><th>종류</th><th>신청일</th><th>결과</th><th>메모</th></tr></thead><tbody>
          ${done.map((a) => { const p = S.pro(a.proId); return `<tr><td>${esc(p.store)}</td><td>${esc(a.type)}</td><td>${dstr(a.at)}</td><td>${a.status === 'approved' ? '<span class="badge green">승인</span>' : '<span class="badge red">반려</span>'}</td><td class="txt-mute">${esc(a.memo || '')}</td></tr>`; }).join('')}
        </tbody></table></div>
      </div>
      <div style="height:20px"></div>`;
  }

  async function approveFlow(id, ok) {
    const a = S.db().admin.approvals.find((x) => x.id === id);
    const p = S.pro(a.proId);
    if (ok) {
      const r = await U.modal({ title: '입점을 승인할까요?', body: `<p><b>${esc(p.store)}</b>의 사업자·본인·주소 인증을 승인합니다. 승인 즉시 고객 화면에 인증 업주로 노출됩니다.</p>`, actions: [{ k: 'ok', t: '승인', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }] });
      if (r !== 'ok') return;
      S.approve(id, true, '서류 3종 확인 완료'); U.toast('승인했습니다'); render();
    } else {
      const r = await U.modal({
        title: '반려 사유', body: `<p>사유를 선택하면 업주에게 그대로 전달됩니다.</p>
          <div class="opts" style="margin-top:12px">${['사업자등록증 식별 불가', '주소 확인 서류 누락', '본인 인증 불일치', '업종과 분야 불일치'].map((x, i) => `<label class="opt ${i === 0 ? 'on' : ''}" data-reason="${x}"><span class="rd"><i></i></span><span class="tx"><b>${x}</b></span></label>`).join('')}</div>`,
        actions: [{ k: 'ok', t: '반려 처리', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
      });
      if (r !== 'ok') return;
      const reason = document.querySelector('.opt.on')?.dataset.reason || '서류 확인 불가';
      S.approve(id, false, reason); U.toast('반려했습니다'); render();
    }
  }

  /* ---------- reports ---------- */
  function viewReports() {
    const list = S.db().admin.reports;
    const open = list.filter((r) => r.status === 'open');
    return `
      <div class="ph"><h2>신고·직거래 모니터링</h2><p>채팅 내 연락처·계좌 감지와 고객 신고를 함께 봅니다.</p></div>
      <div class="pstats" style="grid-template-columns:repeat(3,1fr)">
        <div class="pstat brand"><div class="k">미처리</div><div class="v">${open.length}<small>건</small></div><div class="d">24시간 내 처리 권장</div></div>
        <div class="pstat"><div class="k">직거래 감지</div><div class="v">${list.filter((r) => r.type === '직거래 의심').length}<small>건</small></div><div class="d">안내 카드 자동 발송</div></div>
        <div class="pstat"><div class="k">허위 요청</div><div class="v">${list.filter((r) => r.type === '허위 요청').length}<small>건</small></div><div class="d">승인 시 100% 환불</div></div>
      </div>
      <div class="pcard" style="margin-top:14px">
        <div class="hd"><h3>신고 목록</h3><span class="r">${list.length}건</span></div>
        <div class="bd flush">
          ${list.map((r) => {
            const p = r.proId ? S.pro(r.proId) : null;
            const th = S.thread(r.target);
            return `<div class="rrow">
              <span class="ic" style="width:38px;height:38px;border-radius:11px;background:${r.status === 'open' ? 'var(--red-50)' : 'var(--bg-2)'};color:${r.status === 'open' ? 'var(--red)' : 'var(--mute)'};display:grid;place-items:center;flex:none">${U.I(r.type === '직거래 의심' ? 'alert' : 'flag', 18)}</span>
              <div class="main"><div class="top"><span class="badge ${r.type === '직거래 의심' ? 'red' : 'amber'}">${esc(r.type)}</span>${p ? `<span class="badge line">${esc(p.store)}</span>` : ''}<span class="f12 txt-mute" style="margin-left:auto">${ago(r.at)}</span></div>
                <h4>${esc(r.detail)}</h4>
                <div class="meta"><span>${th ? '채팅 ' + th.customerName : '요청서'}</span><span>·</span><span>감지 내용 “${esc(r.snippet)}”</span></div>
                <div class="quote">${U.I('info', 13)} 자동 안내 카드가 발송되었습니다. 사기·허위 요청이 확인되면 견적 발송비를 환불 처리하세요.</div>
              </div>
              <div class="right">
                ${r.status === 'open' ? `<span class="badge amber">미처리</span>
                  <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;justify-content:flex-end">
                    <button class="btn btn-xs btn-soft" data-report="${r.id}" data-act="안내 발송">안내 발송</button>
                    <button class="btn btn-xs btn-line" data-report="${r.id}" data-act="환불 100%">환불</button>
                    <button class="btn btn-xs btn-line" data-report="${r.id}" data-act="기각">기각</button></div>`
                  : `<span class="badge green">처리 완료</span><div class="f12 txt-mute" style="margin-top:6px">${esc(r.action || '')}</div>`}
              </div>
            </div>`;
          }).join('') || U.empty('신고가 없어요', '채팅에서 연락처가 감지되면 자동으로 이곳에 기록됩니다.')}
        </div>
      </div>
      <div class="note mt16">${U.I('info', 15)} 직거래 자체를 막지는 않습니다. 안내 카드로 위험을 알리고, 사기·허위 요청이 확인되면 견적 발송비를 환불 처리합니다.</div>
      <div style="height:20px"></div>`;
  }

  /* ---------- settle ---------- */
  function viewSettle() {
    const orders = S.db().orders;
    const filtered = state.settleFilter === 'all' ? orders : orders.filter((o) => o.status === state.settleFilter);
    const sum = (arr, f) => arr.reduce((a, o) => a + f(o), 0);
    return `
      <div class="ph"><h2>정산·수수료</h2><p>총 수수료 5% = 고객 2% + 업주 3%. 구매확정 후 12시간 예치 뒤 업주 정산.</p>
        <div class="r"><span class="badge line">부가세 포함가 기준</span></div></div>
      <div class="pstats">
        <div class="pstat"><div class="k">총 결제액</div><div class="v">${won(sum(orders, (o) => o.amount.total))}<small>원</small></div><div class="d">${orders.length}건</div></div>
        <div class="pstat"><div class="k">고객 수수료 (2%)</div><div class="v">${won(sum(orders, (o) => o.amount.feeCustomer))}<small>원</small></div><div class="d">결제 시 부과</div></div>
        <div class="pstat"><div class="k">업주 수수료 (3%)</div><div class="v">${won(sum(orders, (o) => o.amount.feePro))}<small>원</small></div><div class="d">정산 시 차감</div></div>
        <div class="pstat brand"><div class="k">운영 수수료 수입</div><div class="v">${won(sum(orders, (o) => o.amount.feeCustomer + o.amount.feePro))}<small>원</small></div><div class="d">견적비 수입 별도</div></div>
      </div>
      <div class="tab-scroll" style="margin-top:16px">
        ${[['all', '전체'], ['paid', '결제완료'], ['working', '작업중'], ['delivered', '납품완료'], ['confirmed', '구매확정']].map(([k, t]) => `<button class="${state.settleFilter === k ? 'on' : ''}" data-settle="${k}">${t} <span class="cnt">${k === 'all' ? orders.length : orders.filter((o) => o.status === k).length}</span></button>`).join('')}
      </div>
      <div class="pcard"><div class="bd flush"><table class="tbl">
        <thead><tr><th>주문번호</th><th>상품·서비스</th><th>업주</th><th>상태</th><th class="num">결제액</th><th class="num">고객 2%</th><th class="num">업주 3%</th><th class="num">업주 정산</th><th class="num">운영 수입</th></tr></thead>
        <tbody>${filtered.map((o) => `<tr>
          <td>${esc(o.no)}<div class="f12 txt-mute">${dstr(o.createdAt)}</div></td>
          <td>${esc(o.title)}</td>
          <td>${esc(S.pro(o.proId).store)}</td>
          <td>${o.status === 'confirmed' ? '<span class="badge green">구매확정</span>' : o.status === 'delivered' ? '<span class="badge brand">납품완료</span>' : o.status === 'revision' ? '<span class="badge red">수정요청</span>' : o.status === 'working' ? '<span class="badge amber">작업중</span>' : '<span class="badge">결제완료</span>'}</td>
          <td class="num">${wonW(o.amount.total)}</td>
          <td class="num">${wonW(o.amount.feeCustomer)}</td>
          <td class="num">${wonW(o.amount.feePro)}</td>
          <td class="num"><b>${wonW(o.amount.payout)}</b></td>
          <td class="num"><b style="color:var(--brand-700)">${wonW(o.amount.feeCustomer + o.amount.feePro)}</b></td>
        </tr>`).join('')}</tbody>
      </table></div></div>
      <div class="pgrid c2" style="margin-top:14px">
        <div class="pcard"><div class="hd"><h3>업주별 정산 요약</h3></div><div class="bd flush"><table class="tbl">
          <thead><tr><th>업주</th><th class="num">거래</th><th class="num">정산 예정</th><th class="num">출금 가능</th></tr></thead><tbody>
          ${[...new Set(orders.map((o) => o.proId))].map((pid) => {
            const os = orders.filter((o) => o.proId === pid);
            return `<tr><td>${esc(S.pro(pid).store)}</td><td class="num">${os.length}건</td><td class="num">${wonW(S.pending(pid).sum)}</td><td class="num">${wonW(S.available(pid))}</td></tr>`;
          }).join('')}</tbody></table></div></div>
        <div class="pcard"><div class="hd"><h3>수수료 정책</h3></div><div class="bd">
          <div class="co-rows">
            <div class="r"><span class="k">고객 결제</span><span class="v">상품가 + 2%</span></div>
            <div class="r"><span class="k">업주 정산</span><span class="v">상품가 - 3%</span></div>
            <div class="r"><span class="k">운영 수입</span><span class="v">총 5%</span></div>
            <div class="r"><span class="k">정산 예치</span><span class="v">구매확정 후 12시간</span></div>
            <div class="r"><span class="k">자동 확정</span><span class="v">납품 후 5일</span></div>
          </div>
          <div class="note mt12">${U.I('info', 14)} 부가세 포함 여부는 세무 검토 후 확정이 필요합니다. (현재 데모는 포함가 기준)</div>
        </div></div>
      </div>
      <div style="height:20px"></div>`;
  }

  /* ---------- fees ---------- */
  function viewFees() {
    const fees = S.db().admin.fees;
    const groups = { 생활: [], 전문: [], 시공: [] };
    S.CATS.forEach((c) => { const g = S.feeGroup(c.id); groups[g].push(c); });
    return `
      <div class="ph"><h2>견적 발송비 설정</h2><p>분야별로 업주가 견적을 보낼 때 차감되는 금액입니다. 저장 즉시 고객·업주 화면에 반영됩니다.</p>
        <div class="r"><button class="btn btn-sm btn-primary" id="fee-save-all">전체 저장</button></div></div>
      <div class="pstats" style="grid-template-columns:repeat(3,1fr)">
        <div class="pstat"><div class="k">생활 서비스</div><div class="v">${wonW(Math.min(...groups['생활'].map((c) => fees[c.id])))}~</div><div class="d">${groups['생활'].length}개 분야</div></div>
        <div class="pstat"><div class="k">디자인·IT</div><div class="v">${wonW(Math.min(...groups['전문'].map((c) => fees[c.id])))}~</div><div class="d">${groups['전문'].length}개 분야</div></div>
        <div class="pstat"><div class="k">인테리어·시공</div><div class="v">${wonW(Math.min(...groups['시공'].map((c) => fees[c.id])))}~</div><div class="d">${groups['시공'].length}개 분야</div></div>
      </div>
      <div class="pcard" style="margin-top:14px">
        <div class="hd"><h3>분야별 발송비</h3><span class="r">숨고 대비 20~40% 낮게 책정</span></div>
        <div class="bd flush">
          ${['생활', '전문', '시공'].map((g) => `<div style="padding:10px 18px;background:var(--bg-2);font-size:11.5px;font-weight:800;color:var(--mute);letter-spacing:.04em">${g}</div>
            ${groups[g].map((c) => `<div class="feebar">
              <span class="nm">${esc(c.name)}</span>
              <input class="inp num" type="number" data-fee="${c.id}" value="${fees[c.id]}" step="100">
              <span class="f12 txt-mute" style="margin-left:6px">원</span>
              <span class="f12 txt-mute perhint" style="margin-left:12px">${Math.floor(200000 / fees[c.id])}건/20만원</span>
              <button class="btn btn-xs btn-line save" data-fee-save="${c.id}">저장</button>
            </div>`).join('')}`).join('')}
        </div>
      </div>
      <div class="note mt16">${U.I('info', 15)} 발송비는 업주가 충전한 캐시에서 차감됩니다. 48시간 미열람 시 100%, 열람 후 24시간 무응답 시 30%가 자동 환불되므로 실제 수입은 환불분을 제외한 금액입니다.</div>
      <div style="height:20px"></div>`;
  }

  /* ---------- pros ---------- */
  function viewPros() {
    const pros = S.db().pros;
    return `
      <div class="ph"><h2>업주 관리</h2><p>인증 상태와 거래 지표를 함께 봅니다.</p></div>
      <div class="pcard"><div class="bd flush"><table class="tbl">
        <thead><tr><th>업주</th><th>분야</th><th>인증</th><th class="num">상품</th><th class="num">고용</th><th class="num">평점</th><th class="num">정산 예정</th><th class="num">출금 가능</th></tr></thead>
        <tbody>${pros.map((p) => {
          const ap = S.db().admin.approvals.find((a) => a.proId === p.id && a.status === 'pending');
          return `<tr>
            <td><div class="row" style="gap:8px"><span class="av sm" style="background:${p.color}">${U.initial(p.store)}</span><div><b>${esc(p.store)}</b><div class="f12 txt-mute">${esc(p.owner)} · ${esc(p.region)}</div></div></div></td>
            <td>${esc(S.cat(p.cat).name)}</td>
            <td>${p.verified ? '<span class="badge green">승인</span>' : ap ? '<span class="badge amber">심사중</span>' : '<span class="badge red">미인증</span>'}</td>
            <td class="num">${S.productsOfPro(p.id).length}</td>
            <td class="num">${won(p.hired)}</td>
            <td class="num">${p.rating}</td>
            <td class="num">${wonW(S.pending(p.id).sum)}</td>
            <td class="num">${wonW(S.available(p.id))}</td>
          </tr>`;
        }).join('')}</tbody></table></div></div>
      <div class="note mt16">${U.I('lock', 15)} 개인 판매를 막기 위해 사업자·본인·주소 인증과 관리자 승인을 모두 통과해야 상품이 노출됩니다.</div>
      <div style="height:20px"></div>`;
  }

  /* ---------- logs ---------- */
  function viewLogs() {
    const logs = S.db().admin.logs;
    const filtered = state.logFilter === 'all' ? logs : logs.filter((l) => l.actor === state.logFilter);
    const actors = ['all', ...new Set(logs.map((l) => l.actor))];
    return `
      <div class="ph"><h2>감사 로그</h2><p>고객·업주·관리자의 주요 행위가 시간순으로 기록됩니다.</p>
        <div class="r"><span class="badge line">${logs.length}건</span></div></div>
      <div class="tab-scroll">${actors.map((a) => `<button class="${state.logFilter === a ? 'on' : ''}" data-log="${a}">${a === 'all' ? '전체' : esc(a)}</button>`).join('')}</div>
      <div class="pcard"><div class="bd flush"><table class="tbl">
        <thead><tr><th style="width:150px">시각</th><th style="width:110px">주체</th><th style="width:150px">행위</th><th>대상</th><th>상세</th></tr></thead>
        <tbody>${filtered.map((l) => `<tr>
          <td class="txt-mute">${S.dtstr(l.at)}</td>
          <td><span class="badge ${l.actor === '관리자' ? 'dark' : l.actor === '시스템' ? 'line' : l.actor === '고객' ? 'brand' : 'green'}">${esc(l.actor)}</span></td>
          <td><b>${esc(l.action)}</b></td>
          <td>${esc(l.target)}</td>
          <td class="txt-mute">${esc(l.detail || '')}</td>
        </tr>`).join('')}</tbody>
      </table></div></div>
      <div class="note mt16">${U.I('shield', 15)} 로그는 수정·삭제할 수 없으며, 환불·승인·수수료 변경처럼 분쟁이 생길 수 있는 행위를 우선 기록합니다.</div>
      <div style="height:20px"></div>`;
  }

  /* ---------- router ---------- */
  function parseHash() { return (location.hash || '#/dash').replace(/^#/, '').split('/').filter(Boolean); }
  function render() {
    const loginEl = document.getElementById('login');
    const dbEl = document.getElementById('db');
    if (!authed()) {
      loginEl.hidden = false; dbEl.hidden = true;
      const f = document.getElementById('login-form');
      f.onsubmit = (e) => {
        e.preventDefault();
        const id = document.getElementById('lg-id').value.trim();
        const pw = document.getElementById('lg-pw').value;
        if (id === S.db().admin.id && pw === S.db().admin.pw) {
          sessionStorage.setItem(AUTH, '1'); S.log('관리자', '로그인', 'admin', '관리자 콘솔 접속');
          U.toast('관리자로 로그인했어요'); render();
        } else {
          U.toast('아이디 또는 비밀번호가 맞지 않습니다', { kind: 'err' });
        }
      };
      return;
    }
    loginEl.hidden = true; dbEl.hidden = false;
    const parts = parseHash();
    const head = parts[0] || 'dash';
    if (window.__lastPath && window.__lastPath !== head) window.scrollTo({ top: 0 });
    window.__lastPath = head;
    let html = ''; let active = head;
    switch (head) {
      case 'approvals': html = viewApprovals(); break;
      case 'reports': html = viewReports(); break;
      case 'settle': html = viewSettle(); break;
      case 'fees': html = viewFees(); break;
      case 'pros': html = viewPros(); break;
      case 'logs': html = viewLogs(); break;
      default: html = viewDash(); active = 'dash';
    }
    renderChrome(active);
    app.innerHTML = html;
    bind(head);
  }

  function logout() {
    sessionStorage.removeItem(AUTH);
    U.toast('로그아웃했어요'); render();
  }

  function bind(head) {
    const lg = document.getElementById('logout'); if (lg) lg.onclick = logout;
    const rf = document.getElementById('refresh'); if (rf) rf.addEventListener('click', () => { S.sweep(); U.toast('최신 상태로 갱신했어요'); render(); });
    document.querySelectorAll('[data-approve]').forEach((b) => b.addEventListener('click', () => approveFlow(b.dataset.approve, true)));
    document.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => approveFlow(b.dataset.reject, false)));
    document.querySelectorAll('[data-view-doc]').forEach((b) => b.addEventListener('click', () => {
      const a = S.db().admin.approvals.find((x) => x.id === b.dataset.viewDoc);
      const p = S.pro(a.proId);
      U.sheet({
        title: '제출 서류', body: `<div class="note brand">${U.I('shield', 15)} 데모 환경에서는 실제 서류 대신 제출 항목만 표시됩니다.</div>
          <div class="stack mt16">${(a.docs || []).map((d) => `<div class="card pad" style="display:flex;gap:10px;align-items:center"><span style="width:34px;height:34px;border-radius:9px;background:var(--bg-2);display:grid;place-items:center">${U.I('file', 16)}</span><div class="grow"><b class="f13">${esc(d)}</b><div class="f12 txt-mute">${esc(p.store)} · ${dstr(a.at)}</div></div><span class="badge green">확인</span></div>`).join('')}</div>
          <div class="mt16"><div class="f12 b7 txt-mute">신청 정보</div><div class="spec-table mt8"><div class="r"><div class="k">상호</div><div class="v">${esc(p.store)}</div></div><div class="r"><div class="k">대표자</div><div class="v">${esc(p.owner)}</div></div><div class="r"><div class="k">분야</div><div class="v">${esc(S.cat(p.cat).name)}</div></div><div class="r"><div class="k">주소</div><div class="v">${esc(p.region)}</div></div></div></div>`,
      });
    }));
    document.querySelectorAll('[data-report]').forEach((b) => b.addEventListener('click', async () => {
      const act = b.dataset.act;
      const r = await U.modal({
        title: act === '기각' ? '신고를 기각할까요?' : `${act} 처리할까요?`,
        body: act === '환불 100%' ? '<p>연결된 견적의 발송비를 100% 캐시로 환불합니다. 허위·장난 요청으로 확인된 경우에만 사용하세요.</p>' : act === '안내 발송' ? '<p>채팅에 안전거래 안내 메시지를 다시 보냅니다.</p>' : '<p>별도 조치 없이 신고를 종결합니다.</p>',
        actions: [{ k: 'ok', t: '처리', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }],
      });
      if (r !== 'ok') return;
      S.resolveReport(b.dataset.report, act); U.toast('처리했어요'); render();
    }));
    document.querySelectorAll('[data-settle]').forEach((b) => b.addEventListener('click', () => { state.settleFilter = b.dataset.settle; render(); }));
    document.querySelectorAll('[data-log]').forEach((b) => b.addEventListener('click', () => { state.logFilter = b.dataset.log; render(); }));
    document.querySelectorAll('[data-fee-save]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.feeSave;
      const v = Number(document.querySelector(`[data-fee="${id}"]`).value);
      if (!v || v < 500) { U.toast('발송비는 500원 이상으로 설정해 주세요', { kind: 'err' }); return; }
      S.setFee(id, v); U.toast(`${S.cat(id).name} 발송비를 ${wonW(v)}으로 저장했어요`); render();
    }));
    const all = document.getElementById('fee-save-all');
    if (all) all.addEventListener('click', () => {
      document.querySelectorAll('[data-fee]').forEach((inp) => {
        const v = Number(inp.value); if (v && v >= 500) S.db().admin.fees[inp.dataset.fee] = v;
      });
      S.log('관리자', '견적 발송비 일괄 변경', '14개 분야', '전체 저장');
      S.save(); U.toast('전체 발송비를 저장했어요'); render();
    });
  }

  window.addEventListener('hashchange', render);
  if (!location.hash) location.hash = '/dash';
  render();
})();
