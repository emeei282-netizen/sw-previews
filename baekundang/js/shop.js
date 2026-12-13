/* 백운당 마켓 홈 — 고민 카테고리 필터 */
(function () {
  'use strict';

  var row = document.getElementById('catRow');
  var grid = document.getElementById('cardGrid');
  var count = document.getElementById('gridCount');
  if (!row || !grid) return;

  var chips = Array.prototype.slice.call(row.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.p-card'));

  function label(cat) {
    var c = chips.filter(function (x) { return x.getAttribute('data-cat') === cat; })[0];
    return c ? c.textContent.replace(/\s*\d+\s*$/, '').trim() : '전체';
  }

  function apply(cat) {
    var shown = 0;
    cards.forEach(function (card) {
      var ok = cat === 'all' || card.getAttribute('data-cat') === cat;
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (count) count.textContent = cat === 'all' ? shown + '개 상품' : label(cat) + ' · ' + shown + '개';
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.toggle('is-on', x === chip); });
      var cat = chip.getAttribute('data-cat') || 'all';
      apply(cat);
      try {
        history.replaceState(null, '', cat === 'all' ? location.pathname : '?cat=' + cat);
      } catch (e) { }
    });
  });

  var initial = 'all';
  try {
    var p = new URLSearchParams(location.search).get('cat');
    if (p && chips.some(function (x) { return x.getAttribute('data-cat') === p; })) initial = p;
  } catch (e) { }
  if (initial !== 'all') {
    chips.forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-cat') === initial); });
    apply(initial);
  }
})();
