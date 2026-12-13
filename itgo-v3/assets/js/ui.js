/* =========================================================================
   잇고 ITGO v3 — 공용 UI (아이콘·토스트·시트·모달·헤더)
   ========================================================================= */
(function () {
  const ICONS = {
    search: '<circle cx="11" cy="11" r="6.3"/><path d="m15.8 15.8 4.2 4.2"/>',
    bell: '<path d="M18 8.7a6 6 0 1 0-12 0c0 5-1.9 6.4-1.9 6.4h15.8S18 13.7 18 8.7z"/><path d="M10.4 19.1a1.9 1.9 0 0 0 3.2 0"/>',
    chat: '<path d="M20.4 11.7c0 4.1-3.7 7.4-8.3 7.4-1 0-2-.2-2.9-.5l-4.9 1.5 1.6-4.3a7 7 0 0 1-1.5-4.1c0-4.1 3.7-7.4 8.3-7.4s7.7 3.3 7.7 7.4z"/><path d="M8.6 11.7h.01M12 11.7h.01M15.4 11.7h.01"/>',
    user: '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.9 20.3c.9-3.5 3.6-5.5 7.1-5.5s6.2 2 7.1 5.5"/>',
    home: '<path d="M3.8 10.6 12 3.7l8.2 6.9v9.1a.9.9 0 0 1-.9.9h-4.7v-6.2H9.4v6.2H4.7a.9.9 0 0 1-.9-.9z"/>',
    grid: '<rect x="3.7" y="3.7" width="7" height="7" rx="1.7"/><rect x="13.3" y="3.7" width="7" height="7" rx="1.7"/><rect x="3.7" y="13.3" width="7" height="7" rx="1.7"/><rect x="13.3" y="13.3" width="7" height="7" rx="1.7"/>',
    receipt: '<path d="M6.4 3.6h11.2a1 1 0 0 1 1 1v15.9l-3.1-2-2.5 2-2.5-2-3.1 2V4.6a1 1 0 0 1 1-1z"/><path d="M9 8.2h6M9 12h6M9 15.6h3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    star: '<path d="M12 3.7l2.6 5.3 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>',
    next: '<path d="M9 4.8 16.2 12 9 19.2"/>',
    back: '<path d="M15 4.8 7.8 12 15 19.2"/>',
    down: '<path d="m5.5 9 6.5 6.5L18.5 9"/>',
    up: '<path d="m5.5 15 6.5-6.5L18.5 15"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M5.8 5.8 18.2 18.2M18.2 5.8 5.8 18.2"/>',
    check: '<path d="m4.8 12.4 4.6 4.6L19.4 7"/>',
    shield: '<path d="M12 3.3 5 6v6.1c0 4 2.9 6.9 7 8.6 4.1-1.7 7-4.6 7-8.6V6z"/><path d="M9.2 12.1 11.3 14l3.7-3.9"/>',
    lock: '<rect x="4.7" y="10.4" width="14.6" height="9.9" rx="2.2"/><path d="M8 10.4V7.9a4 4 0 0 1 8 0v2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.3"/><path d="M12 7.5V12l3.1 1.9"/>',
    pin: '<path d="M12 21s6.4-6.2 6.4-11A6.4 6.4 0 1 0 5.6 10c0 4.8 6.4 11 6.4 11z"/><circle cx="12" cy="10" r="2.3"/>',
    calendar: '<rect x="3.8" y="5.3" width="16.4" height="15" rx="2.2"/><path d="M3.8 10h16.4M8.2 3.5v3.4M15.8 3.5v3.4"/>',
    filter: '<path d="M4 7h16M6.8 12h10.4M10 17h4"/>',
    sort: '<path d="M7 4.5v15M7 4.5 4 7.8M7 4.5 10 7.8"/><path d="M17 19.5v-15M17 19.5 14 16.2M17 19.5 20 16.2"/>',
    edit: '<path d="M16.5 4a2 2 0 0 1 2.9 2.9L8.5 17.8 4 19.3l1.5-4.5z"/>',
    trash: '<path d="M4.9 6.7h14.2M9.4 6.7V4.9a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1v1.8"/><path d="M6.7 6.7 7.5 20a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9l.8-13.3"/>',
    camera: '<path d="M4.4 8.4h3l1.4-2.2h6.4l1.4 2.2h3a1 1 0 0 1 1 1v9.1a1 1 0 0 1-1 1H4.4a1 1 0 0 1-1-1V9.4a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.6" r="3.2"/>',
    upload: '<path d="M12 16.4V4.8"/><path d="m7.5 9 4.5-4.4L16.5 9"/><path d="M4.5 15.5v3.6a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-3.6"/>',
    download: '<path d="M12 4.6v10.8"/><path d="m7.5 11 4.5 4.4L16.5 11"/><path d="M4.5 15.5v3.6a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-3.6"/>',
    file: '<path d="M13.6 3.6H7.3a1.9 1.9 0 0 0-1.9 1.9v13a1.9 1.9 0 0 0 1.9 1.9h9.4a1.9 1.9 0 0 0 1.9-1.9V8.5z"/><path d="M13.4 3.8v4.7h4.9"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.3M12 7.9h.01"/>',
    alert: '<path d="M10.6 4.5 2.9 18a1.5 1.5 0 0 0 1.3 2.2h15.6a1.5 1.5 0 0 0 1.3-2.2L13.4 4.5a1.6 1.6 0 0 0-2.8 0z"/><path d="M12 9.4v4.2M12 16.6h.01"/>',
    arrow: '<path d="M4.5 12h14.7"/><path d="m13.6 6.5 5.6 5.5-5.6 5.5"/>',
    refresh: '<path d="M20 11.6A8.1 8.1 0 1 0 17.7 17"/><path d="M20.2 5.6v6h-6"/>',
    logout: '<path d="M14.4 20.3H6.2a1.6 1.6 0 0 1-1.6-1.6V5.3A1.6 1.6 0 0 1 6.2 3.7h8.2"/><path d="m16.3 16.2 4.1-4.2-4.1-4.2M20 12H9.8"/>',
    chart: '<path d="M4.2 20V4.2"/><path d="M4.2 20h16"/><path d="M8 16.6v-4.1M12.2 16.6V8M16.4 16.6V10"/>',
    settings: '<circle cx="12" cy="12" r="2.9"/><path d="M19.3 14.3a1.6 1.6 0 0 0 .3 1.8l.1.1a1.9 1.9 0 1 1-2.7 2.7l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.3a1.9 1.9 0 1 1-3.8 0v-.2a1.6 1.6 0 0 0-2.8-1.1l-.1.1a1.9 1.9 0 1 1-2.7-2.7l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3.6a1.9 1.9 0 1 1 0-3.8h.2a1.6 1.6 0 0 0 1.1-2.8l-.1-.1a1.9 1.9 0 1 1 2.7-2.7l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5v-.3a1.9 1.9 0 1 1 3.8 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1a1.9 1.9 0 1 1 2.7 2.7l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.3a1.9 1.9 0 1 1 0 3.8h-.2a1.6 1.6 0 0 0-1.5 1z"/>',
    wallet: '<rect x="3.2" y="6.2" width="17.6" height="13.2" rx="2.6"/><path d="M3.2 10.3h17.6"/><path d="M16.3 14.9h1.6"/>',
    store: '<path d="M4.2 9.6V20a.9.9 0 0 0 .9.9h13.8a.9.9 0 0 0 .9-.9V9.6"/><path d="M3.4 9.6 5.1 4.4h13.8l1.7 5.2"/><path d="M3.4 9.6h17.2c0 1.8-1.4 3.2-3.2 3.2s-3-1.5-3-3.2c0 1.7-1.3 3.2-3 3.2S8.4 11.3 8.4 9.6c0 1.7-1.3 3.2-3 3.2S2.4 11.4 3.4 9.6z"/>',
    gift: '<rect x="3.6" y="9.2" width="16.8" height="4" rx="1"/><path d="M5.2 13.2V20a1 1 0 0 0 1 1h11.6a1 1 0 0 0 1-1v-6.8"/><path d="M12 9.2V21"/><path d="M12 9.2S10.8 4 8.2 4 5.6 9.2 12 9.2zM12 9.2S13.2 4 15.8 4s2.6 5.2-3.8 5.2z"/>',
    heart: '<path d="M12 20.2s-7.6-4.6-7.6-9.4A4.4 4.4 0 0 1 12 7.9a4.4 4.4 0 0 1 7.6 2.9c0 4.8-7.6 9.4-7.6 9.4z"/>',
    share: '<circle cx="17.6" cy="6.4" r="2.5"/><circle cx="6.4" cy="12" r="2.5"/><circle cx="17.6" cy="17.6" r="2.5"/><path d="m8.7 10.7 6.6-3.1M8.7 13.3l6.6 3.1"/>',
    play: '<circle cx="12" cy="12" r="8.4"/><path d="m10.2 8.9 5 3.1-5 3.1z"/>',
    truck: '<path d="M2.9 6.6h10.3v9.2H2.9z"/><path d="M13.2 9.8h4l3 3v3h-7z"/><circle cx="7" cy="18.3" r="1.8"/><circle cx="16.6" cy="18.3" r="1.8"/>',
    wrench: '<path d="M15.3 3.6a5 5 0 0 0-4.6 6.8L4 17.1a2 2 0 1 0 2.8 2.8l6.7-6.7a5 5 0 0 0 6.8-4.6l-3 3-2.6-2.6z"/>',
    paint: '<path d="M4.3 4.7h15.4v6.1H4.3z"/><path d="M12 10.8v3.4"/><path d="M9.5 14.2h5v5.7h-5z"/>',
    code: '<path d="m8.5 8.5-4 3.5 4 3.5M15.5 8.5l4 3.5-4 3.5M13.4 5.4l-2.8 13.2"/>',
    palette: '<path d="M12 20.3a8.3 8.3 0 1 1 8.3-8.3c0 2.6-2 3.4-3.8 3.4h-1.2a2 2 0 0 0-1.4 3.4c.6 1-.2 1.5-1.9 1.5z"/><circle cx="8.1" cy="9.6" r="1.1"/><circle cx="12.4" cy="7.6" r="1.1"/><circle cx="16.1" cy="10" r="1.1"/>',
    megaphone: '<path d="M4.1 10.4v3.2l12-5v11.2z"/><path d="M16.1 8.3h2.3a2.4 2.4 0 0 1 0 4.8h-2.3"/><path d="M6.4 14.7V19a1.4 1.4 0 0 0 1.4 1.4h1.4"/>',
    film: '<rect x="3.7" y="4.7" width="16.6" height="14.6" rx="2"/><path d="M8 4.7v14.6M16 4.7v14.6M3.7 9.4h4.3M3.7 14.6h4.3M16 9.4h4.3M16 14.6h4.3"/>',
    doc: '<path d="M13.6 3.6H7.3a1.9 1.9 0 0 0-1.9 1.9v13a1.9 1.9 0 0 0 1.9 1.9h9.4a1.9 1.9 0 0 0 1.9-1.9V8.5z"/><path d="M8.3 12h7.4M8.3 15.4h5"/>',
    scale: '<path d="M12 4.1v15.8M7 20h10"/><path d="M12 6.4 6 7.8 3.4 13h5.2zM12 6.4l6-1.4 2.6 5.2h-5.2z"/>',
    beauty: '<path d="M9.3 9.8h5.4v9.4a1.4 1.4 0 0 1-1.4 1.4h-2.6a1.4 1.4 0 0 1-1.4-1.4z"/><path d="M10.9 9.8V4.4h2.2v5.4"/><path d="M8.3 14.2h7.4"/>',
    book: '<path d="M4.1 5.5A1.9 1.9 0 0 1 6 3.6h12.9a1 1 0 0 1 1 1v13.7a1 1 0 0 1-1 1H6a1.9 1.9 0 0 0-1.9 1.9z"/><path d="M4.1 18.2h15.8"/>',
    hobby: '<circle cx="12" cy="12" r="8.3"/><path d="M12 3.7v16.6M3.7 12h16.6"/><circle cx="12" cy="12" r="3.4"/>',
    paw: '<circle cx="7.5" cy="9.5" r="1.9"/><circle cx="12" cy="7.7" r="1.9"/><circle cx="16.5" cy="9.5" r="1.9"/><path d="M12 10.5c2.6 0 4.5 2.2 4.5 4.3 0 1.8-1.3 2.8-2.9 2.8-.7 0-1.1-.2-1.6-.2s-.9.2-1.6.2c-1.6 0-2.9-1-2.9-2.8 0-2.1 1.9-4.3 4.5-4.3z"/>',
    car: '<path d="M3.5 15.5v2.6a.8.8 0 0 0 .8.8h1.6a.8.8 0 0 0 .8-.8v-1"/><path d="M20.5 15.5v2.6a.8.8 0 0 1-.8.8h-1.6a.8.8 0 0 1-.8-.8v-1"/><path d="M4.1 15.4h15.8l-1.6-4.8A2 2 0 0 0 16.4 9.2H7.6a2 2 0 0 0-1.9 1.4z"/><path d="M3.5 12.6h17M3.5 15.4h17"/>',
    sparkle: '<path d="M12 3.6l1.9 5.1 5.1 1.9-5.1 1.9L12 17.6l-1.9-5.1L5 10.6l5.1-1.9z"/><path d="M18.4 16.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    badge: '<path d="M12 3.4l2.2 1.6 2.7-.1 1 2.5 2.2 1.6-.6 2.6.6 2.6-2.2 1.6-1 2.5-2.7-.1L12 20.6l-2.2-1.6-2.7.1-1-2.5-2.2-1.6.6-2.6-.6-2.6 2.2-1.6 1-2.5 2.7.1z"/><path d="m9 12.2 2 2 4-4.2"/>',
    send: '<path d="M20.5 3.5 10.6 13.4"/><path d="M20.5 3.5 14.6 20.5l-4-6.5-6.5-4z"/>',
    image: '<rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.2"/><circle cx="9" cy="10" r="1.7"/><path d="m4.8 17.4 4.6-4.2 3.2 2.8 3.1-3 3.5 3.2"/>',
    external: '<path d="M14.2 4.6h5.2v5.2"/><path d="M19.4 4.6 11 13"/><path d="M18.4 14v4.6a1.8 1.8 0 0 1-1.8 1.8H5.4a1.8 1.8 0 0 1-1.8-1.8V7.4a1.8 1.8 0 0 1 1.8-1.8H10"/>',
    dots: '<circle cx="5.4" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.6" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    phone: '<path d="M6.2 3.9h3l1.6 4-2 1.4a12 12 0 0 0 5.9 5.9l1.4-2 4 1.6v3a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 4.2 6.1a2 2 0 0 1 2-2.2z"/>',
    clock2: '<path d="M12 3.7a8.3 8.3 0 1 1-8.3 8.3A8.3 8.3 0 0 1 12 3.7z"/><path d="M12 7.6V12l2.9 1.8"/>',
    coupon: '<path d="M3.6 8.6V6.4a1 1 0 0 1 1-1h14.8a1 1 0 0 1 1 1v2.2a2.5 2.5 0 0 0 0 5v2.2a1 1 0 0 1-1 1H4.6a1 1 0 0 1-1-1v-2.2a2.5 2.5 0 0 0 0-5z"/><path d="M9.4 6.2v11.6" stroke-dasharray="2 2"/>',
    truck2: '<path d="M2.9 6.6h10.3v9.2H2.9z"/><path d="M13.2 9.8h4l3 3v3h-7z"/><circle cx="7" cy="18.3" r="1.8"/><circle cx="16.6" cy="18.3" r="1.8"/>',
    krw: '<path d="M4 7.6 7 16.4 12 8.7l5 7.7 3-8.8"/><path d="M4 12.5h16"/>',
    flag: '<path d="M5.6 21V3.8"/><path d="M5.6 4.6h9.8l-1.6 3.6 1.6 3.6H5.6"/>',
    users: '<circle cx="9" cy="8.6" r="3.2"/><path d="M3 19.5c.7-3 3-4.8 6-4.8s5.3 1.8 6 4.8"/><path d="M16 6.3a3 3 0 0 1 0 5.8M17.4 15.2c2 .4 3.4 2 3.9 4.3"/>',
  };

  function I(name, size, cls) {
    const p = ICONS[name] || ICONS.grid;
    return `<svg class="${cls || ''}" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }
  function starFull(size) {
    return `<svg width="${size || 13}" height="${size || 13}" viewBox="0 0 24 24" fill="#FFB020" aria-hidden="true"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/></svg>`;
  }
  function starHalf(size) {
    return `<svg width="${size || 13}" height="${size || 13}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hg"><stop offset="50%" stop-color="#FFB020"/><stop offset="50%" stop-color="#E5E8EB"/></linearGradient></defs><path fill="url(#hg)" d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/></svg>`;
  }
  function stars(rating, size) {
    const full = Math.floor(rating), half = rating - full >= 0.4;
    let s = '<span class="stars">';
    for (let i = 0; i < 5; i++) s += i < full ? starFull(size) : (i === full && half ? starHalf(size) : starFull(size).replace('#FFB020', '#E5E8EB'));
    return s + '</span>';
  }
  function initial(name) { return String(name || '잇').trim().slice(0, 1); }
  function avatar(name, color, size, cls) {
    const sz = { sm: 28, md: 44, lg: 56, xl: 72 }[size] || 40;
    return `<span class="av ${size || ''} ${cls || ''}" style="background:${color || 'var(--brand)'};width:${sz}px;height:${sz}px">${initial(name)}</span>`;
  }
  function toast(msg, opt) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast ' + ((opt && opt.kind) || '');
    t.innerHTML = msg;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(6px)'; t.style.transition = '.2s'; setTimeout(() => t.remove(), 220); }, (opt && opt.ms) || 2600);
  }
  let sheetEl = null;
  function closeSheet() { if (sheetEl) { sheetEl.remove(); sheetEl = null; document.body.classList.remove('lock'); } }
  function sheet(opt) {
    closeSheet();
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="backdrop" data-close="1"></div>
      <div class="sheet" role="dialog" aria-modal="true"><div class="sheet-in">
        <div class="sheet-head"><h3>${opt.title || ''}</h3><button class="x" data-close="1" aria-label="닫기">${I('close', 18)}</button></div>
        <div class="sheet-body">${opt.body || ''}</div>
        ${opt.foot ? `<div class="sheet-foot">${opt.foot}</div>` : ''}
      </div></div>`;
    document.body.appendChild(wrap);
    sheetEl = wrap;
    document.body.classList.add('lock');
    wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
    if (opt.onMount) opt.onMount(wrap);
    return { el: wrap, close: closeSheet };
  }
  function modal(opt) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="backdrop"></div>
        <div class="modal" role="dialog" aria-modal="true">
          <h3>${opt.title || ''}</h3>${opt.body ? `<div>${opt.body}</div>` : ''}
          <div class="modal-foot">${(opt.actions || [{ k: 'ok', t: '확인', cls: 'btn-primary' }, { k: 'cancel', t: '취소', cls: 'btn-line' }]).map((a) => `<button class="btn ${a.cls}" data-k="${a.k}">${a.t}</button>`).join('')}</div>
        </div>`;
      document.body.appendChild(wrap);
      document.body.classList.add('lock');
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest('[data-k]');
        if (b) { wrap.remove(); document.body.classList.remove('lock'); resolve(b.dataset.k); }
        if (e.target.classList.contains('backdrop')) { wrap.remove(); document.body.classList.remove('lock'); resolve('cancel'); }
      });
    });
  }
  function empty(title, desc, action) {
    return `<div class="empty"><div class="ic">${I('file', 26)}</div><h4>${title}</h4><p>${desc || ''}</p>${action || ''}</div>`;
  }
  // 전역 라우팅 (data-go)
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g) {
      e.preventDefault();
      if (g.dataset.tab) sessionStorage.setItem('itgo_tab_' + location.pathname, g.dataset.tab);
      location.hash = g.dataset.go;
      window.scrollTo({ top: 0 });
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  window.UI = { I, ICONS, stars, avatar, initial, toast, sheet, closeSheet, modal, empty, starFull };
})();
