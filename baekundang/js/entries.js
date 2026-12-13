/* 백운당 진입 카피 — 상품별 포스터 + 4컷 프롤로그 (js/entry.js 가 읽는다)
   대사·카피는 백운당 오리지널. 다른 곳의 문장을 가져오지 않는다. */
(function (global) {
  'use strict';

  var E = {};

  /* ── 2027 신년운세 · 백운 도사 ───────────── */
  E.sinnyeon = {
    theme: 'ink',
    target: '#form',
    poster: {
      img: 'img/entry/sinnyeon-poster.webp',
      mark: '丁未',
      kicker: '白雲洞 主人 · 백운 도사',
      title: '2027 신년운세',
      q: '“정미년, 내 문은 어느 달에 열릴까?”',
      cta: '내 2027년 운세 확인하기',
      fine: '사주 네 기둥과 오행까지 무료 · 3분'
    },
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '정미년, 네 문이 열리는 달은 한 해에 딱 셋이다.',
        '그 셋 중 둘은 이미 지나갔거나, 아직 오지 않았다.',
        '어느 쪽인지 모른 채 한 해를 보내면, 문은 그냥 닫힌다.'
      ],
      punch: '2027년은 세는 해가 아니라, <em>고르는 해</em>다.'
    },
    endLabel: '내 명식 펼쳐보기',
    cuts: [
      { img: 'img/entry/sinnyeon-poster.webp', pos: '50% 30%', narr: true,
        line: '섣달 그믐. 해가 짧아지면 백운당의 문이 먼저 열린다.' },
      { img: 'img/entry/sinnyeon-cut2.webp', pos: '50% 40%', who: '백운 도사',
        line: '“정미년의 등불이 붉구나. 흙이 다시 무르는 해야.”' },
      { img: 'img/master-scene.webp', pos: '50% 34%', narr: true,
        line: '부채를 펴자 향 연기가 한 줄로 섰다. 연기가 멈춘 자리가 그 해의 답이었다.' },
      { img: 'img/entry/sinnyeon-poster.webp', pos: '50% 30%', zoom: 1.7, origin: '50% 26%', who: '백운 도사',
        line: '“네 사주에서 문이 열리는 달은 딱 셋. 그 셋만 알아도 반은 이긴 해야.”' }
    ]
  };

  /* ── 재회운 · 연화 할머니 (프롤로그는 페이지의 6컷 웹툰을 그대로 쓴다) ── */
  E.reunion = {
    theme: 'rose',
    scroll: false,
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '그 사람이 돌아오는 달은 사주에 적혀 있다.',
        '네가 먼저 손을 내밀 때와, 기다려야 할 때가 다르다.',
        '그때를 놓치면, 다시는 오지 않는다.'
      ],
      punch: '끊어진 끈이 아니라, <em>아직 붙어 있는 끈</em>을 본다.'
    },
    onStart: function () {
      var b = document.getElementById('openStory');
      if (b) b.click();
    },
    poster: {
      img: 'img/entry/reunion-poster.webp',
      mark: '緣',
      kicker: '白雲堂 緣 · 연화 할머니',
      title: '재회운',
      q: '“아가, 그 사람 다시 온다. 다만, 때가 있어.”',
      cta: '그 사람 다시 오는지 보기',
      fine: '두 사람의 사주로 보는 재회운 · 4분'
    },
    cuts: []
  };

  /* ── 두 사람 궁합 · 청람 도령 ───────────── */
  E.compat = {
    theme: 'ink',
    target: '#formSec',
    poster: {
      img: 'img/entry/compat-poster.webp',
      mark: '緣',
      kicker: '白雲堂 緣 · 청람 도령',
      title: '두 사람 궁합',
      q: '“줄은 이미 걸려 있소. 끊어졌는지, 늘어졌는지만 보면 되오.”',
      cta: '두 사람 궁합 확인하기',
      fine: '점수와 부딪히는 지점까지 · 2분'
    },
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '끌리는 이유와 부딪히는 이유는 같은 자리에서 나온다.',
        '어디서 당기고 어디서 걸리는지, 두 사람 일지에 이미 적혀 있다.',
        '그 자리를 모르면, 좋아하는 만큼 더 아프게 어긋난다.'
      ],
      punch: '궁합은 맞다·틀리다가 아니라, <em>어디서 부딪히는가</em>다.'
    },
    endLabel: '두 사람 명식 펼쳐보기',
    cuts: [
      { img: 'img/entry/compat-poster.webp', pos: '50% 26%', narr: true,
        line: '밤이 깊은 백운당. 도령이 두 사람의 줄을 꺼내 든다.' },
      { img: 'img/entry/compat-cut2.webp', pos: '50% 46%', who: '청람 도령',
        line: '“실은 두 가닥이오. 한 가닥이 늘어졌는지, 끊어졌는지 보면 되오.”' },
      { img: 'img/characters/cheongram.webp', pos: '50% 30%', narr: true,
        line: '줄을 세던 손끝이 한 자리에서만 느려졌다. 그 자리에 한 사람의 이름이 적혀 있었다.' },
      { img: 'img/entry/compat-poster.webp', pos: '50% 26%', zoom: 1.75, origin: '50% 22%', who: '청람 도령',
        line: '“어디서 당기고 어디서 걸리는지, 하나하나 짚어 드리면 되오.”' }
    ]
  };

  /* ── 재물·사업운 · 현묵 거사 ─────────────── */
  E.wealth = {
    theme: 'ink',
    target: '#formSec',
    poster: {
      img: 'img/entry/wealth-poster.webp',
      mark: '財',
      kicker: '白雲堂 財 · 현묵 거사',
      title: '재물·사업운',
      q: '“돈은 모으는 것이 아니라, 들어오는 길을 뚫어 두는 것이네.”',
      cta: '내 돈그릇 확인하기',
      fine: '돈이 붙는 달과 새는 달까지 · 2분'
    },
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '돈은 버는 힘보다, 새는 자리에서 갈린다.',
        '네 그릇의 크기와 구멍의 위치는 사주에 새겨져 있다.',
        '구멍을 모른 채 벌면, 번 만큼 정확히 빠져나간다.'
      ],
      punch: '한 해 장부는 벌기 전에, 이미 <em>반쯤 정해져</em> 있다.'
    },
    endLabel: '내 장부 펼쳐보기',
    cuts: [
      { img: 'img/entry/wealth-poster.webp', pos: '50% 28%', narr: true,
        line: '장부가 펼쳐진 방에는 늘 촛불이 하나뿐이다.' },
      { img: 'img/entry/wealth-cut2.webp', pos: '50% 40%', who: '현묵 거사',
        line: '“동전 하나가 저 틈으로 빠졌네. 큰돈일수록 작은 구멍으로 나가는 법이지.”' },
      { img: 'img/characters/hyeonmuk.webp', pos: '50% 32%', narr: true,
        line: '주판을 한 번 훑자, 숫자가 아니라 달이 먼저 보였다.' },
      { img: 'img/entry/wealth-poster.webp', pos: '50% 28%', zoom: 1.75, origin: '50% 22%', who: '현묵 거사',
        line: '“그릇의 크기와 새는 자리. 그 두 가지만 알아도 한 해가 다르네.”' }
    ]
  };

  /* ── 연애·결혼운 · 서린 아씨 ─────────────── */
  E.love = {
    theme: 'ink',
    target: '#formSec',
    poster: {
      img: 'img/entry/love-poster.webp',
      mark: '花',
      kicker: '白雲堂 花 · 서린 아씨',
      title: '연애·결혼운',
      q: '“설중에 매화가 피면, 그 자리에 누가 오는지 보면 되어요.”',
      cta: '내 인연의 때 보기',
      fine: '배우자궁과 인연의 별까지 · 2분'
    },
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '네 배우자궁에는 누가 앉을지 이미 정해져 있다.',
        '인연은 오는 때가 있고, 놓치는 때가 있다.',
        '그때를 모르면, 좋은 사람도 그냥 지나간다.'
      ],
      punch: '사랑은 마음이 아니라 <em>때</em>다. 그때를 짚는다.'
    },
    endLabel: '내 인연 펼쳐보기',
    cuts: [
      { img: 'img/entry/love-poster.webp', pos: '50% 26%', narr: true,
        line: '눈 내리는 밤, 연등 하나가 물 위에 떠 있었다.' },
      { img: 'img/entry/love-cut2.webp', pos: '50% 46%', who: '서린 아씨',
        line: '“인연은 뜨는 자리를 보면 되어요. 어디에 떠서 어디로 내려가는지.”' },
      { img: 'img/characters/seorin.webp', pos: '50% 30%', narr: true,
        line: '아씨가 매화 가지를 꺾어 등불 위에 세웠다. 꽃잎 하나가 떨어져 물결에 앉았다.' },
      { img: 'img/entry/love-poster.webp', pos: '50% 26%', zoom: 1.75, origin: '50% 20%', who: '서린 아씨',
        line: '“당신의 별이 어느 사람에게 걸리는지, 결혼으로 이어지는 때인지 짚어 드릴게요.”' }
    ]
  };

  /* ── 평생 정통사주 · 백운 도사 ───────────── */
  E.lifetime = {
    theme: 'ink',
    target: '#formSec',
    poster: {
      img: 'img/entry/lifetime-poster.webp',
      mark: '命',
      kicker: '白雲洞 主人 · 백운 도사',
      title: '평생 정통사주',
      q: '“한 해가 아니라, 한평생의 두루마리를 펴 보자꾸나.”',
      cta: '내 평생 풀이 펼쳐보기',
      fine: '일주·격국·초년중년말년 · 5분'
    },
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '초년·중년·말년, 세 구간의 결은 각각 다르다.',
        '어디서 벌이고 어디서 지켜야 하는지가 사주에 나뉘어 있다.',
        '그걸 모르면, 같은 실수를 세 번 한다.'
      ],
      punch: '한 해가 아니라 <em>한평생의 지도</em>다.'
    },
    endLabel: '내 두루마리 펼쳐보기',
    cuts: [
      { img: 'img/entry/lifetime-poster.webp', pos: '50% 26%', narr: true,
        line: '긴 두루마리를 펴는 손은 늙어도, 짚는 자리는 흔들리지 않는다.' },
      { img: 'img/entry/lifetime-cut2.webp', pos: '50% 40%', who: '백운 도사',
        line: '“이 두루마리에 네 초년이 있고, 중년이 있고, 말년이 있지.”' },
      { img: 'img/master-scene.webp', pos: '50% 32%', narr: true,
        line: '도사가 두루마리 끝을 눌러 폈다. 그 너머는 내가 아직 살지 않은 날이었다.' },
      { img: 'img/entry/lifetime-poster.webp', pos: '50% 26%', zoom: 1.7, origin: '50% 20%', who: '백운 도사',
        line: '“한평생을 보면, 겁낼 때와 벌일 때가 갈린다네.”' }
    ]
  };

  /* ── 오늘의 운세 · 백운 도사 (무료) ──────── */
  E.daily = {
    theme: 'ink',
    target: '#formSec',
    poster: {
      img: 'img/entry/daily-poster.webp',
      mark: '日',
      kicker: '白雲堂 日 · 백운 도사',
      title: '오늘의 운세',
      q: '“오늘 하루는 오늘의 일진이 정하네. 값은 받지 않겠네.”',
      cta: '오늘의 운세 무료로 보기',
      fine: '매일 아침 달라지는 하루 풀이 · 1분'
    },
    pitch: {
      kicker: '먼저 세 줄만 보게',
      lines: [
        '오늘의 일진이 네 일간 위에 앉는다.',
        '같은 사주라도 날마다 열리는 자리가 다르다.',
        '오늘 어디서 밀고, 어디서 멈춰야 하는지가 갈린다.'
      ],
      punch: '값은 받지 않는다. 대신 <em>매일 다시</em> 짚는다.'
    },
    endLabel: '오늘 내 사주 펼쳐보기',
    cuts: [
      { img: 'img/entry/daily-poster.webp', pos: '50% 26%', narr: true,
        line: '아침 볕이 창틀을 지나 상 위에 내려앉는다.' },
      { img: 'img/entry/daily-cut2.webp', pos: '50% 44%', who: '백운 도사',
        line: '“오늘의 간지가 땅에 앉았네. 자, 네 사주에는 어떻게 앉는고.”' },
      { img: 'img/story-face.webp', pos: '50% 30%', narr: true,
        line: '같은 사주라도 날마다 다른 자리가 열린다. 그래서 매일 다시 짚는 것일세.' }
    ]
  };

  global.BK_ENTRIES = E;
  if (global.BKEntry) global.BKEntry.mount();
})(window);
