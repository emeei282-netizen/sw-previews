/* 백운당 · 재회운 — 웹툰 인트로 · 폼 검증 · 재회 명식 풀이
   만세력 엔진(js/manseryeok.js)을 그대로 쓰고, 이 페이지 전용 문장 뱅크로 조립한다.
   신년운세(index.html · js/app.js)와 코드·문장·색을 공유하지 않는다. */
(function (global) {
  'use strict';

  var M = global.Manseryeok;

  /* ── 유틸 ─────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hasJong(s) {
    var ch = String(s).charCodeAt(String(s).length - 1);
    if (ch >= 0xAC00 && ch <= 0xD7A3) return (ch - 0xAC00) % 28 !== 0;
    return false;
  }
  var JOSA = {
    eun: ['은', '는'], i: ['이', '가'], eul: ['을', '를'],
    gwa: ['과', '와'], ida: ['이다', '다'], a: ['아', '야']
  };
  function j(s, kind) {
    var p = JOSA[kind];
    return s + p[hasJong(s) ? 0 : 1];
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ganji(stem, branch) { return M.STEMS[stem] + M.BRANCHES[branch]; }
  function ganjiKo(stem, branch) { return M.STEMS_KO[stem] + M.BRANCHES_KO[branch]; }
  function elHa(e) { return M.ELEMENTS_HANJA[e]; }

  var MIN_Y = 1900, MAX_Y = 2014;

  /* ══════════════════════════════════════════
     1. 웹툰 인트로
     ══════════════════════════════════════════ */
  var STORY = [
    {
      img: 'img/reunion/cut1-night.jpg',
      pos: '50% 44%',
      lines: [
        { who: '내레이션', narr: true, text: '그 사람과 헤어진 지 석 달. 밤이 되면 잠이 오지 않았다.' },
        { who: '내레이션', narr: true, text: '폰을 뒤집어 놓아도, 눈을 감아도, 그 사람 목소리가 먼저 왔다.' },
        { who: '나', text: '“지금… 뭐 하고 있을까.”' }
      ]
    },
    {
      img: 'img/reunion/cut2-arrive.jpg',
      pos: '50% 40%',
      lines: [
        { who: '내레이션', narr: true, text: '그 밤, 방문이 소리 없이 열렸다.' },
        { who: '내레이션', narr: true, text: '문 앞에, 세상에 없어야 할 사람이 서 있었다.' },
        { who: '할머니', text: '“아가야. 아직 안 자니.”' }
      ]
    },
    {
      img: 'img/reunion/grandmother.jpg',
      pos: '50% 30%',
      lines: [
        { who: '내레이션', narr: true, text: '촛불 하나가 방을 붉게 물들였다. 할머니는 부채를 펴 들고 자리에 앉았다.' },
        { who: '할머니', text: '“어여 들어와. 할미가 네 사주 한번 보자꾸나.”' },
        { who: '나', text: '“할머니… 나, 그 사람 아직…”' }
      ]
    },
    {
      img: 'img/reunion/cut4-chart.jpg',
      pos: '50% 50%',
      lines: [
        { who: '할머니', text: '“말 안 해도 안다. 이 사람, 너하고 한 끈으로 묶여 있구나.”' },
        { who: '할머니', text: '“아가야, 그 사람 아직 끈을 못 놓았어.”' },
        { who: '내레이션', narr: true, text: '붓끝이 한지를 짚을 때마다, 잊었다고 믿었던 것들이 하나씩 올라왔다.' }
      ]
    },
    {
      img: 'img/reunion/cut5-hands.jpg',
      pos: '50% 48%',
      lines: [
        { who: '할머니', text: '“아가야, 그 사람 다시 온다.”' },
        { who: '내레이션', narr: true, text: '손등을 덮은 손이 따뜻했다. 꿈인 줄 알았는데, 손금을 짚듯 아팠다.' },
        { who: '할머니', text: '“다만, 때가 있어. 네가 지금껏 잘못 짚은 게 하나 있지.”' }
      ]
    },
    {
      img: 'img/reunion/cut6-embers.jpg',
      pos: '50% 46%',
      lines: [
        { who: '내레이션', narr: true, text: '촛불이 꺼졌다. 연기가 한 줄로 올라가 사라졌다.' },
        { who: '할머니', text: '“명식은 여기 둔다. 네가 펼쳐 봐라.”' },
        { who: '내레이션', narr: true, text: '남은 건 한지 한 장과, 한 마디였다. ― 아가야, 그 사람 다시 온다.' }
      ]
    }
  ];

  var toon = {
    root: null, stage: null, cutsEl: null, who: null, line: null, num: null, ticks: null,
    back: null, skip: null, tap: null, end: null, cuts: [],
    ci: 0, li: 0, typing: false, timer: null, full: '', shown: 0, done: false, open: false
  };

  function buildToon() {
    toon.root = $('#toon');
    toon.stage = $('#toonStage');
    toon.cutsEl = $('#toonCuts');
    toon.who = $('#toonWho');
    toon.line = $('#toonLine');
    toon.num = $('#toonNum');
    toon.ticks = $('#toonTicks');
    toon.back = $('#toonBack');
    toon.skip = $('#toonSkip');
    toon.tap = $('#toonTap');
    toon.end = $('#toonEnd');

    toon.cutsEl.innerHTML = STORY.map(function (c, i) {
      return '<div class="toon__cut" data-cut="' + i + '">' +
        '<img class="toon__img" src="' + c.img + '" alt="" style="object-position:' + (c.pos || '50% 42%') + '"' +
        (i === 0 ? ' fetchpriority="high"' : '') + ' decoding="async">' +
        '<div class="toon__veil"></div></div>';
    }).join('');
    toon.cuts = $$('.toon__cut', toon.cutsEl);

    toon.ticks.innerHTML = STORY.map(function () { return '<i></i>'; }).join('');

    toon.back.addEventListener('click', function (e) { e.stopPropagation(); prevLine(true); });
    toon.skip.addEventListener('click', function (e) { e.stopPropagation(); closeToon('skip'); });
    toon.tap.addEventListener('click', nextLine);
    $('#toonGo').addEventListener('click', function () { closeToon('form'); });
    $('#openStory').addEventListener('click', function () { openToon(); });

    document.addEventListener('keydown', function (e) {
      if (!toon.open) return;
      if (e.key === 'Escape') { closeToon('skip'); }
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); nextLine(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prevLine(true); }
    });
  }

  function openToon() {
    clearTimeout(toon.timer);
    toon.open = true;
    toon.done = false;
    document.body.classList.add('is-toon');
    toon.root.hidden = false;
    toon.root.classList.remove('is-out');
    showCut(0, 0);
    toon.root.focus({ preventScroll: true });
  }

  function closeToon(where) {
    if (!toon.open) return;
    toon.open = false;
    clearTimeout(toon.timer);
    toon.typing = false;
    document.body.classList.remove('is-toon');
    toon.root.classList.add('is-out');
    setTimeout(function () {
      if (!toon.open) toon.root.hidden = true;
    }, 480);
    if (where === 'form' || where === 'skip') {
      /* 프롤로그를 끝봤든 건너뛰었든 다음은 1문 1답이다. 입력칸에는 포커스를 주지 않는다(모바일 키보드). */
      setTimeout(function () {
        var f = $('#form');
        if (f) f.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 220);
    } else {
      var h = $('#top');
      if (h) h.focus({ preventScroll: true });
    }
  }

  function showCut(ci, li) {
    toon.ci = ci; toon.li = li || 0;
    toon.cuts.forEach(function (c, i) {
      c.classList.toggle('is-on', i === ci);
      c.classList.toggle('is-prev', i < ci);
    });
    toon.num.textContent = String(ci + 1);
    $$('i', toon.ticks).forEach(function (t, i) { t.classList.toggle('is-on', i <= ci); });
    toon.end.classList.remove('is-on');
    toon.root.classList.remove('has-end');
    typeLine();
  }

  function typeLine() {
    var cur = STORY[toon.ci].lines[toon.li];
    toon.full = cur.text;
    toon.shown = 0;
    toon.typing = true;
    toon.who.textContent = cur.who;
    toon.who.classList.toggle('is-grand', cur.who === '할머니');
    toon.line.className = 'toon__line' + (cur.narr ? ' is-narr' : '');
    toon.line.textContent = '';

    var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { finishLine(); return; }

    var step = cur.narr ? 18 : 26;
    clearTimeout(toon.timer);
    (function tick() {
      toon.shown += 1;
      toon.line.textContent = toon.full.slice(0, toon.shown);
      if (toon.shown >= toon.full.length) { finishLine(); return; }
      toon.timer = setTimeout(tick, step);
    })();
  }

  function finishLine() {
    toon.typing = false;
    clearTimeout(toon.timer);
    toon.line.textContent = toon.full;
    if (isLast()) {
      toon.end.classList.add('is-on');
      toon.root.classList.add('has-end');
      $('#toonGo').focus({ preventScroll: true });
      toon.done = true;
    }
  }

  function isLast() {
    return toon.ci === STORY.length - 1 && toon.li === STORY[toon.ci].lines.length - 1;
  }

  function nextLine() {
    if (!toon.open) return;
    if (toon.typing) { finishLine(); return; }
    if (toon.done) return;
    var c = STORY[toon.ci];
    if (toon.li + 1 < c.lines.length) { toon.li += 1; typeLine(); return; }
    if (toon.ci + 1 < STORY.length) { showCut(toon.ci + 1, 0); return; }
    finishLine();
  }

  function prevLine(fromButton) {
    if (!toon.open) return;
    if (toon.typing) { finishLine(); return; }
    if (toon.li > 0) { toon.li -= 1; typeLine(); return; }
    if (toon.ci > 0) {
      var p = toon.ci - 1;
      showCut(p, STORY[p].lines.length - 1);
      return;
    }
    if (fromButton) closeToon('skip');
  }

  /* ══════════════════════════════════════════
     2. 문장 뱅크 — 내 일간 10
     ══════════════════════════════════════════ */
  var MY = {
    '甲': {
      title: '甲木 · 곧게 뻗는 나무',
      short: '한번 뿌리내리면 오래 가지만, 아플 때 말을 못 한다.',
      self: '네 일간은 갑목이다. 한번 마음을 정하면 끝까지 가는 사람이지. 사랑도 그렇게 한다. 시작은 조심스러운데, 한번 들이면 뿌리부터 내준다. 그래서 네가 다칠 때는 뽑히는 쪽이 아니라 꺾이는 쪽으로 다친다.',
      love: '네 사랑은 오래 가는 대신 굽히지 않는다. 상대가 틀렸다고 생각하면 한 걸음도 안 물러난다. 그 고집이 너를 지켜주기도 했고, 이번엔 너를 혼자 만들었다.',
      wound: '헤어질 때 너는 붙잡지 않는다. 대신 혼자 안고 산다. 상대는 네가 쿨한 줄 알지만, 너는 밤마다 그 사람 이름을 다시 부르고 있잖아.',
      want: '네가 진짜 원하는 건 다시 사귀는 게 아니라 그때 못 한 말을 하는 거다. "그때 내가 아팠다"는 말을 못 해서 마음이 아직 안 닫혔다.',
      fix: '네 문제는 참는 것이다. 참다가 한 번에 터지고, 그 한 번으로 관계를 다 태운다. 다음엔 아플 때 아프다고 말해라. 그게 관계를 살리는 유일한 길이다.',
      act: '네 사주는 기다리는 사주가 아니다. 다만 결론을 정해놓고 만나지는 마라.'
    },
    '乙': {
      title: '乙木 · 휘어도 꺾이지 않는 덩굴',
      short: '상대에게 맞춰 흐르다가, 정작 내가 어디 있는지 잊는다.',
      self: '네 일간은 을목이다. 유연한 풀과 덩굴의 기운이지. 네 사랑은 상대에게 맞춰 흐르는 쪽이다. 상대가 원하는 자리로 잘 비켜주고, 그게 사랑이라고 믿는다. 그런데 그렇게 비켜주다 보면 정작 네가 어디 있는지 잊는다.',
      love: '네 사랑은 부드러운데, 부드러움이 전부는 아니다. 속으로는 서운함을 세고 있다. 세다가 어느 날 갑자기 "이만하면 됐다"고 문을 닫는다. 상대는 그날을 예고받지 못한다.',
      wound: '헤어진 것도 네가 정해놓고, 정해놓고 나서 밤새 우는 것도 너다. 미련이 많아서가 아니라, 그 사람 곁의 네 자리를 그만두는 게 두려운 거다.',
      want: '네가 원하는 건 "나 없으면 안 돼"라는 말이 아니라, "나 없어도 잘 지내"라는 말을 들을 용기다. 그 말을 들으면 네가 그 사람을 놓을 수 있다.',
      fix: '부탁을 배워라. 네 사랑은 베푸는 데 익숙하고 부탁하는 데 서툴다. "이거 해줘" 한마디를 못 해서 서운함이 쌓인다.',
      act: '네 사주는 상대의 반응을 보며 움직이는 사주다. 이번엔 네가 먼저 한 번 말해라. 답이 없으면 그것도 답이다.'
    },
    '丙': {
      title: '丙火 · 한낮의 해',
      short: '마음이 크고 표현도 큰데, 그 뜨거움이 상대에게는 불안이 된다.',
      self: '네 일간은 병화다. 한낮의 해 같은 기운이지. 사랑이 시작되면 온 세상이 밝아지는 사람이다. 표현도 크고 마음도 크다. 그런데 해는 한 곳에만 비추지 않는다. 네가 따뜻해서 사람이 모여들고, 그게 상대에게는 불안이 된다.',
      love: '네 사랑은 숨기지 못한다. 좋으면 온몸으로 좋다고 하고, 서운하면 온몸으로 서운하다고 한다. 그래서 시작은 뜨겁고, 중반에 지친다. 상대가 아니라 네가 먼저 타 버린다.',
      wound: '헤어지고도 네 사랑은 타오르다가 갑자기 꺼진다. 상대는 네가 금방 잊을 거라고 생각한다. 아무도 모른다. 너는 꺼진 자리에서 혼자 재를 뒤지고 있다는 걸.',
      want: '네가 원하는 건 인정이다. "너라서 좋다"는 말 한마디. 그 말을 못 들어서 다시 찾아가려는 마음이 생긴 거다.',
      fix: '말의 온도를 낮춰라. 네 진심은 뜨거운데 말이 먼저 나가서 상대를 태운다. 같은 말도 한 박자 늦게 하면 들린다.',
      act: '네 사주는 먼저 뛰어드는 사주다. 뜨거울 때 보내면 후회한다. 하루만 묵혀서 쓰고, 그 뒤에 보내라.'
    },
    '丁': {
      title: '丁火 · 촛불',
      short: '한 사람만 비추는 빛. 그 조용함이 상대에게는 무섭다.',
      self: '네 일간은 정화다. 촛불의 기운이지. 작고 조용한데, 어둠 속에서 제일 멀리 보이는 빛이다. 네 사랑은 한 사람만 비춘다. 그래서 상대는 네가 무섭고, 너는 그 무서움을 이해하지 못한다.',
      love: '네 사랑은 조용해서 잘 안 보인다. 하지만 네가 누군가를 마음에 두면 그 사람의 하루가 다 보인다. 밥은 먹었는지, 어디서 자는지, 누구를 만나는지. 그 세심함이 처음엔 고맙고 나중엔 부담이다.',
      wound: '헤어진 뒤에도 너는 그 사람의 안부를 조용히 살핀다. 티도 내지 않고. 그 조용함이 너를 더 아프게 한다. 아무도 위로해 주지 않으니까.',
      want: '네가 바라는 건 그 사람이 먼저 알아봐 주는 것이다. 아무 말 없이도. 그런데 그건 사람에게 너무 어려운 일이다. 말해라.',
      fix: '기다리지 말고 물어라. 너는 상대가 알아서 하길 기다리다가 혼자 결론을 내린다. 물으면 절반은 오해로 밝혀진다.',
      act: '네 사주는 먼저 말을 꺼내는 데 서툰 사주다. 첫 문장만 준비해 가라. 그 한 문장이 나머지를 끌고 간다.'
    },
    '戊': {
      title: '戊土 · 큰 산',
      short: '무던한 척하다가, 그 무던함이 관계를 지루하게 만든다.',
      self: '네 일간은 무토다. 산의 기운이지. 사랑이 흔들려도 네 태도는 흔들리지 않는다. 그래서 상대는 네가 무던한 사람인 줄 안다. 하지만 산 속에도 불이 있다. 표현을 안 해서 그렇지.',
      love: '네 사랑은 책임지는 쪽이다. 상대의 일을 챙기고, 돈을 대고, 뒤를 받쳐준다. 그런데 그러면서 네 마음은 말하지 않는다. 상대는 네가 괜찮은 줄 알고, 너는 괜찮지 않은데 괜찮은 척한다.',
      wound: '이별을 담담하게 받아들이는 척했다. 짐도 다 챙겨줬다. 그런데 그날 밤부터 네가 잠을 못 잔다는 걸 아무도 모른다.',
      want: '네가 원하는 건 안심이다. "이번엔 네가 먼저 가지 마"라는 말을 듣는 것. 책임지느라 그 말을 한 번도 못 했다.',
      fix: '무던한 척을 그만둬라. 참는 게 미덕인 시대는 지났다. 네가 힘들다고 말할 때 상대는 비로소 네 곁에 설 수 있다.',
      act: '네 사주는 밀어붙이기보다 기다리는 게 어울린다. 다만 기다리면서 마음을 닫아 두면, 상대는 그 닫힌 문만 본다.'
    },
    '己': {
      title: '己土 · 기름진 밭',
      short: '사람을 키우는 기운. 그러다 정작 내 몫을 잊는다.',
      self: '네 일간은 기토다. 밭의 기운이지. 사람을 키우고 품는다. 네 사랑은 상대를 돌보는 쪽으로 흐른다. 밥 챙기고, 일 챙기고, 마음 챙기고. 그러다 네 몫을 잊는다.',
      love: '네 사랑은 실하다. 말보다 행동이다. 상대가 아프면 약을 사 오고, 배고프면 밥을 차린다. 그런데 그래서 상대는 네 마음을 묻지 않는다. 실한 사람은 안 아픈 줄 알기 때문이다.',
      wound: '끊어진 뒤에도 너는 그 사람 걱정을 먼저 한다. 밥은 먹는지, 잠은 자는지. 네 상처는 뒤로 밀려 있다. 그게 너를 오래 아프게 한다.',
      want: '네가 원하는 건 "고맙다"는 말이다. 크게 바라지도 않는다. 그 한마디가 없어서 네가 준 게 없던 일이 된 것 같아서 서운한 거다.',
      fix: '먼저 챙기되, 한 번은 받아라. 받는 연습을 해야 관계가 한쪽으로 기울지 않는다.',
      act: '네 사주는 손을 먼저 내미는 사주다. 다만 이번엔 챙기지 말고, 네가 필요한 것을 하나 말해라.'
    },
    '庚': {
      title: '庚金 · 벼린 칼',
      short: '끊을 때 시원하게 끊고, 그 칼로 내 마음도 베였다.',
      self: '네 일간은 경금이다. 벼린 칼의 기운이지. 결단이 빠르고, 끊을 때는 시원하게 끊는다. 사랑도 마찬가지다. 좋으면 확실하게, 아니면 칼같이. 그런데 그 칼로 네 마음도 같이 베었다.',
      love: '네 사랑은 정면이다. 좋으면 좋다고, 아니면 아니라고. 밀당을 못 한다. 그래서 상대는 네가 편한데, 가끔은 네 그 직진이 무섭다.',
      wound: '이별을 네가 먼저 말했을 가능성이 크다. 말하고 나서 후회하는 것도 너고, 후회를 숨기는 것도 너다. 칼은 잘 들지만, 상처는 잘 안 낫는다.',
      want: '네가 원하는 건 다시 시작할 명분이다. 그 사람이 먼저 잘못했다고 말해주길 바라고 있다. 그 말을 들으면 네가 덜 미안할 테니까.',
      fix: '정답을 먼저 정하지 마라. 너는 결론을 정해놓고 대화를 시작한다. 이번엔 결론 없이 만나라.',
      act: '네 사주는 결단의 사주다. 다만 연락도 결단처럼 하면 상대는 협박으로 읽는다. 부드러운 문장으로 써라.'
    },
    '辛': {
      title: '辛金 · 다듬은 보석',
      short: '섬세한 만큼 상처를 오래 기억한다. 그 한마디가 아직 남아 있다.',
      self: '네 일간은 신금이다. 다듬은 보석의 기운이지. 섬세하고, 결이 곱고, 상처를 오래 기억한다. 사랑에서도 디테일을 본다. 그 눈이 상대를 살리기도 하고, 죽이기도 한다.',
      love: '네 사랑은 고급스럽다. 함부로 말하지 않고, 함부로 만나지 않는다. 그래서 한번 마음을 주면 그 사람이 네 기준이 된다. 그 기준에 못 미치면 서운하고, 그 서운함을 말하지 않아서 더 서운하다.',
      wound: '그날 그 말 한마디를 아직도 기억한다. 상대는 잊었을 거다. 너는 그 한마디로 다섯 번을 운다. 미련이 아니라 상처가 남은 거다.',
      want: '네가 원하는 건 사과다. 다시 사귀는 것보다 그 한마디가 먼저다. 그게 없으면 다시 만나도 또 같은 자리에서 아플 거다.',
      fix: '흠 대신 부탁을 말해라. "왜 이렇게밖에 못 해"는 상대를 닫히게 하고, "이렇게 해주면 좋겠어"는 열리게 한다.',
      act: '네 사주는 확인이 필요한 사주다. 다만 확인을 심문처럼 하면 안 된다. 한 번 묻고, 답이 오면 더 묻지 마라.'
    },
    '壬': {
      title: '壬水 · 깊은 바다',
      short: '마음이 깊어서 아무도 못 읽는다. 그래서 혼자 멀어진다.',
      self: '네 일간은 임수다. 바다의 기운이지. 넓고 깊고, 겉으로는 잔잔하다. 네 마음은 아무도 못 읽는다. 좋아해도 좋아한다고 말하지 않고, 기다리다가 지쳐서 혼자 멀어진다.',
      love: '네 사랑은 깊다. 그런데 그 깊이를 보여주지 않는다. 상대는 네가 시큰둥한 줄 알고, 너는 그 사람이 모른다고 서운해한다. 둘 다 맞는데, 둘 다 틀렸다.',
      wound: '헤어진 뒤에도 너는 그 사람과의 기억을 정리하지 않는다. 바다 밑에 가라앉혀 둘 뿐이다. 그래서 새 사람이 와도 그 자리에 물이 차 있다.',
      want: '네가 원하는 건 그 사람이 네 깊이를 알아봐 주는 것. 하지만 바다는 들어와 본 사람만 안다. 이번엔 문을 열어라.',
      fix: '생각을 말로 옮겨라. 너는 다섯 문장을 생각하고 한 문장만 말한다. 상대는 그 한 문장만 듣고 판단한다.',
      act: '네 사주는 밀물처럼 오는 사주다. 지금은 물이 빠진 때다. 서두르면 더 빠진다. 한 달 두고 다시 보아라.'
    },
    '癸': {
      title: '癸水 · 이슬비',
      short: '조용히 스며들고, 조용히 사라진다. 그래서 상대는 늘 나중에 안다.',
      self: '네 일간은 계수다. 이슬비의 기운이지. 스며들어서 어느새 다 젖어 있게 만든다. 네 사랑은 조용하고 잔잔한데, 끊으라면 끊는 것도 너다. 스며들다가 어느 순간 사라진다.',
      love: '네 사랑은 말이 적고 온기가 길다. 상대는 네가 늘 거기 있을 거라고 생각한다. 그래서 네가 물러난 것을 한참 뒤에 안다. 네 사랑은 잃고 나서 크기가 드러난다.',
      wound: '너는 이별을 크게 말하지 않는다. 조금씩 물러나고, 상대는 네가 식은 걸 나중에 안다. 그때는 이미 늦었다.',
      want: '네가 원하는 건 붙잡아 주는 손이다. 물러날 때 한 번만 붙잡아 주면 다시 갈 수 있었는데, 그 손이 없어서 끝난 거다.',
      fix: '물러나지 말고 말해라. 네 식는 속도를 상대는 못 따라온다. 말로 안 하면 이별은 늘 갑작스럽다.',
      act: '네 사주는 조용히 움직이는 사주다. 다만 이번에는 말로 움직여야 한다. 조용한 연락은 상대에게 안 닿는다.'
    }
  };

  /* ══════════════════════════════════════════
     3. 문장 뱅크 — 상대 일간 10
     ══════════════════════════════════════════ */
  var EX = {
    '甲': {
      title: '甲木 · 곧게 뻗는 나무',
      short: '오래 가는 사람. 꺾이지 않아서 연락도 쉽게 못 한다.',
      read: '그 사람은 갑목이다. 한번 마음먹으면 오래 가는 사람이고, 쉽게 꺾이지 않는다. 지금도 네 생각이 없는 게 아니라, 어떻게 꺼내야 할지 몰라서 못 꺼내고 있다.',
      now: '요즘 그 사람은 겉으로 잘 지내는 것처럼 보인다. 일도 하고 사람도 만난다. 그런데 밤에 혼자 있을 때가 제일 힘들다. 그 시간에 너를 생각한다.',
      hold: '놓지 못한 이유는 미련이 아니라 미안함이다. 자기 탓이라고 생각하고 있어서, 연락을 하면 그 말부터 나올까 봐 무서운 거다.'
    },
    '乙': {
      title: '乙木 · 휘어도 꺾이지 않는 덩굴',
      short: '눈치가 빠른 사람. 내 기분은 알아도 원인은 모른다.',
      read: '그 사람은 을목이다. 유연하고 눈치가 빠르다. 그래서 네 기분을 먼저 알아차리고도, 자기가 그 기분의 원인이라고는 생각하지 못한다.',
      now: '지금은 누군가에게 기대 있거나 일에 몰두해 있다. 그게 너를 잊은 게 아니라 버티는 방식이다.',
      hold: '놓지 못한 이유는 네가 준 다정함이다. 그런 다정함을 받아본 사람은 잊는 게 더 어렵다.'
    },
    '丙': {
      title: '丙火 · 한낮의 해',
      short: '자존심이 세서 미안하다는 말을 못 한다.',
      read: '그 사람은 병화다. 뜨겁고 자존심이 세다. 미안한데도 먼저 연락하면 자기가 진 것 같아서 못 한다.',
      now: '지금은 사람들 속에 있다. 혼자 있으면 네 생각이 나서 일부러 약속을 잡고 다닌다.',
      hold: '놓지 못한 이유는 미련보다 자존심이다. 네가 먼저 와 주면 모든 게 풀릴 사람이다.'
    },
    '丁': {
      title: '丁火 · 촛불',
      short: '조용히 내 안부를 살피고 있다. 흔적을 남기지 않을 뿐이다.',
      read: '그 사람은 정화다. 조용하고 섬세하다. 마음이 깊은데 말로 꺼내는 데 서툴다.',
      now: '지금 그 사람은 네 안부를 조용히 살피고 있다. 흔적을 남기지 않아서 네가 모르는 것뿐이다.',
      hold: '놓지 못한 이유는 그날의 온도다. 네가 촛불처럼 비춰준 그 밤을 잊지 못했다.'
    },
    '戊': {
      title: '戊土 · 큰 산',
      short: '다 정리했다고 믿고 있다. 그 믿음이 아직 못 정리됐다는 증거다.',
      read: '그 사람은 무토다. 무던하고 책임을 진다. 화가 나도 말을 아끼고, 아파도 티를 내지 않는다.',
      now: '지금은 자기가 다 정리했다고 생각하고 있다. 그 "다 정리했다"는 말이 오히려 안 정리됐다는 증거다.',
      hold: '놓지 못한 이유는 책임감이다. 자기가 끝낸 관계라서, 그 끝을 혼자 감당하고 있다.'
    },
    '己': {
      title: '己土 · 기름진 밭',
      short: '내 걱정을 하고 있다. 그 망설임이 연락을 늦게 만든다.',
      read: '그 사람은 기토다. 사람을 챙기고 품는다. 그런데 그 챙김이 자꾸 무게로 느껴져서 스스로도 지친 사람이다.',
      now: '지금은 네 걱정을 하고 있다. 밥은 먹는지, 잠은 자는지. 그 망설임이 연락을 늦게 만든다.',
      hold: '놓지 못한 이유는 네가 준 밥과 시간이다. 그런 걸 받아본 사람은 잊는 게 더 어렵다.'
    },
    '庚': {
      title: '庚金 · 벼린 칼',
      short: '먼저 끊은 쪽이라, 먼저 연락하면 그 말을 들어야 해서 무섭다.',
      read: '그 사람은 경금이다. 결단이 빠르고 칼같다. 끊을 때는 시원하게 끊는데, 그 서슬에 자기가 더 다쳤다.',
      now: '지금은 아무 일 없다는 얼굴로 다니지만, 그 얼굴이 제일 힘들 때 나오는 얼굴이다.',
      hold: '놓지 못한 이유는 후회다. 자기가 먼저 끊은 것이라서, 먼저 연락하면 그 말을 들어야 해서 무섭다.'
    },
    '辛': {
      title: '辛金 · 다듬은 보석',
      short: '그날 일을 아직 되짚고 있다. 나처럼 밤에.',
      read: '그 사람은 신금이다. 섬세하고 결이 곱다. 상처를 오래 기억한다. 그건 너와 닮은 부분이다.',
      now: '지금도 그날 일을 되짚고 있다. 너처럼 밤에. 그 사람도 잠을 설치고 있다.',
      hold: '놓지 못한 이유는 사과가 안 끝나서다. 그 한마디가 없으면 끝난 것 같지가 않다.'
    },
    '壬': {
      title: '壬水 · 깊은 바다',
      short: '새 일로 그 자리를 채우는 중이다. 그래도 비지는 않는다.',
      read: '그 사람은 임수다. 깊고 넓다. 겉으로는 아무 생각 없어 보이는데, 속에 다 담아두고 있다.',
      now: '지금은 새 일을 벌였다. 새 일로 그 자리를 채우는 중이다. 바다는 그래도 비지 않는다.',
      hold: '놓지 못한 이유는 네가 다 들어오지 못했기 때문이다. 그 문이 열리지 않은 게 아직 서운하다.'
    },
    '癸': {
      title: '癸水 · 이슬비',
      short: '소리 없이 끝나서, 자기도 아직 끝났다고 못 믿는다.',
      read: '그 사람은 계수다. 조용히 스며든다. 끝낼 때도 조용히 끝내서 상대는 늘 나중에 안다.',
      now: '지금은 담담한 얼굴이다. 그 담담함 밑에 미련이 가라앉아 있다.',
      hold: '놓지 못한 이유는 그 끝의 조용함이다. 소리 없이 끝나서 자기도 아직 끝났다고 못 믿는다.'
    }
  };

  /* ══════════════════════════════════════════
     4. 오행 보완 문장
     ══════════════════════════════════════════ */
  var EL = {
    '목': {
      lack: '네게 목의 기운이 비어 있다. 목은 시작하는 힘, 뻗는 힘이다. 그래서 네 사랑은 늘 상대가 먼저 시작했다. 이번엔 네가 문을 열어야 한다.',
      over: '목이 넘친다. 뻗는 힘이 세서 상대를 밀어낸 줄 모른다. 네가 옳아도 한 번은 상대의 말로 결론을 내라.',
      gaewoon: ['아침에 창을 열고 십 분을 서서 숨을 쉬어라. 나무의 기운은 바깥에서 들어온다.', '초록 잎이 있는 화분 하나를 책상에 둬라. 죽이면 다시 사면 된다.', '한 달에 한 번, 새로 배우는 것을 시작해라. 시작하는 기운이 목이다.']
    },
    '화': {
      lack: '네게 화의 기운이 비어 있다. 화는 드러내는 힘이다. 그래서 네 마음은 안에 있는데 상대는 못 본다. 말로 꺼내야 비로소 네 것이 된다.',
      over: '화가 넘친다. 뜨거울 때 다 써버려서 정작 필요할 때 온기가 없다. 한 박자 늦게 말하는 연습을 해라.',
      gaewoon: ['햇빛을 하루 이십 분 쬐어라. 화는 볕에서 온다.', '붉은 것 하나를 몸에 지녀라. 손수건, 양말, 펜. 작아도 된다.', '좋아하는 사람에게 안부를 먼저 물어라. 그 한 번이 화를 살린다.']
    },
    '토': {
      lack: '네게 토의 기운이 비어 있다. 토는 머무는 힘이다. 그래서 네 관계는 자주 흔들리고, 흔들릴 때마다 네가 먼저 자리를 뜬다. 이번엔 한자리에 서 있어라.',
      over: '토가 넘친다. 무던한 척이 몸에 배어서, 힘들어도 힘들다고 못 한다. 그 무던함이 상대를 편하게 하는 대신 네 마음을 숨긴다.',
      gaewoon: ['밥을 정해진 시간에 먹어라. 토는 밥에서 온다.', '발을 따뜻하게 해라. 양말, 족욕. 아래를 데우면 마음이 내려앉는다.', '약속을 하나 정하고 그 자리를 지켜라. 지키는 일이 토를 채운다.']
    },
    '금': {
      lack: '네게 금의 기운이 비어 있다. 금은 끊는 힘이다. 그래서 네가 끊어야 할 때 끊지 못하고, 끊긴 뒤에도 미련을 못 놓는다. 끊는 연습이 필요하다.',
      over: '금이 넘친다. 판단이 칼같아서 말이 먼저 벤다. 옳은 말도 상대에게는 상처로 남는다.',
      gaewoon: ['하루 한 번, 정리할 것 하나를 버려라. 종이, 옷, 대화. 버리는 일이 금을 채운다.', '흰색이나 은색 소품을 하나 둬라.', '말하기 전에 세 번 세어라. 세 번이면 절반은 안 하게 된다.']
    },
    '수': {
      lack: '네게 수의 기운이 비어 있다. 수는 흐르고 견디는 힘이다. 그래서 네가 기다리는 동안 마음이 마른다. 채워야 견딘다.',
      over: '수가 넘친다. 생각이 많고 말이 적어서 상대는 네 마음을 못 읽는다. 흐르게 해라. 말이 흐름이다.',
      gaewoon: ['하루 여덟 잔의 물을 의식해서 마셔라. 수는 물에서 온다.', '잠들기 전 십 분, 오늘 화난 일을 소리 내어 한 문장으로 말해라.', '걷거나 샤워할 때 답을 내지 마라. 흘려보내는 것도 수다.']
    }
  };

  /* ══════════════════════════════════════════
     5. 지지 관계 · 인연의 결
     ══════════════════════════════════════════ */
  var REL = {
    '합': {
      short: '붙는 끈',
      why: '두 일지에 육합(六合)이 걸려 있다. 육합은 붙는 끈이다. 떼어놓아도 자꾸 당기는 끈이라, 헤어졌다고 끊어진 게 아니다. 끊긴 건 자존심과 말이지, 사주는 아니다.',
      broken: '끊어진 건 사랑이 아니라 말이다. 그날 네가 삼킨 한마디, 그 사람이 삼킨 한마디. 그 두 개가 쌓여서 끈을 끊은 것처럼 보이게 했다.',
      mind: '합이 걸린 사람은 잊으려 할수록 더 생각난다. 그 사람도 그렇다. 지금 이 시간에도 너를 생각하고 있을 가능성이 높다. 아니, 생각하고 있다.',
      contact: '합은 기다리면 오는 끈이다. 다만 기다림에도 순서가 있다. 네가 먼저 문을 열되, 감정은 싣지 마라.',
      pattern: '합은 편안함이 병이다. 만나면 금방 기댄다. 그 편안함에 안심하고 말을 아끼면 또 끊긴다. 편할수록 말을 해라.',
      weight: '육합은 무게가 있는 끈이다. 쉽게 끊을 수 있는 인연은 중간에 끊기지 않는다. 끊겼다는 건 그만큼 붙어 있었다는 뜻이다.'
    },
    '충': {
      short: '부딪히는 끈',
      why: '두 일지에 충(沖)이 걸려 있다. 충은 부딪히는 끈이다. 서로 강하게 당기는데, 그 힘이 정면으로 부딪히는 힘이다. 끊어진 게 아니라 부딪히다가 부러진 거다.',
      broken: '끊어진 건 사랑이 아니라 말의 온도다. 충은 같은 말도 세게 나간다. 네가 이긴 자리에서 그 사람이 상처를 입었고, 그 사람이 이긴 자리에서 네가 무너졌다.',
      mind: '충이 걸린 사람은 미워하는 방식으로 아직 상대를 붙잡고 있다. 무관심은 1년도 안 간다. 네가 석 달을 미워하며 보냈다면, 그게 아직 마음이라는 뜻이다.',
      contact: '충은 먼저 연락해야 하는 끈이다. 기다리면 세월이 가고, 세월이 가면 자존심만 남는다.',
      pattern: '충은 같은 자리에서 세 번 넘어진다. 말의 온도, 다툰 시점, 서운함을 말하지 않는 방식. 그 셋이 그대로면 재회해도 한 계절을 못 간다.',
      weight: '충은 오래가는 끈이다. 무관심은 끊기지만 충은 끝까지 붙어 있다. 그래서 충의 재회는 뜨겁고, 오래 못 간다.'
    },
    '삼합': {
      short: '사람으로 이어지는 끈',
      why: '두 일지가 삼합(三合)의 자리에 걸쳐 있다. 삼합은 판을 크게 만드는 끈이다. 두 사람이 만나면 주변이 따라 움직이는 사이였고, 그래서 헤어질 때도 여파가 컸다.',
      broken: '끊어진 건 사랑이 아니라 주변이다. 두 사람 사이에 사람이 너무 많이 끼었다. 친구, 가족, 소문. 그 소리가 두 사람의 말을 덮었다.',
      mind: '삼합은 사람을 통해 이어지는 끈이다. 그 사람은 너의 소식을 지금도 누군가에게 듣고 있다. 그 통로를 끊지 마라.',
      contact: '삼합은 누군가를 통해 이어지게 되어 있다. 먼저 연락하지 않아도 소식은 간다. 다만 그 소식이 전해질 때 네가 어떤 사람인지가 정해진다.',
      pattern: '삼합은 사람이 많아서 병이다. 둘만의 규칙을 만들지 않으면 다시 남의 말에 흔들린다.',
      weight: '삼합은 인연의 판이 넓은 끈이다. 그 판에서 너는 아직 한 사람으로 남아 있다.'
    },
    '형': {
      short: '깎는 끈',
      why: '두 일지에 형(刑)이 걸려 있다. 형은 깎는 끈이다. 좋아하는데도 서로의 약점을 캐고, 아픈 자리를 정확히 짚는다. 사랑이 아니라 사랑의 흉내를 낸 자리다.',
      broken: '끊어진 건 사랑이 아니라 자존심이다. 서로 똑같은 말을 똑같은 곳에 꽂았다. 누가 먼저 아팠는지 겨루다가 둘 다 지쳤다.',
      mind: '형이 걸린 사람은 미안함과 원망을 같이 안고 있다. 그 사람도 너에게 미안하면서도, 자기가 더 아팠다고 생각하고 있다.',
      contact: '형은 먼저 연락하면 높은 확률로 또 다툰다. 그런데 연락이 안 가면 더 고문한다. 그래서 짧게, 한 가지만 물어라. 감정은 싣지 마라.',
      pattern: '형은 반복이 본성이다. 결론을 내리려는 대화, 잘잘못을 가리는 대화는 이 사이에서는 늘 같은 데서 끊긴다.',
      weight: '형은 오래 남는 끈이다. 인연이 얕으면 형까지 가지 않는다. 이 무게를 견디지 못한 게 아니라, 견디는 법을 몰랐던 거다.'
    },
    '원진': {
      short: '틀어지는 끈',
      why: '두 일지에 원진(怨嗔)이 걸려 있다. 원진은 이유 없이 서운해지는 자리다. 좋은데도 자꾸 틀어진다. 무엇이 불만인지 말할 수 없어서 더 꼬인다.',
      broken: '끊어진 건 사랑이 아니라 서운함이다. 그 서운함에 이름을 붙이지 못해서, 그 사람은 끝내 이유를 모르고 있다.',
      mind: '원진의 사람은 아직도 이유를 찾고 있다. 왜 나에게 그랬냐는 질문을 혼자 되묻고 있다. 그 질문에 답을 주는 것만으로 문이 열린다.',
      contact: '원진은 감정을 정리해야 열리는 끈이다. 지금 연락하면 같은 서운함만 다시 자란다. 한 번은 이유를 정리해서 말해라.',
      pattern: '원진은 이유 없는 다툼으로 되돌아간다. 서운할 때 그 자리에서 이유를 말하지 않으면 같은 곳을 맴돈다.',
      weight: '원진은 질긴 끈이다. 좋아서 붙은 게 아니라, 설명이 안 끝나서 붙어 있는 끈이다.'
    },
    '해': {
      short: '새는 끈',
      why: '두 일지에 해(害)가 걸려 있다. 해는 조용히 새는 끈이다. 크게 다투지도 않은 채로 조금씩 멀어졌다. 어느 날 보니 온기가 없었다.',
      broken: '끊어진 건 사랑이 아니라 오해다. 말하지 않고 짐작한 것들이 쌓여서 두 사람 사이를 갉아먹었다.',
      mind: '해의 사람은 아직도 너를 나쁘게 생각하지 않는다. 다만 확신이 없다. 네 마음을 알 수 없어서 확인하지 못하고 있다.',
      contact: '해는 확인하는 연락이 약이다. 길게 쓰지 말고, 짧게 단도리해라. "아직 나는 너를 생각하고 있어" 한 줄이면 된다.',
      pattern: '해는 짐작이 병이다. 좋게 짐작하고 나쁘게 짐작하는 사이에서 관계가 샌다. 물어라.',
      weight: '해는 얕아 보이지만 오래 간다. 조용히 새는 건 사라져도 흔적이 남는다.'
    },
    'none': {
      short: '엮이지 않은 사이',
      why: '두 일지가 부딪히지도 묶이지도 않는다. 이게 오히려 어려운 자리다. 사주에 끈이 없으면 미련도 잘 남지 않는다. 그런데 너에게는 남았다. 그건 사주가 아니라 네 마음이 만든 끈이다.',
      broken: '끊어진 건 사랑이 아니라 때다. 그때 두 사람의 시계가 맞지 않았다. 사주가 아니라 상황이 끊은 거다. 상황은 사람이 바꾼다.',
      mind: '끈이 없는 사이는 잊는 것이 자연스럽다. 그런데 그 사람이 아직 흔들린다면, 그건 사주가 아니라 네가 남긴 것 때문이다.',
      contact: '끈이 없으면 기다릴 이유가 없다. 네가 먼저 움직여라. 다만 결과를 정해놓고 움직이지는 마라.',
      pattern: '끈이 없는 사이는 노력으로 붙잡아야 한다. 노력이 멈추면 다시 멀어진다. 그게 이 사주의 숙제다.',
      weight: '끈이 얕은 인연이다. 얕다고 나쁜 게 아니다. 가볍게 시작하면 오래 갈 수도 있다.'
    },
    'unknown': {
      short: '반쪽만 본 끈',
      why: '그 사람 사주를 네가 모른다고 했다. 그래서 할미는 네 명식의 연애 자리만 폈다. 재회는 상대의 사주보다 네 사주의 그 자리에서 먼저 열린다. 네가 어디서 넘어졌는지 알면, 같은 자리에서 다시 넘어지지는 않으니까.',
      why2: '재회는 상대의 사주보다 네 사주의 그 자리에서 먼저 열린다. 네가 어디서 넘어졌는지 알면, 같은 자리에서 다시 넘어지지는 않으니까.',
      broken: '끊어진 건 사랑이 아니라 네가 하지 못한 말이다. 그 말이 무엇인지는 네가 안다. 지금도 문장으로 만들면 나올 것이다.',
      mind: '상대의 속은 사주로 보지 못한다. 다만 네가 그 사람을 놓지 못한다는 건, 그 사람이 네게 무언가를 남겼다는 뜻이다. 그것을 찾으면 문이 보인다.',
      contact: '네 사주만으로 보면, 지금은 네가 먼저 움직이는 쪽이 맞다. 다만 감정이 앞서는 때다. 한 달만 두고, 그 뒤에 한 문장으로 보내라.',
      pattern: '네 반복 패턴은 네 명식에 적혀 있다. 상대가 바뀌어도 같은 자리에서 넘어진다.',
      weight: '끈의 반쪽만 본 셈이다. 그러니 이 풀이는 단정하지 않는다. 네 몫으로 읽어라.'
    }
  };

  var STEM_REL = {
    '합': '두 일간이 천간합을 이룬다. 하늘에서 손을 잡은 사이다. 이런 사이는 처음 만날 때부터 남이 아니었다. 그래서 헤어져도 남처럼 안 된다.',
    '생_in': '상대의 기운이 네 기운을 살린다. 네가 그 사람 곁에서 편안했던 건 기분이 아니었다. 사주가 그랬다. 그 편안함을 잊지 못하는 게 네가 아직 흔들리는 이유다.',
    '생_out': '네 기운이 상대를 살린다. 네가 그 사람을 일으켜 세운 사이다. 그 은혜를 그 사람이 모르는 게 아니라, 갚을 방법을 모르는 거다.',
    '극': '두 일간이 극한다. 서로를 누르는 사이였다. 좋아서 만났는데, 만나면 한쪽이 숨이 막혔다. 그 숨 막힘이 사랑이 아니었다는 걸 두 사람 다 알고 있었다.',
    '비': '두 일간이 같은 기운이다. 닮아서 끌렸고, 닮아서 부딪혔다. 거울을 보고 사랑한 셈이라, 거울이 깨지면 둘 다 다친다.'
  };

  var BAND = {
    hot: { min: 80, label: '끈이 아직 뜨겁다', short: '두 사람 사이의 끈은 아직 뜨겁다. 계기 하나면 다시 이어진다.', read: '이 사주는 잊는 쪽으로 가지 않는다. 다만 지금은 두 사람 다 말을 아끼고 있어서, 계기가 없을 뿐이다. 계기는 만들 수 있다. 사주가 그만큼 남아 있다.' },
    warm: { min: 70, label: '끈은 붙어 있다', short: '끈은 붙어 있다. 두 사람 다 쥐고 있으면서 쥔 줄 모른다.', read: '한쪽이 놓은 게 아니라 두 쪽 다 쥐고 있는데, 서로 쥔 줄 모르는 상태다. 누가 먼저 보여주느냐의 문제다. 그 보여주는 방식이 이 풀이의 나머지다.' },
    half: { min: 60, label: '반쯤 붙은 끈', short: '반쯤 붙은 끈. 네가 당기면 오지만, 방식이 틀리면 끊긴다.', read: '네가 당기면 온다. 다만 당기는 방식이 틀리면 그 반쪽마저 끊긴다. 감정을 빼고, 한 가지만 물어라. 그 한 가지가 문을 연다.' },
    slow: { min: 50, label: '늦게 오는 인연', short: '늦게 오는 인연. 조급해하면 놓친다.', read: '지금 서두르면 놓친다. 계절 하나를 두고 보아라. 그 사이에 네가 달라져 있어야 한다. 같은 사람이 같은 자리로 돌아오면 또 같은 데서 끊긴다.' },
    cut: { min: 0, label: '끊어진 끈', short: '끈이 얕다. 놓아주는 연습이 필요한 자리다.', read: '붙잡는 것보다 놓아주는 게 나은 자리일 수 있다. 다만 놓아주는 것과 도망치는 것은 다르다. 마지막 한 번은 제대로 말하고 놓아라. 그것이 이 인연의 끝맺음이다.' }
  };

  /* ══════════════════════════════════════════
     6. 사주 계산 보조
     ══════════════════════════════════════════ */
  var STEM_HAP = { 0: 5, 1: 6, 2: 7, 3: 8, 4: 9, 5: 0, 6: 1, 7: 2, 8: 3, 9: 4 };

  /* 관계마다 무게를 벌려 둔다. 일지 관계가 뼈대고, 천간·보조 지지·오행·인연 별·세운이
     살을 붙인다. 무게를 좁게 두면 궁합이 달라도 같은 대역에 몰리므로 크게 벌렸다. */
  var BR_POINT = { '합': 14, '삼합': 11, '충': 5, '해': 1, 'none': 0, '형': -9, '원진': -11 };
  var STEM_POINT = { '합': 13, '생_in': 8, '생_out': 6, '비': 3, '극_in': -8, '극_out': -8 };
  var AUX_POINT = { '합': 4, '삼합': 3, '충': 1, '해': 0, 'none': 0, '형': -2, '원진': -3 };
  var SW_BRANCH = { '합': 5, '삼합': 4, '충': 2, '해': -1, 'none': 0, '형': -3, '원진': -4 };
  var SW_STEM = { '합': 4, '생_in': 3, '생_out': 3, '비': 1, '극_in': -3, '극_out': -3 };
  var SW_ALL = { '합': 2.2, '삼합': 1.8, '충': 0.9, '해': 0.3, '형': -1.6, '원진': -1.8 };
  var LOVE_GODS = ['정관', '편관', '정재', '편재'];
  function stemRel(a, b) {
    if (STEM_HAP[a] === b) return { type: '합' };
    var ea = M.STEM_ELEM[a], eb = M.STEM_ELEM[b];
    if (ea === eb) return { type: '비' };
    var ia = M.ELEMENTS.indexOf(ea), ib = M.ELEMENTS.indexOf(eb);
    if ((ia + 1) % 5 === ib) return { type: '생', dir: 'out' };
    if ((ib + 1) % 5 === ia) return { type: '생', dir: 'in' };
    return { type: '극', dir: ((ia + 2) % 5 === ib) ? 'out' : 'in' };
  }

  function chartElems(chart) {
    var out = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      out.push(M.STEM_ELEM[p.stem], M.BRANCH_ELEM[p.branch]);
    });
    return out;
  }

  function romanceStars(chart) {
    var c = { 정관: 0, 편관: 0, 정재: 0, 편재: 0 };
    ['year', 'month', 'hour'].forEach(function (k) {
      var l = chart.labels[k];
      if (!l) return;
      if (c[l.stemGod] != null) c[l.stemGod] += 1;
      if (c[l.branchGod] != null) c[l.branchGod] += 1;
    });
    var total = c.정관 + c.편관 + c.정재 + c.편재;
    return { counts: c, total: total };
  }

  function num(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function relType(x, y) {
    var r = M.branchRelation(x, y);
    return r ? r.type : 'none';
  }
  function stemKey(a, b) {
    var r = stemRel(a, b);
    return r.type + (r.dir ? '_' + r.dir : '');
  }

  /* 두 원국을 맞대어 본 값. 0이면 흔한 사이, +면 붙는 사이, -면 어긋난 사이. */
  function pairRaw(my, ex) {
    var t = 0;
    t += BR_POINT[relType(my.pillars.day.branch, ex.pillars.day.branch)] || 0;
    t += STEM_POINT[stemKey(my.dayMaster.stem, ex.dayMaster.stem)] || 0;

    var aux = 0;
    ['month', 'year'].forEach(function (k) {
      aux += AUX_POINT[relType(my.pillars[k].branch, ex.pillars[k].branch)] || 0;
    });
    t += num(aux - 1, -7, 7);

    var exEls = chartElems(ex), myEls = chartElems(my);
    var fill = my.counts.missing.filter(function (e) { return exEls.indexOf(e) >= 0; }).length;
    var comp = ex.counts.missing.filter(function (e) { return myEls.indexOf(e) >= 0; }).length;
    t += num((fill - 1) * 2.5, -2.5, 7.5) + num((comp - 1) * 1, -1, 2);

    t += num((romanceStars(my).total - 2.5) * 1.5, -4, 6) +
      num((romanceStars(ex).total - 2.5) * 0.8, -2, 3);

    var sw = M.saewoon(2027);
    t += SW_BRANCH[relType(my.pillars.day.branch, sw.branch)] || 0;
    t += SW_STEM[stemKey(my.dayMaster.stem, sw.stem)] || 0;
    return t;
  }

  /* 상대 생일 미상 — 내 배우자궁과 2027 정미년(丁未) 세운의 관계로 잰다.
     사주가 반쪽이라 폭도 반쪽으로 줄여 잡는다. */
  function aloneRaw(my) {
    var sw = M.saewoon(2027);
    var t = 0.9 * (BR_POINT[relType(my.pillars.day.branch, sw.branch)] || 0);

    var all = 0;
    (M.relationsWith(my, sw.branch) || []).forEach(function (r) {
      if (r.pillars.indexOf('day') >= 0) return; /* 일지는 위에서 이미 셌다 */
      all += (SW_ALL[r.type] || 0) * r.count;
    });
    t += num(all, -7, 7);
    t += SW_STEM[stemKey(my.dayMaster.stem, sw.stem)] || 0;

    var swEls = [M.STEM_ELEM[sw.stem], M.BRANCH_ELEM[sw.branch]];
    var fill = my.counts.missing.filter(function (e) { return swEls.indexOf(e) >= 0; }).length;
    t += num((fill - 0.7) * 3, -2, 6);

    t += num((romanceStars(my).total - 2.5) * 1.5, -4, 6);

    if (LOVE_GODS.indexOf(M.tenGod(my.dayMaster.stem, sw.stem)) >= 0) t += 3;
    if (LOVE_GODS.indexOf(M.tenGod(my.dayMaster.stem, M.BRANCH_MAIN_STEM[sw.branch])) >= 0) t += 2;
    return t;
  }

  /* 100점은 두 사주가 완전히 맞물린 자리, 0점은 완전히 어긋난 자리.
     두 사주를 다 아는 경우 25~91, 반쪽만 아는 경우 32~82로 갈리게 잡았다. */
  function scoreOf(a) {
    if (a.ex) return num(Math.round(59 + 1.15 * pairRaw(a.my, a.ex)), 25, 91);
    var t = aloneRaw(a.my);
    return num(Math.round(56 + 1.3 * Math.max(t, 0) + 1.65 * Math.min(t, 0)), 32, 82);
  }

  function bandOf(score) {
    if (score >= BAND.hot.min) return { key: 'hot', label: BAND.hot.label, read: BAND.hot.read, short: BAND.hot.short };
    if (score >= BAND.warm.min) return { key: 'warm', label: BAND.warm.label, read: BAND.warm.read, short: BAND.warm.short };
    if (score >= BAND.half.min) return { key: 'half', label: BAND.half.label, read: BAND.half.read, short: BAND.half.short };
    if (score >= BAND.slow.min) return { key: 'slow', label: BAND.slow.label, read: BAND.slow.read, short: BAND.slow.short };
    return { key: 'cut', label: BAND.cut.label, read: BAND.cut.read, short: BAND.cut.short };
  }

  var MONTH_WORDS = {
    '정관': '관계를 정리하는 달', '편관': '밀어붙이면 끊기는 달',
    '정재': '현실의 셈이 맞는 달', '편재': '만남이 잦고 마음이 분주한 달',
    '식신': '마음이 편해지는 달', '상관': '말이 앞서는 달',
    '정인': '기대고 싶은 달', '편인': '혼자 있고 싶은 달',
    '비견': '내 자리를 세우는 달', '겁재': '시샘과 경쟁이 오가는 달'
  };
  var MONTH_REL_WORDS = {
    '합': [
      '인연의 자리가 풀린다. 먼저 온 연락을 미루지 마라.',
      '묶였던 자리가 다시 풀린다. 짧은 안부 하나면 열린다.',
      '끈이 당기는 달. 감정은 빼고 한 가지만 물어라.'
    ],
    '삼합': [
      '사람이 모이는 자리에서 소식이 온다.',
      '지인의 입에서 네 이야기가 오간다. 그 통로를 막지 마라.',
      '여럿이 모이는 자리에서 한 사람이 다시 이어진다.'
    ],
    '충': [
      '부딪히며 다시 이어지는 달. 말조심이 먼저다.',
      '끊겼던 말이 다시 튀어나온다. 목소리를 낮춰라.',
      '세게 당기는 달. 그 힘에 밀리면 그대로 멀어진다.'
    ],
    '형': [
      '서로를 캐는 달. 오래된 서운함이 올라온다.',
      '잘잘못을 가리는 말이 나오기 쉽다. 결론은 미뤄라.',
      '옛 일이 다시 꺼내진다. 그때의 말을 아껴라.'
    ],
    '원진': [
      '이유 없이 서운한 달. 연락은 짧게.',
      '괜히 틀어지는 달. 감정을 실어 보내지 마라.',
      '설명이 안 되는 서운함이 올라온다. 하루 묵혀라.'
    ],
    '해': [
      '조용히 새는 달. 확인하지 않은 말은 믿지 마라.',
      '오해가 끼기 쉬운 달. 물어야 풀린다.',
      '온기가 새는 달. 안부 한 줄이 막아준다.'
    ]
  };

  function timing(my, ex) {
    var months = M.monthCalendar(my, 2027).map(function (m) {
      var obj = {
        month: m.month, stem: m.stem, branch: m.branch, term: m.term,
        tenGod: m.tenGod, score: m.score,
        relMy: M.branchRelation(m.branch, my.pillars.day.branch),
        relEx: ex ? M.branchRelation(m.branch, ex.pillars.day.branch) : null,
        touch: 0, grade: '무난', text: ''
      };
      var r0 = obj.relMy;
      if (r0) {
        if (r0.type === '합') obj.touch += 3;
        else if (r0.type === '삼합') obj.touch += 2;
        else if (r0.type === '충') obj.touch += 2;
        else if (r0.type === '해') obj.touch += 0;
        else obj.touch -= 2;
      }
      var r1 = obj.relEx;
      if (r1) {
        if (r1.type === '합') obj.touch += 3;
        else if (r1.type === '삼합') obj.touch += 2;
        else if (r1.type === '충') obj.touch += 1;
        else if (r1.type === '형' || r1.type === '원진') obj.touch -= 1;
      }
      if (['정관', '편관', '정재', '편재'].indexOf(obj.tenGod) >= 0) obj.touch += 1;
      if (obj.score >= 2) obj.touch += 1;
      if (obj.score <= -1) obj.touch -= 1;

      obj.grade = obj.touch >= 4 ? '길' : (obj.touch <= 0 ? '주의' : '무난');
      var prime = [r1, r0].filter(Boolean)[0];
      if (prime && MONTH_REL_WORDS[prime.type]) {
        var pool = MONTH_REL_WORDS[prime.type];
        obj.text = pool[obj.month % pool.length];
      } else {
        obj.text = MONTH_WORDS[obj.tenGod] + '.';
      }
      return obj;
    });
    var ranked = months.slice().sort(function (a, b) {
      return b.touch - a.touch || b.score - a.score || a.month - b.month;
    });
    var best = ranked.slice(0, 3).sort(function (a, b) { return a.month - b.month; });
    var worst = ranked.slice().reverse().slice(0, 2).sort(function (a, b) { return a.month - b.month; });
    return { months: months, best: best, worst: worst };
  }

  function monthRange(m) {
    var a = 2 + (m.branch * 3) % 9;
    var b = 15 + (m.stem * 2) % 9;
    return { a: a, b: b };
  }

  function analyze(my, ex) {
    var a = { my: my, ex: ex, known: !!ex };
    a.myStem = my.dayMaster.stem;
    a.myBranch = my.pillars.day.branch;
    a.myElem = M.STEM_ELEM[a.myStem];
    a.myGanji = ganji(a.myStem, a.myBranch);
    a.romance = romanceStars(my);
    if (ex) {
      a.exStem = ex.dayMaster.stem;
      a.exBranch = ex.pillars.day.branch;
      a.exElem = M.STEM_ELEM[a.exStem];
      a.exGanji = ganji(a.exStem, a.exBranch);
      a.stemRel = stemRel(a.myStem, a.exStem);
      a.branchRel = M.branchRelation(a.myBranch, a.exBranch);
      a.relKey = a.branchRel ? a.branchRel.type : 'none';
    } else {
      a.relKey = 'unknown';
    }
    a.score = scoreOf(a);
    a.band = bandOf(a.score);
    a.timing = timing(my, ex);
    return a;
  }

  /* ══════════════════════════════════════════
     7. 결과 조립
     ══════════════════════════════════════════ */
  function P(t) { return '<p>' + t + '</p>'; }
  function B(t, k) { return '<span class="badge' + (k ? ' badge--' + k : '') + '">' + t + '</span>'; }
  function GQ(t, by) { return '<blockquote class="gq">' + t + (by ? '<span>' + by + '</span>' : '') + '</blockquote>'; }
  function LIST(items) { return '<ul class="re-list">' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  function H5(t) { return '<h5 class="h5">' + t + '</h5>'; }

  var NUM = ['01', '02', '03', '04', '05', '06', '07'];
  var MK = '<b class="mask">●</b>';
  var MKW = '<b class="mask">●월(●)</b>';
  var MKD = '<b class="mask">●일</b>';

  function part(n, title, sub, badges, body) {
    return '<article class="part" id="part-' + n + '">' +
      '<header class="part__head">' +
        '<span class="part__num">' + NUM[n - 1] + '</span>' +
        '<div><h4 class="part__title">' + title + '</h4>' +
        '<p class="part__sub">' + sub + '</p></div>' +
      '</header>' +
      '<div class="part__badges">' + badges.join('') + '</div>' +
      '<div class="part__body">' + body + '</div>' +
    '</article>';
  }

  function stemLine(a) {
    if (!a.known) return '';
    var k = a.stemRel.type === '생' ? '생_' + a.stemRel.dir : a.stemRel.type;
    return STEM_REL[k] || '';
  }

  function unknownExRead(a) {
    return '그 사람 사주는 네가 모른다고 했다. 그래도 괜찮다. 할미는 네 명식에서 그 사람이 앉았던 자리를 본다. ' +
      '네 일지 ' + M.BRANCHES[a.myBranch] + '(' + M.BRANCHES_KO[a.myBranch] + ')가 배우자궁이다. ' +
      '그 자리가 지금 어떤지를 보면, 네가 누구를 잊지 못하는지가 나온다.';
  }

  function unknownExBrief(a) {
    return '네 일지 ' + M.BRANCHES[a.myBranch] + '(' + M.BRANCHES_KO[a.myBranch] + ')가 배우자궁이다. ' +
      '그 자리가 지금 어떤지를 보면, 네가 누구를 잊지 못하는지가 나온다.';
  }

  function renderFree(a, myName, exName) {
    var R = REL[a.relKey];
    var known = a.known;

    var link = known ? (a.branchRel ? a.branchRel.label : '—') : '?';
    $('#touchCard').innerHTML =
      '<div class="touch__grid">' +
        '<div class="touch__who"><small>내 일주</small>' +
          '<span class="touch__pill"><b>' + a.myGanji + '</b><span>' + M.STEMS_KO[a.myStem] + M.BRANCHES_KO[a.myBranch] + ' · ' + a.myElem + '</span></span>' +
        '</div>' +
        '<span class="touch__link">' + link + '<i>' + (known ? '두 일지' : '상대 미상') + '</i></span>' +
        '<div class="touch__who"><small>' + esc(exName) + ' 일주</small>' +
          (known
            ? '<span class="touch__pill"><b>' + a.exGanji + '</b><span>' + M.STEMS_KO[a.exStem] + M.BRANCHES_KO[a.exBranch] + ' · ' + a.exElem + '</span></span>'
            : '<span class="touch__pill is-unknown"><b>모름</b><span>내 원국으로</span></span>') +
        '</div>' +
      '</div>' +
      '<div class="gauge">' +
        '<div class="gauge__top"><span class="gauge__label">재회 기운</span>' +
          '<span class="gauge__val">' + a.score + '<small>/ 100</small></span></div>' +
        '<div class="gauge__bar"><span data-w="' + a.score + '"></span></div>' +
        '<p class="gauge__read"><b>' + a.band.label + '</b> — ' + a.band.read + '</p>' +
        '<p class="gauge__note">' + (known
          ? '이 수치는 두 사주의 관계를 숫자로 옮긴 것이다. 사람의 마음과 선택은 사주 밖에 있다.'
          : '상대 사주를 모르니 반쪽만 본 수치다. 네 배우자궁과 2027 세운, 인연의 별로 잰 값이다.') + '</p>' +
      '</div>';

    var myLine = '<p><b>내 일주 — ' + a.myGanji + '(' + M.STEMS_KO[a.myStem] + M.BRANCHES_KO[a.myBranch] + ') · ' + MY[M.STEMS[a.myStem]].title + '</b><br>' +
      MY[M.STEMS[a.myStem]].short + '</p>';

    var exLine;
    if (known) {
      exLine = '<p><b>' + esc(exName) + ' 일주 — ' + a.exGanji + '(' + M.STEMS_KO[a.exStem] + M.BRANCHES_KO[a.exBranch] + ') · ' + EX[M.STEMS[a.exStem]].title + '</b><br>' +
        EX[M.STEMS[a.exStem]].short + '</p>';
    } else {
      exLine = '<p><b>내 연애 원국 — 배우자궁 ' + M.BRANCHES[a.myBranch] + '(' + M.BRANCHES_KO[a.myBranch] + ')</b><br>' +
        '그 사람 생일을 모르니, 네 배우자궁과 네 안의 인연 기운(관성 ' + (a.romance.counts.정관 + a.romance.counts.편관) + ' · 재성 ' + (a.romance.counts.정재 + a.romance.counts.편재) + ')으로 먼저 본다. ' + REL.unknown.short + '이다.</p>';
    }

    var relLine = '<p><b>재회 기운 한 줄</b><br>' + a.band.short + '</p>';

    $('#freeWrap').innerHTML =
      '<div class="free-card">' +
        '<h3>무료로 먼저 짚어주는 세 가지</h3>' +
        myLine + exLine + relLine +
        '<p style="font-size:12.5px;color:var(--muted-2)">여기까지가 미리보기다. 아래는 일곱 자리 가운데 앞 세 자리를, 달과 날짜만 가린 채로 펼쳐 두었다.</p>' +
      '</div>';
  }

  /* ── 파트 1 ── */
  function part1(a, myName, exName) {
    var S = MY[M.STEMS[a.myStem]];
    var body = [];
    /* S.self의 첫문장("네 일간은 경금이다.")은 앞에서 이미 말했으므로 덜어낸다 */
    body.push(P('<b class="rose">' + esc(myName) + '</b>의 일간은 <b>' + M.STEMS[a.myStem] + elHa(a.myElem) + '(' + M.STEMS_KO[a.myStem] + a.myElem + ')</b>이다. ' + S.self.replace(/^네 일간은 [^.]+\.\s*/, '')));
    body.push(P(S.love + ' ' + (a.known
      ? '그리고 그 상대가 누구였는지, 할미가 그 사람 명식도 폈다. ' + EX[M.STEMS[a.exStem]].read
      : unknownExBrief(a))));
    body.push(P('두 명식의 사이를 봤다. ' + (a.known ? REL[a.relKey].why : REL.unknown.why2) + (stemLine(a) ? ' ' + stemLine(a) : '')));
    body.push(P('<b>그래서 끊어진 거다.</b> ' + REL[a.relKey].broken + ' ' + S.wound + ' ' + (a.known ? EX[M.STEMS[a.exStem]].hold : '')));
    body.push(GQ('“끊어진 건 사랑이 아니다. 말이다.”', '白雲堂 할미'));

    return part(1, '두 사람의 인연과<br>끊어진 진짜 이유', '왜 그때 끊어졌는가', [
      B(a.myGanji + ' 일주', 'rose'), B(a.known ? a.exGanji + ' 일주' : '상대 미상'), B(REL[a.relKey].short, 'amber')
    ], body.join(''));
  }

  /* ── 파트 2 ── */
  function part2(a, myName, exName) {
    var S = MY[M.STEMS[a.myStem]];
    var body = [];
    if (a.known) {
      body.push(P('지금 그 사람이 어떤지, 할미가 그 명식을 짚어봤다. ' + EX[M.STEMS[a.exStem]].now));
      body.push(P(REL[a.relKey].mind));
    } else {
      body.push(P('그 사람 사주는 모른다. 그래서 속을 단정하지 않겠다. 대신 네 명식에 비친 그 사람의 자리를 보겠다. ' +
        '네 배우자궁 ' + M.BRANCHES[a.myBranch] + '(' + M.BRANCHES_KO[a.myBranch] + ')은 아직 비어 있지 않다. 사람 하나가 앉아 있다. 그게 그 사람이다.'));
      body.push(P(REL.unknown.mind));
    }
    body.push(P('<b>네가 오해한 것이 하나 있다.</b> ' + S.want + ' 그래서 그 사람이 잊은 것처럼 보이는 거다. 잊은 게 아니라, 너처럼 말을 못 하는 거다.'));
    body.push(P('그 사람이 연락을 못 하는 데는 이유가 셋이다. 미안함, 자존심, 그리고 네 반응이 무서운 것. ' +
      '이 셋은 시간이 지난다고 저절로 풀리지 않는다. 오히려 오래될수록 커진다. 그래서 첫 연락은 가벼워야 한다. 무거우면 그 셋이 한꺼번에 올라와서 답이 아니라 방어가 온다.'));
    body.push(H5('그 사람의 속을 읽는 세 가지 신호') + LIST([
      '아직 지우지 못한 것. 함께 찍은 사진, 선물, 대화방. 지웠다면 그건 잊어서가 아니라 아파서다. 아픈 것을 지우는 사람은 없다.',
      '공통 지인의 입에서 네 이름이 나왔을 때의 반응. 아무 말 없이 듣고 있었다면, 그건 듣고 싶어서 들은 거다.',
      '늦은 밤의 흔적. 새벽의 좋아요, 갑작스러운 프로필 변경, 오래된 사진의 게시. 너를 향한 게 아니어도, 너를 생각하다 나온 것이다.'
    ]));
    body.push(GQ(a.known ? '“그 사람도 너처럼 밤을 새운다. 다만 티를 안 낼 뿐이다.”' : '“그 사람 속은 못 본다. 네 속은 봤다. 그걸로 충분하다.”', '白雲堂 할미'));
    return part(2, '지금 그 사람의 속마음과<br>현재 상태', '연락이 없어도 마음은 있다', [
      B(a.known ? '그 사람 · ' + (a.exBranch != null ? M.BRANCHES[a.exBranch] + '일' : '') : '상대 미상'),
      B(a.band.label, 'rose')
    ], body.join(''));
  }

  /* ── 파트 3 ── */
  function part3(a) {
    var S = MY[M.STEMS[a.myStem]];
    var best = a.timing.best[0];
    var body = [];
    body.push(P('<b>먼저 연락할까, 기다릴까.</b> ' + REL[a.relKey].contact + ' ' + S.act));
    body.push(P('할미가 보기에는 <span class="hl">네가 먼저 문을 여는 게 맞다</span>. 다만 문을 여는 방식이 틀리면, 그 문은 다시 닫히고 이번엔 잠긴다. ' +
      '그래서 첫 연락은 딱 세 줄로 정해라. 안부 한 줄, 용건 한 줄, 질문 한 줄. 그 이상 쓰면 네 감정이 먼저 도착한다.'));
    body.push(H5('첫 연락, 이렇게 써라') + LIST([
      '첫 줄은 안부다. “잘 지내?” 다섯 글자면 충분하다. 길게 쓰면 그 안에 서운함이 섞인다.',
      '둘째 줄은 용건이다. “그때 두고 간 책, 아직 있으면 받고 싶어.” 명분이 있어야 상대도 답할 자리가 생긴다.',
      '셋째 줄은 질문 하나. “언제 시간 돼?” 답을 기다리는 문장 하나면 된다. 두 개를 물으면 하나도 안 온다.'
    ]));
    body.push(H5('하면 안 되는 것') + LIST([
      '<b>길게 쓴 미안함.</b> 미안함은 길수록 무거워서 상대는 읽지 않는다. 세 줄로 줄여라.',
      '<b>“왜 연락 안 했어.”</b> 그건 문을 여는 질문이 아니라 닫는 질문이다. 묻고 싶으면 만나서 물어라.',
      '<b>술 마신 밤의 연락.</b> 그건 그 사람을 위한 연락이 아니라 너를 위한 연락이다. 다음 날 후회한다.'
    ]));
    if (best) {
      var r = monthRange(best);
      body.push(P('때는 <b>' + best.month + '월(' + ganjiKo(best.stem, best.branch) + '월)</b>이다. ' + best.text + ' ' +
        '그 달 ' + r.a + '일에서 ' + (r.a + 3) + '일 사이, 평일 낮에 보내라. 밤은 감정이 먼저 나간다.'));
    }
    body.push(GQ('“먼저 손 내미는 게 지는 게 아니다. 그건 어른이 되는 거다.”', '白雲堂 할미'));
    return part(3, '먼저 연락할까,<br>기다려야 할까', '언제, 어떤 말로, 무엇은 하지 말 것', [
      B('먼저 연락', 'rose'), B(best ? best.month + '월이 문' : '때를 보라', 'amber'), B('세 줄 원칙')
    ], body.join(''));
  }

  /* ── 파트 4 ── */
  function part4(a) {
    var t = a.timing;
    var best = t.best;
    var worst = t.worst;
    var body = [];

    var bestTxt = best.map(function (m) { return m.month + '월(' + ganjiKo(m.stem, m.branch) + ')'; }).join(', ');
    body.push(P('2027 정미년, 열두 달을 하나씩 세워 봤다. 두 사람의 일지와 마주 서는 달, 인연의 별이 들어오는 달을 겹쳐서 봤더니 문이 열리는 달이 나왔다. ' +
      '그 달은 <b>' + bestTxt + '</b>이다. 이 세 달은 그냥 지나가지 않는다. 무슨 일이든 이때 일어난다.'));

    var b0 = best[0];
    if (b0) {
      var r0 = monthRange(b0);
      body.push(P('그중에서도 <b>' + b0.month + '월</b>이 첫 문이다. ' + b0.text + ' ' +
        '이 달 ' + r0.a + '일에서 ' + (r0.a + 3) + '일, 그리고 ' + r0.b + '일에서 ' + (r0.b + 3) + '일에 연락과 만남을 잡아라. ' +
        '이 며칠을 놓치면 다음 문은 두세 달 뒤다. 미루지 마라.'));
    }

    if (worst.length) {
      body.push(P('반대로 <b>' + worst.map(function (m) { return m.month + '월'; }).join('·') + '</b>은 숨을 고르는 달이다. ' +
        worst.map(function (m) { return m.month + '월은 ' + m.text; }).join(' ') + ' ' +
        '이 달에 연락하면 답이 늦고, 늦은 답에 네가 또 상처를 입는다. 그 달은 보내지 마라. 대신 네 몸과 마음을 정리해라.'));
    }

    body.push(H5('2027년 열두 달, 인연의 흐름') +
      '<ul class="months">' + t.months.map(function (m) {
        var cls = m.grade === '길' ? 'g-good' : (m.grade === '주의' ? 'g-care' : 'g-mid');
        var lab = m.grade === '길' ? '문' : (m.grade === '주의' ? '쉼' : '—');
        return '<li><b>' + m.month + '<small>월</small></b>' +
          '<span>' + ganjiKo(m.stem, m.branch) + '월 · ' + m.text + '</span>' +
          '<em class="' + cls + '">' + lab + '</em></li>';
      }).join('') + '</ul>');

    body.push(P('한 가지 알아둬라. 이 달은 절기로 세운 달이라 달력의 1일과 며칠 어긋난다. 입춘이 지나야 정월이 바뀌듯, 절입일을 기준으로 보면 된다. ' +
      '그 며칠 차이 때문에 안 맞는다고 느끼는 사람이 많은데, 그건 사주가 틀린 게 아니라 달력이 다른 거다.'));
    return part(4, '연락이 닿고<br>다시 만나는 시기', '2027년, 열두 달의 흐름', [
      B('첫 문 ' + (best[0] ? best[0].month + '월' : '—'), 'rose'),
      B('문 ' + best.map(function (m) { return m.month; }).join('·') + '월', 'amber'),
      B('쉼 ' + worst.map(function (m) { return m.month; }).join('·') + '월')
    ], body.join(''));
  }

  /* ── 파트 5 ── */
  function part5(a) {
    var S = MY[M.STEMS[a.myStem]];
    var body = [];
    body.push(P('<b>재회해서 가장 많이 무너지는 자리는 사랑이 아니다. 습관이다.</b> ' + REL[a.relKey].pattern));
    body.push(P('네 몫도 있다. ' + S.fix + ' 이걸 고치지 않으면, 그 사람이 돌아와도 같은 데서 또 넘어진다. 상대가 바뀌어도 네 사주는 그대로니까.'));
    body.push(H5('다시 어긋나지 않으려면, 이 네 줄을 지켜라') + LIST([
      '다툰 이야기를 꺼낼 때 결론을 정해놓고 꺼내지 마라. 결론을 정해놓은 대화는 대화가 아니라 통보다.',
      '서운한 것은 이틀 안에 말해라. 사흘이 지나면 그 서운함은 상대가 이해할 수 없는 것이 된다.',
      '한 달에 한 번은 잘한 것을 말해라. 잘못을 고치는 것보다 잘한 것을 알아봐 주는 쪽이 오래 간다.',
      '싸우다 나가야 할 때는 돌아올 시간을 말해라. “한 시간만 있다 올게.” 그 한마디가 이별을 막는다.'
    ]));
    body.push(P('그리고 잊지 마라. 재회는 다시 사귀는 게 아니라 새로 시작하는 거다. 예전 관계를 되감으면 예전 끝으로 간다. ' +
      '두 사람이 처음 만난 날처럼, 서로 모르는 것부터 다시 물어라. 그게 같은 사람과 다른 사랑을 하는 방법이다.'));
    body.push(P('재회하고 첫 달이 제일 위험하다. 두 사람 다 조심하느라 말을 아끼고, 그 조용함을 서운함으로 착각한다. ' +
      '첫 달에는 하루에 한 번, 오늘 어땠는지 한 문장씩만 나눠라. 길게 쓰지 마라. 그 한 문장이 첫 달을 넘긴다.'));
    body.push(GQ('“재회는 다시 사귀는 게 아니라, 새로 시작하는 거다.”', '白雲堂 할미'));
    return part(5, '재회 후 다시<br>어긋나지 않으려면', '같은 자리에서 또 넘어지는 패턴', [
      B(REL[a.relKey].short), B('반복 경고', 'rose')
    ], body.join(''));
  }

  /* ── 파트 6 ── */
  function part6(a, exName) {
    var body = [];
    var pct = a.score;
    body.push(P('할미가 이 사주의 끈을 쟀다. <b>' + pct + '점</b>이다. 백 점짜리 인연은 이 세상에 없고, 영 점짜리도 없다. 이 숫자는 두 사람이 얼마나 붙어 있는지를 옮긴 것이다. ' +
      '그래서 이 점수는 "될 확률"이 아니라 "얼마나 남았는가"로 읽어라.'));
    body.push(P(REL[a.relKey].weight + ' ' + (a.known
      ? '게다가 그 사람 일간 ' + j(M.STEMS_KO[a.exStem] + a.exElem, 'gwa') + ' 네 일간 ' + M.STEMS_KO[a.myStem] + a.myElem + '의 사이는 ' +
        (a.stemRel.type === '합' ? '하늘에서 묶인 사이' : a.stemRel.type === '생' ? '한쪽이 다른 쪽을 살리는 사이' : a.stemRel.type === '극' ? '서로를 누르는 사이' : '같은 결의 사이') + '다. ' + stemLine(a)
      : '반쪽만 본 점수라는 걸 잊지 마라.')));
    var miss = a.my.counts.missing;
    if (miss.length) {
      body.push(P('네게 없는 기운은 ' + miss.join('·') + '이다. ' + EL[miss[0]].lack + ' ' +
        (a.known && chartElems(a.ex).indexOf(miss[0]) >= 0
          ? '그런데 그 사람에게 그 기운이 있다. 네게 없는 것을 가진 사람에게 끌리는 건 사주가 하는 일이다. 그게 이 인연이 쉽게 지워지지 않는 이유다.'
          : '그 기운이 드는 달에 네 마음이 먼저 흔들린다. 4번째 파트의 달을 다시 봐라.')));
    } else {
      body.push(P('네 ' + (a.my.counts.letters === 8 ? '여덟' : '여섯') + ' 글자에 다섯 기운이 다 있다. 크게 비는 데가 없으니, 이 인연은 네가 어느 쪽으로 기울이느냐에 따라 달라진다. 사주가 정해놓은 답이 없는 자리다.'));
    }
    body.push(P('<b>정직하게 말하마.</b> 사주는 사람 마음을 정하지 않는다. 그 사람이 지금 어떤 선택을 할지는 사주 밖에 있다. ' +
      '다만 네가 어디서 넘어지고, 어디서 붙잡히는지는 안다. 그래서 이 글은 보증서가 아니라 지도다. 지도를 들고 걷는 건 네 몫이다.'));
    body.push(P('그리고 이 점수는 오늘의 값이다. 사람의 마음은 계절을 탄다. 지금 오십인 끈이 여름에 칠십이 되기도 하고, ' +
      '지금 팔십인 끈이 한 번의 말로 사십이 되기도 한다. 그래서 점수를 믿되 점수에 기대지는 마라. 점수는 네가 어디를 봐야 하는지 알려주는 표지판이지, 결론이 아니다.'));
    var verdict = '<div class="verdict"><span class="verdict__num">' + pct + '<small>/100</small></span>' +
      '<p><b>' + a.band.label + '</b>' + (a.known ? esc(exName) + '과의 끈 · ' + REL[a.relKey].short : '네 배우자궁과 세운으로 본 값') + '</p></div>';
    return part(6, '재회 가능성과<br>인연의 무게', '끈이 얼마나 붙어 있는지', [
      B(pct + '점', 'rose'), B(a.band.label, 'amber'), B(a.known ? REL[a.relKey].short : '반쪽 계산')
    ], body.join('') + verdict);
  }

  /* ── 파트 7 ── */
  function part7(a, myName) {
    var miss = a.my.counts.missing[0] || a.my.counts.weakest;
    var S = MY[M.STEMS[a.myStem]];
    var body = [];
    body.push(P('<b>아가야, 이제 할미 말을 들어라.</b> 네가 지금 제일 힘든 건 그 사람이 없어서가 아니다. 밤에 혼자 남는 그 시간이 힘든 거다. ' +
      '그 시간에는 아무 일도 하지 마라. 사람은 밤에 결론을 내리고, 아침에 후회한다.'));
    body.push(P('그래서 세 가지만 정해라. <b>첫째</b>, 자정이 넘으면 폰을 손에서 놓아라. 그 사람의 흔적을 뒤지는 시간은 네 상처를 다시 여는 시간이다. ' +
      '<b>둘째</b>, 그 사람의 물건은 버리지 말고 상자에 넣어라. 버리면 미련이 남고, 상자에 넣으면 자리가 생긴다. ' +
      '<b>셋째</b>, 한 달에 하루는 그 사람을 생각하지 않는 날로 정해라. 그 하루가 늘어나면 네가 산다.'));
    body.push(P('기다림은 가만히 있는 게 아니다. 기다리는 동안 네 몸을 만들어라. 밥을 먹고, 걷고, 잠을 자라. ' +
      '그 사람이 돌아왔을 때 네가 무너져 있으면, 그 사람은 미안해할 뿐 다시 사랑하지는 않는다. ' +
      '네가 서 있으면 그 사람이 기댈 자리가 생긴다. 그게 재회의 실제 조건이다.'));
    body.push(H5(EL[miss].gaewoon.length ? '네게 ' + miss + '의 기운을 채우는 법' : '기를 채우는 법') +
      LIST(EL[miss].gaewoon));
    body.push(P('마지막으로. ' + S.want + ' 이 글을 다 읽고도 마음이 안 풀리면, 그건 사주가 아니라 네가 아직 준비가 안 된 거다. ' +
      '그때는 억지로 결론 내지 마라. 때가 오면 네가 알게 된다. 할미는 늘 여기 있다.'));
    body.push(GQ('“사람은 잊으라고 해서 잊히는 게 아니다. 다른 게 채워져야 잊힌다.”', '白雲堂 할미'));
    body.push('<p class="sign">白雲堂 · 할미의 손끝에서</p>');
    return part(7, '할머니의 재회 비책 ·<br>마음 다스리는 법', '기다림을 견디게 하는 세 가지', [
      B('밤의 세 가지 약속', 'rose'), B('채울 기운 · ' + miss, 'amber')
    ], body.join(''));
  }

  function paidHtml(a, myName, exName) {
    return [
      part1(a, myName, exName),
      part2(a, myName, exName),
      part3(a, myName, exName),
      part4(a, myName, exName),
      part5(a, myName, exName),
      part6(a, exName),
      part7(a, myName, exName)
    ].join('');
  }

  /* 잠금 상태 — 앞 문단은 읽히고, 달·날짜·핵심 한 단어만 가린다 */
  function teaserSec(num, title, body, more) {
    return '<section class="teaser-sec">' +
      '<header class="teaser-sec__head"><span class="teaser-sec__num">' + num + '</span>' +
        '<h4 class="teaser-sec__title">' + title + '</h4></header>' +
      '<div class="teaser-sec__body">' + body.map(function (t) { return P(t); }).join('') + '</div>' +
      '<p class="teaser-sec__more">' + more + '</p>' +
    '</section>';
  }

  function renderTeaser(a, myName, exName) {
    var S = MY[M.STEMS[a.myStem]];
    var R = REL[a.relKey];
    var best = a.timing.best[0];
    var r = best ? monthRange(best) : null;
    var body2;
    if (a.known) {
      body2 = [EX[M.STEMS[a.exStem]].read,
        '지금 그 사람은 ' + MK + '하는 중이다. 연락을 못 하는 이유는 셋이다. ' + MK + ', ' + MK + ', 그리고 ' + MK + '.'
      ];
    } else {
      body2 = [unknownExRead(a),
        '상대의 속은 사주로 보지 못한다. 다만 네 배우자궁 ' + M.BRANCHES[a.myBranch] + '(' + M.BRANCHES_KO[a.myBranch] + ')에 ' + MK + '가 아직 앉아 있다.'
      ];
    }
    $('#paidBody').innerHTML = [
      teaserSec('01', '두 사람의 인연과<br>끊어진 진짜 이유', [
        S.self,
        S.love,
        '그래서 끊어진 거다. 끊어진 건 사랑이 아니라 ' + MK + '이다. 두 일지의 자리가 ' + MK + '으로 얽혀 있기 때문이다.'
      ], '남은 네 문단 · 그 사람이 놓지 못한 이유'),

      teaserSec('02', '지금 그 사람의 속마음과<br>현재 상태', body2,
        '남은 네 문단 · 속을 읽는 세 가지 신호'),

      teaserSec('03', '먼저 연락할까,<br>기다려야 할까', [
        '먼저 연락할까, 기다릴까. 할미가 보기에는 ' + MK + '가 맞다. 다만 문을 여는 방식이 틀리면 그 문은 다시 닫히고, 이번엔 잠긴다.',
        '때는 ' + (best ? MKW : MK) + '이다. 그 달 ' + (r ? MKD + '에서 ' + MKD : MK) + ' 사이, 평일 낮에 보내라. 밤은 감정이 먼저 나간다.',
        '첫 연락은 안부 한 줄, 용건 한 줄, 질문 한 줄. 그 이상 쓰면 네 감정이 먼저 도착한다.'
      ], '남은 세 문단 · 하면 안 되는 것 세 가지')
    ].join('') +
      '<ul class="teaser-rest">' +
        '<li><b>04 · 연락이 닿고 다시 만나는 시기</b><span>잠김</span></li>' +
        '<li><b>05 · 재회 후 다시 어긋나지 않으려면</b><span>잠김</span></li>' +
        '<li><b>06 · 재회 가능성과 인연의 무게</b><span>잠김</span></li>' +
        '<li><b>07 · 할머니의 재회 비책</b><span>잠김</span></li>' +
      '</ul>';
  }

  /* ══════════════════════════════════════════
     8. 폼 · 상태
     ══════════════════════════════════════════ */
  var state = {
    myGender: '남', exGender: '여',
    myCal: 'solar', myLeap: false,
    exCal: 'solar',
    data: null, unlocked: false
  };

  /* ── 생년월일 숫자 입력 ─────────────────── */
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  var DATE_GROUPS = [['#myY', '#myM', '#myD'], ['#exY', '#exM', '#exD']];

  function initDateInputs() {
    DATE_GROUPS.forEach(function (group) {
      group.forEach(function (sel, idx) {
        var el = $(sel);
        if (!el) return;
        var max = idx === 0 ? 4 : 2;
        el.addEventListener('focus', function () { el.select(); });
        el.addEventListener('input', function () {
          var v = digits(el.value).slice(0, max);
          if (el.value !== v) el.value = v;
          if (v.length >= max && group[idx + 1]) $(group[idx + 1]).focus();
          el.classList.remove('is-bad');
          el.removeAttribute('aria-invalid');
          var err = idx === 0 ? $('#' + (group[0] === '#myY' ? 'errMyDate' : 'errExDate')) : null;
          if (err) { err.hidden = true; err.textContent = ''; }
          $('#formError').hidden = true;
        });
        el.addEventListener('blur', function () {
          var v = digits(el.value);
          if (idx > 0 && v.length === 1) el.value = '0' + v;
        });
      });
    });
  }

  function readDate(group) {
    var y = +digits($(group[0]).value);
    var m = +digits($(group[1]).value);
    var d = +digits($(group[2]).value);
    return { y: y, m: m, d: d };
  }

  function dateProblem(v, cal) {
    if (!v.y || !v.m || !v.d) return { msg: '생년월일을 모두 넣어라. 연·월·일 세 칸이다.', idx: !v.y ? 0 : (!v.m ? 1 : 2) };
    if (v.y < MIN_Y || v.y > MAX_Y) return { msg: MIN_Y + '년부터 ' + MAX_Y + '년까지 넣을 수 있다.', idx: 0 };
    if (v.m < 1 || v.m > 12) return { msg: '달은 1월부터 12월까지다. 두 자리로 넣어라.', idx: 1 };
    var dayMax = cal === 'lunar' ? 30 : new Date(v.y, v.m, 0).getDate();
    if (v.d < 1 || v.d > dayMax) {
      return { msg: cal === 'lunar' ? '음력은 1일부터 30일까지 넣을 수 있다.' : v.m + '월은 ' + dayMax + '일까지 있다.', idx: 2 };
    }
    return null;
  }

  function bindSeg(sel, attr, cb) {
    $$(sel).forEach(function (b) {
      b.addEventListener('click', function () {
        $$(sel).forEach(function (x) { x.classList.toggle('is-on', x === b); });
        cb(b.getAttribute(attr), b);
      });
    });
  }

  function initForm() {
    initDateInputs();

    bindSeg('[data-my-gender]', 'data-my-gender', function (v) { state.myGender = v; });
    bindSeg('[data-ex-gender]', 'data-ex-gender', function (v) { state.exGender = v; });
    bindSeg('[data-my-cal]', 'data-my-cal', function (v) {
      state.myCal = v; state.myLeap = false;
      var leap = $('#myLeapBtn');
      leap.disabled = v !== 'lunar';
      leap.classList.remove('is-on');
      $('#myDateHint').textContent = v === 'lunar'
        ? '음력으로 넣으면 한국천문연구원 기준으로 양력으로 바꿔 계산한다.'
        : '양력으로 계산한다.';
    });
    bindSeg('[data-ex-cal]', 'data-ex-cal', function (v) { state.exCal = v; });

    $('#myLeapBtn').addEventListener('click', function () {
      if (this.disabled) return;
      state.myLeap = !state.myLeap;
      this.classList.toggle('is-on', state.myLeap);
    });

    var exUnk = $('#exUnknown');
    exUnk.addEventListener('change', function () {
      var on = this.checked;
      $('#exDateField').hidden = on;
      $('#exCalField').hidden = on;
      exUnk.closest('.check').classList.toggle('is-on', on);
    });

    $('#reunionForm').addEventListener('submit', onSubmit);
    $('#reunionForm').addEventListener('input', function () { $('#formError').hidden = true; });
    $('#openPay').addEventListener('click', function () { $('#payModal').hidden = false; });
    $('#payAgree').addEventListener('change', function () {
      $('#payBtn').disabled = !this.checked;
    });
    $('#payBtn').addEventListener('click', function () {
      if (!state.data) return;
      unlock();
    });
    $$('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () { $('#payModal').hidden = true; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#payModal').hidden) $('#payModal').hidden = true;
    });
    $$('.seg--pay .seg__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.seg--pay .seg__btn').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        var hint = { kakao: '카카오톡으로 결제창이 열린다.', naver: '네이버페이로 결제창이 열린다.', toss: '토스 앱으로 결제창이 열린다.', card: '국내 모든 카드사로 결제할 수 있다.' };
        $('#payHint').textContent = hint[b.getAttribute('data-pay')];
      });
    });
    $$('[data-scroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    startTimer();
    initReveal();
  }

  function setError(msg, el) {
    var e = $('#formError');
    e.textContent = msg;
    e.hidden = false;
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /* 칸별 안내 — 제출을 막고 해당 입력칸에 붙인다 */
  function fieldError(errSel, msg, target) {
    var box = $(errSel);
    if (box) { box.textContent = msg; box.hidden = false; }
    if (target) {
      target.classList.add('is-bad');
      target.setAttribute('aria-invalid', 'true');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function clearFieldErrors() {
    ['#errMyName', '#errMyDate', '#errExName', '#errExDate', '#formError'].forEach(function (id) {
      var el = $(id);
      if (el) { el.hidden = true; el.textContent = ''; }
    });
    ['#myName', '#myY', '#myM', '#myD', '#exName', '#exY', '#exM', '#exD'].forEach(function (id) {
      var el = $(id);
      if (el) { el.classList.remove('is-bad'); el.removeAttribute('aria-invalid'); }
    });
  }

  function onSubmit(e) {
    if (e) e.preventDefault();
    clearFieldErrors();

    var myNameEl = $('#myName');
    var myName = (myNameEl.value || '').trim();
    if (!myName) { fieldError('#errMyName', '내 이름을 넣어라. 풀이에서 이 이름으로 부른다.', myNameEl); return; }

    var d1 = readDate(DATE_GROUPS[0]);
    var p1 = dateProblem(d1, state.myCal);
    if (p1) { fieldError('#errMyDate', p1.msg, $(DATE_GROUPS[0][p1.idx])); return; }

    var exNameEl = $('#exName');
    var exName = (exNameEl.value || '').trim();
    if (!exName) { fieldError('#errExName', '상대방 이름을 넣어라.', exNameEl); return; }

    var unknown = $('#exUnknown').checked;
    var d2 = null;
    if (!unknown) {
      d2 = readDate(DATE_GROUPS[1]);
      var p2 = dateProblem(d2, state.exCal);
      if (p2) {
        fieldError('#errExDate', '상대방 생년월일을 넣거나, ‘정확히 모름’을 체크해라. ' + p2.msg, $(DATE_GROUPS[1][p2.idx]));
        return;
      }
    }

    var tVal = $('#myT').value;
    var hour = tVal === '' ? null : +tVal;

    var my = M.buildChart({ y: d1.y, m: d1.m, d: d1.d, hour: hour, calendar: state.myCal, leap: state.myLeap });
    if (!my || my.error) {
      setError(my && my.error === 'lunar_invalid'
        ? '그 음력 날짜는 달력에 없다. 윤달 표시나 날짜를 다시 확인해 주세요.'
        : '계산할 수 없는 날짜다. 내 생년월일을 다시 확인해 주세요.', $('#myY'));
      return;
    }

    var ex = null;
    if (!unknown) {
      ex = M.buildChart({ y: d2.y, m: d2.m, d: d2.d, hour: null, calendar: state.exCal, leap: false });
      if (!ex || ex.error) {
        setError(ex && ex.error === 'lunar_invalid'
          ? '그 음력 날짜는 달력에 없다. 상대방 날짜를 다시 확인해 주세요.'
          : '계산할 수 없는 날짜다. 상대방 생년월일을 확인해 주세요.', $('#exY'));
        return;
      }
    }

    state.data = { my: my, ex: ex, myName: myName, exName: exName, myGender: state.myGender, exGender: state.exGender };
    state.worry = global.__bk_worry || '';
    /* 내 사주 프로필 — 이 기기에만 (localStorage) */
    if (global.BKProfile) {
      global.BKProfile.set({
        name: myName, gender: state.myGender, cal: state.myCal, leap: state.myLeap,
        y: d1.y, m: d1.m, d: d1.d, hour: hour
      });
    }
    if (global.BKStore) {
      state.recId = global.BKStore.save({
        product: 'reunion', title: '재회 비책', master: '연화 할머니',
        people: [
          { role: '나', name: myName, y: d1.y, m: d1.m, d: d1.d, hour: hour, cal: state.myCal, leap: state.myLeap, gender: state.myGender },
          { role: '상대', name: exName, y: ex ? ex.solar.y : null, m: ex ? ex.solar.m : null, d: ex ? ex.solar.d : null, hour: null, cal: state.exCal, leap: false, gender: state.exGender }
        ],
        unlocked: !!state.unlocked
      });
    }

    showLoading(function () {
      renderResult();
      $('#loading').hidden = true;
      var r = $('#result');
      r.style.display = '';
      r.hidden = false;
      r.scrollIntoView({ behavior: 'auto', block: 'start' });
      setTimeout(function () {
        var bar = $('.gauge__bar span');
        if (bar) bar.style.width = bar.getAttribute('data-w') + '%';
      }, 120);
    });
  }

  var LOAD_STEPS = [
    '두 사람의 생년월일을 절기 시각에 맞추는 중',
    '일간과 일지를 마주 세우는 중',
    '끊어진 끈과 남은 끈을 세는 중',
    '2027년 열두 달의 문을 여는 중',
    '할머니의 문장을 고르는 중'
  ];

  function showLoading(done) {
    var _ae = document.activeElement;
    if (_ae && (_ae.tagName === 'INPUT' || _ae.tagName === 'SELECT' || _ae.tagName === 'TEXTAREA')) { try { _ae.blur(); } catch (e) { } }
    var box = $('#loading');
    box.hidden = false;
    $$('main > section').forEach(function (s) {
      if (s.id !== 'loading') s.style.display = 'none';
    });
    window.scrollTo({ top: 0, behavior: 'auto' });

    var i = 0;
    var stepEl = $('#loadingStep');
    var timer = setInterval(function () {
      i = Math.min(i + 1, LOAD_STEPS.length - 1);
      stepEl.style.opacity = '0';
      setTimeout(function () {
        stepEl.textContent = LOAD_STEPS[i];
        stepEl.style.opacity = '1';
      }, 150);
    }, 640);

    setTimeout(function () {
      clearInterval(timer);
      done();
    }, 3200);
  }

  function renderResult() {
    var d = state.data;
    var a = analyze(d.my, d.ex);
    a.myName = d.myName;
    a.exName = d.exName;
    state.analysis = a;

    var title = '<b>' + esc(d.myName) + '</b> · <b>' + esc(d.exName) + '</b>의 재회 명식';
    $('#resultTitle').innerHTML = title;

    var JISI = ['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'];
    var myLine = '내 명식 ' + d.my.solar.y + '.' + pad(d.my.solar.m) + '.' + pad(d.my.solar.d) +
      (d.my.hasTime ? ' ' + JISI[d.my.pillars.hour.branch] : ' 시간 모름') +
      ' · ' + [d.my.pillars.year, d.my.pillars.month, d.my.pillars.day, d.my.pillars.hour]
        .filter(Boolean).map(function (p) { return ganji(p.stem, p.branch); }).join(' ');
    var exLine = d.ex
      ? esc(d.exName) + ' ' + d.ex.solar.y + '.' + pad(d.ex.solar.m) + '.' + pad(d.ex.solar.d) +
        ' · ' + [d.ex.pillars.year, d.ex.pillars.month, d.ex.pillars.day]
          .filter(Boolean).map(function (p) { return ganji(p.stem, p.branch); }).join(' ')
      : esc(d.exName) + ' 생년월일 미상';
    $('#resultMeta').innerHTML = '<span>' + esc(myLine) + '</span><br><span>' + exLine + '</span>' +
      (state.worry ? '<br><span class="rworry">고민 · ' + esc(state.worry) + '</span>' : '');

    renderFree(a, d.myName, d.exName);
    renderTeaser(a, d.myName, d.exName);

    $('#paidTitle').textContent = j(d.myName, 'a') + ', 여기서부터는 할머니의 본 이야기다';
    $('#paidSub').textContent = '끊어진 이유부터 다시 만나는 달까지, 일곱 자리를 하나하나 길게.';
    document.title = '백운당 · ' + d.myName + ' · ' + d.exName + ' 재회운';
  }

  function unlock() {
    if (state.unlocked) return;
    var d = state.data;
    var a = state.analysis;
    if (!d || !a) return;
    state.unlocked = true;
    $('#payModal').hidden = true;
    $('#paidBody').innerHTML = paidHtml(a, d.myName, d.exName);
    $('#paid').classList.add('is-open');
    $('#lock').classList.add('is-open');
    $('#paidDone').hidden = false;
    $('#sticky') && ($('#sticky').hidden = true);
    if (global.BKStore && state.recId) global.BKStore.update(state.recId, { unlocked: true });
    toast('재회 비책이 열렸습니다');
    setTimeout(function () {
      var first = $('#part-1');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 160);
  }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2200);
  }

  function startTimer() {
    var els = $$('.js-timer');
    if (!els.length) return;
    function msToMidnight() {
      var now = Date.now();
      var k = new Date(now + 9 * 3600 * 1000);
      var next = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + 1) - 9 * 3600 * 1000;
      return next - now;
    }
    var end = Date.now() + msToMidnight();
    (function tick() {
      var d = end - Date.now();
      if (d <= 0) { end = Date.now() + msToMidnight() + 1000; d = end - Date.now(); }
      var txt = pad(Math.floor(d / 3600000)) + ':' +
        pad(Math.floor(d % 3600000 / 60000)) + ':' +
        pad(Math.floor(d % 60000 / 1000));
      els.forEach(function (el) { el.textContent = txt; });
      setTimeout(tick, 1000);
    })();
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  }

  /* ── 시작 ─────────────────────────────── */
  function init() {
    buildToon();
    initForm();
    if (window.BKProfile) window.BKProfile.mountLoader();
    /* 보관함에서 ?r=<id> 로 다시 연 경우: 웹툰 인트로를 건너뛰고 바로 결과로 */
    var reopen = /([?&])r=/.test(location.search);
    if (reopen) {
      document.body.classList.remove('is-toon');
      var t = $('#toon');
      if (t) t.hidden = true;
    } else {
      openToon();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
