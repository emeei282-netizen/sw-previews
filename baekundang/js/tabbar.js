/* 백운당 하단 탭바 — 마크업 주입 + 현재 페이지 표시
   페이지에 <script src="js/tabbar.js"></script> 한 줄이면 붙는다. */
(function () {
  'use strict';

  var TABS = [
    {
      key: 'home', href: 'index.html', label: '홈',
      icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M10 21v-6h4v6"/>'
    },
    {
      key: 'daily', href: 'daily.html', label: '오늘의 운세',
      icon: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>'
    },
    {
      key: 'sinnyeon', href: 'sinnyeon.html', label: '신년운세',
      icon: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8 9h8M8 13h8M8 17h5"/>'
    },
    {
      key: 'library', href: 'library.html', label: '내 보관함',
      icon: '<path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v13.5H7.5A2.5 2.5 0 0 1 5 18V4.5Z"/><path d="M9 8.5h6M9 12h6"/>'
    }
  ];

  function current() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (!f) f = 'index.html';
    if (f === 'index.html') return 'home';
    if (f === 'daily.html') return 'daily';
    if (f === 'sinnyeon.html') return 'sinnyeon';
    if (f === 'library.html') return 'library';
    return '';
  }

  function build() {
    var on = current();
    var nav = document.createElement('nav');
    nav.className = 'btab';
    nav.setAttribute('aria-label', '백운당 바로가기');
    nav.innerHTML =
      '<div class="btab__in">' +
      TABS.map(function (t) {
        var active = t.key === on;
        return '<a class="btab__a' + (active ? ' is-on' : '') + '" href="' + t.href + '"' +
          (active ? ' aria-current="page"' : '') + '>' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          t.icon + '</svg><span>' + t.label + '</span></a>';
      }).join('') +
      '</div>';
    document.body.appendChild(nav);
    document.body.classList.add('has-btab');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
