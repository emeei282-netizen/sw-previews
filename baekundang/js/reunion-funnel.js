/* 재회운 1문 1답 퍼널 — 연화 할머니의 반응 */
(function (global) {
  'use strict';

  function say(i, v) {
    if (i === 0) {
      return v.name ? v.name + '아, 이름 잘 들었다. 그 이름으로 불러 줄게.' : '';
    }
    if (i === 1) {
      var ch = null;
      try {
        ch = global.Manseryeok.buildChart({ y: v.y, m: v.m, d: v.d, hour: v.hour, calendar: v.cal, leap: v.leap });
      } catch (e) { }
      if (!ch || ch.error) return '';
      var season = v.m >= 3 && v.m <= 5 ? '봄' : v.m >= 6 && v.m <= 8 ? '여름' : v.m >= 9 && v.m <= 11 ? '가을' : '겨울';
      return v.y + '년 ' + season + '에 태어났구나. 일지가 <b>' + global.Manseryeok.BRANCHES_KO[ch.dayMaster.branch] + '</b> — ' +
        (v.hour === null ? '시간은 몰라도 끈은 보인다.' : '시주까지 있으니 더 또렷이 보인다.');
    }
    if (i === 2) return v.worry ? '‘' + v.worry + '’ — 아가, 그 마음부터 읽어 줄게.' : '';
    if (i === 3) return v.exName ? v.exName + '이라고. 그 사람 이름도 받았다.' : '';
    if (i === 4) {
      var ch2 = null;
      try {
        ch2 = global.Manseryeok.buildChart({ y: v.exY, m: v.exM, d: v.exD, hour: null, calendar: v.exCal, leap: false });
      } catch (e) { }
      if (!ch2 || ch2.error) return '';
      return '이제 두 사람 명식을 다 폈다. 촛불 켜고 볼게.';
    }
    return '';
  }

  function init() {
    var root = document.querySelector('#form .funnel');
    var form = document.getElementById('reunionForm');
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
