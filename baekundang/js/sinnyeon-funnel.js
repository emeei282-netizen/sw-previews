/* 신년운세 1문 1답 퍼널 — 백운 도사의 반응 */
(function (global) {
  'use strict';

  function say(i, v) {
    if (i === 0) {
      return v.name ? v.name + ', 그 이름으로 부르지. 이름은 한 사람의 첫 자리일세.' : '';
    }
    if (i === 1) {
      var ch = null;
      try {
        ch = global.Manseryeok.buildChart({ y: v.y, m: v.m, d: v.d, hour: v.hour, calendar: v.cal, leap: v.leap });
      } catch (e) { }
      if (!ch || ch.error) return '';
      var season = v.m >= 3 && v.m <= 5 ? '봄' : v.m >= 6 && v.m <= 8 ? '여름' : v.m >= 9 && v.m <= 11 ? '가을' : '겨울';
      var el = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' }[ch.dayMaster.element];
      return v.y + '년 ' + season + '에 태어났구나. 일간이 <b>' + el + '</b> 기운 — ' +
        (v.hour === null ? '시간을 몰라도 세 기둥이면 반은 보이지.' : '시주까지 섰으니 올해를 정확히 짚어 주지.');
    }
    if (i === 2) return v.worry ? '‘' + v.worry + '’ — 그 자리부터 보지.' : '';
    return '';
  }

  function init() {
    var root = document.querySelector('#form .funnel');
    var form = document.getElementById('sajuForm');
    if (!root || !form || !global.Funnel) return;
    global.Funnel.init({
      root: root,
      form: form,
      say: say,
      onStep: function (i, v) { global.__bk_worry = v.worry || ''; }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
