/* 오늘의 운세 — 무료 (백운 도사)
   오늘(KST)의 일진을 만세력으로 세우고, 내 일간·일지와 대조해 매일 달라지는 하루 풀이를 만든다. */
(function (global) {
  'use strict';

  var B = global.BKBank;
  function U() { return global.BKRead.util; }
  function e(s) { return U().esc(s); }
  function j(s, k) { return U().j(s, k); }

  var HOURS = [
    { b: 0, label: '자시', range: '23–01' }, { b: 1, label: '축시', range: '01–03' },
    { b: 2, label: '인시', range: '03–05' }, { b: 3, label: '묘시', range: '05–07' },
    { b: 4, label: '진시', range: '07–09' }, { b: 5, label: '사시', range: '09–11' },
    { b: 6, label: '오시', range: '11–13' }, { b: 7, label: '미시', range: '13–15' },
    { b: 8, label: '신시', range: '15–17' }, { b: 9, label: '유시', range: '17–19' },
    { b: 10, label: '술시', range: '19–21' }, { b: 11, label: '해시', range: '21–23' }
  ];

  var TG_LINE = {
    '비견': '내 기운이 그대로 서는 날', '겁재': '사람과 자리를 다투는 날',
    '식신': '먹고 웃고 편안한 날', '상관': '말이 앞서는 날',
    '편재': '바깥에서 돈이 도는 날', '정재': '들어올 것이 정해진 날',
    '편관': '압박이 오는 날', '정관': '자리가 바로 서는 날',
    '편인': '혼자 있고 싶은 날', '정인': '도움과 배움이 오는 날'
  };
  var TG_DO = {
    '비견': '내 일을 미루지 말고 먼저 시작하라.', '겁재': '돈을 빌려주거나 보증을 서지 마라.',
    '식신': '맛있는 것을 먹고 사람을 만나라. 기운이 붙는다.', '상관': '말을 삼켜라. 오늘 한마디가 사흘 간다.',
    '편재': '바깥일·영업·거래에 나서면 이득이 있다.', '정재': '청구하고 정산하라. 받을 것을 오늘 받아라.',
    '편관': '부딪히지 말고 비켜라. 오늘의 압박은 하루면 지나간다.', '정관': '윗사람·기관과의 일을 오늘 처리하라.',
    '편인': '혼자 생각을 정리하라. 결정은 내일 하라.', '정인': '배우고 물어라. 오늘 들은 말이 오래 남는다.'
  };

  function kstToday() {
    try {
      var s = new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' });
      var d = new Date(s);
      if (!isNaN(d.getTime())) return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
    } catch (err) { }
    var n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  }

  function todayGanji() {
    var t = kstToday();
    var idx = ((global.Manseryeok.jdn(t.y, t.m, t.d) + 49) % 60 + 60) % 60;
    return { y: t.y, m: t.m, d: t.d, stem: idx % 10, branch: idx % 12, index: idx };
  }

  function worryRead(worry) {
    var map = {
      '오늘 하루': '오늘 하루를 통째로 보자. 일진이 네 사주에 어떻게 앉는지부터.',
      '일·공부': '일과 공부가 걸린 하루로구나. 오늘 어느 시간에 머리가 서는지 짚어 주지.',
      '돈': '돈이 걸린 하루군. 오늘 들어오는 돈과 나가는 돈을 가려 보자.',
      '사람·연애': '사람이 걸린 하루로구나. 오늘의 말이 누구에게 어떻게 닿는지 보자.',
      '마음·건강': '마음이 무거운 날이군. 오늘은 무엇을 비워야 하는지 보자.',
      '': '오늘 하루를 보자. 일진부터 짚어 주지.'
    };
    return map[worry] || map[''];
  }

  function say(i, v) {
    var Uu = U();
    if (i === 0) return v.name ? e(v.name) + ', 오늘 하루도 네 이름으로 부르지.' : '';
    if (i === 1) {
      var ch = null;
      try { ch = global.BKRead.buildChartOf({ y: v.y, m: v.m, d: v.d, hour: v.hour, cal: v.cal, leap: v.leap }); } catch (err) { }
      if (!ch || ch.error) return '';
      var t = todayGanji();
      var tg = Uu.tenGod(ch.dayMaster.stem, t.stem);
      return '일간이 <b>' + Uu.STEMS[ch.dayMaster.stem] + ' ' + B.stems[ch.dayMaster.stem].ko + '</b>. 오늘 일진은 <b>' + Uu.STEMS[t.stem] + Uu.BRANCHES[t.branch] + '</b> — 네게 <b>' + tg + '</b>으로 오는 날이네.';
    }
    if (i === 2) return v.worry ? '‘' + e(v.worry) + '’ — 그 자리를 오늘에 비춰 보지.' : '';
    return '';
  }

  function analyse(ctx) {
    var Uu = U();
    var my = ctx.my, name = ctx.myName;
    var st = my.dayMaster.stem, br = my.dayMaster.branch;
    var t = todayGanji();
    var tg = Uu.tenGod(st, t.stem);
    var tgBranch = Uu.tenGod(st, Uu.BRANCH_MAIN_STEM[t.branch]);
    var rel = Uu.branchRel(br, t.branch);
    var myEl = my.dayMaster.element;

    /* 오늘의 기운 점수 */
    var score = 62;
    var tgScore = { '비견': 0, '겁재': -6, '식신': 8, '상관': 1, '편재': 5, '정재': 7, '편관': -7, '정관': 4, '편인': -1, '정인': 5 };
    score += tgScore[tg] || 0;
    score += rel.type === '합' ? 8 : rel.type === '삼합' ? 7 : rel.type === '충' ? -9 : rel.type === '형' ? -10 : rel.type === '원진' ? -6 : rel.type === '해' ? -3 : 0;
    if (my.counts.counts[Uu.STEM_ELEM[t.stem]] === 0) score -= 3;
    score = Uu.clamp(Math.round(score), 20, 96);
    var grade = score >= 78 ? '좋은 날' : score >= 64 ? '무난한 날' : score >= 50 ? '조심할 날' : '버텨야 할 날';
    var gkey = score >= 78 ? 'high' : score >= 64 ? 'mid' : 'low';

    /* 시간별 */
    var hoursHtml = HOURS.map(function (h) {
      var r = Uu.branchRel(br, h.b);
      var good = r.type === '합' || r.type === '삼합';
      var bad = r.type === '충' || r.type === '형' || r.type === '원진';
      var mark = good ? '좋음' : bad ? '주의' : '무난';
      return '<div class="hour-cell ' + (good ? 'is-good' : bad ? 'is-bad' : '') + '"><i>' + h.label + '</i><strong>' + h.range + '</strong><span>' + mark + '</span></div>';
    }).join('');
    var goodHours = HOURS.filter(function (h) { var r = Uu.branchRel(br, h.b); return r.type === '합' || r.type === '삼합'; });
    var badHours = HOURS.filter(function (h) { var r = Uu.branchRel(br, h.b); return r.type === '충' || r.type === '형' || r.type === '원진'; });

    /* 행운 — 나를 낳아 주는 기운 */
    var supportIdx = (Uu.ELEM_ORDER.indexOf(myEl) + 4) % 5;
    var supportEl = Uu.ELEM_ORDER[supportIdx];
    var luckyEl = my.counts.counts[supportEl] === 0 ? supportEl : Uu.lacking(my, 1)[0];
    var le = B.elem[luckyEl];

    var dateStr = t.y + '년 ' + t.m + '월 ' + t.d + '일';
    var gz = Uu.STEMS[t.stem] + Uu.BRANCHES[t.branch];

    var line;
    if (rel.type === '충') line = '오늘은 <b>부딪히는 날</b>이네.<br>한 발 물러서면 하루가 지나간다.';
    else if (rel.type === '형') line = '오늘은 <b>말이 날카로워지는 날</b>.<br>한마디를 삼키면 관계가 남는다.';
    else if (rel.type === '합' || rel.type === '삼합') line = '오늘은 <b>사람이 붙는 날</b>이네.<br>미뤄 둔 연락을 오늘 하게.';
    else if (tg === '정재' || tg === '편재') line = '오늘은 <b>돈이 도는 날</b>이네.<br>받을 것을 오늘 받고, 줄 것은 미뤄라.';
    else if (tg === '식신') line = '오늘은 <b>먹고 웃는 날</b>이네.<br>몸을 편히 하면 기운이 붙는다.';
    else if (tg === '정관' || tg === '편관') line = '오늘은 <b>자리와 책임이 오는 날</b>.<br>윗사람 앞에서 실수하지 마라.';
    else line = '오늘은 <b>평범한 날</b>이네.<br>평범한 날에 한 일이 쌓여 한 해가 된다.';

    var freeHtml =
      '<div class="blk"><p class="blk__t">오늘의 일진</p>' +
      '<div class="daily-ganji"><span class="daily-ganji__big">' + gz + '</span>' +
      '<span class="daily-ganji__txt"><b>' + dateStr + '</b><br>' + Uu.STEMS[t.stem] + ' ' + B.stems[t.stem].ko + ' · ' + Uu.BRANCHES[t.branch] + ' ' + B.branches[t.branch].ko + '<br>내 일간에 <b>' + tg + '</b>으로 온다</span></div></div>' +

      '<div class="blk"><p class="blk__t">네가 물은 것</p><p>' + worryRead(ctx.worry) + '</p></div>' +

      '<div class="blk"><p class="blk__t">오늘의 한 줄</p>' +
      '<p>' + TG_LINE[tg] + '. ' + (rel.type === 'none' ? '내 일지와는 크게 부딪히지 않는다.' : '내 일지 ' + Uu.BRANCHES[br] + '와 오늘 ' + Uu.BRANCHES[t.branch] + '가 <b>' + rel.label + '</b>으로 만난다.') + '</p>' +
      '<p>' + (score >= 64 ? '오늘은 <b>밀어도 되는 날</b>이다. 미뤄 둔 일 하나를 오늘 끝내라.' : '오늘은 <b>버티는 날</b>이다. 새 일을 벌이지 말고 이미 벌인 것을 지켜라.') + '</p></div>' +

      '<div class="blk"><p class="blk__t">할 일과 피할 일</p>' +
      '<p><b>' + TG_DO[tg] + '</b></p>' +
      '<p>' + (rel.type === '충' || rel.type === '형' ? '오늘은 <b>' + Uu.BRANCHES[t.branch] + '</b>의 기운이 내 일지를 건드린다. 큰 결정·계약·고백은 내일로 미뤄라.' : '큰 결정을 내려도 되는 날이다. 다만 ' + (badHours.length ? Uu.BRANCHES[t.branch] + ' 기운이 세지는 ' + badHours.map(function (h) { return h.label; }).join('·') + '은 피하라.' : '늦은 밤의 결정은 피하라.')) + '</p></div>' +

      '<div class="blk"><p class="blk__t">시간별 기운</p>' + '<div class="hour-grid">' + hoursHtml + '</div>' +
      '<p class="muted">내 일지 ' + Uu.BRANCHES[br] + '와 각 시진의 지지가 만나는 자리다. ' + (goodHours.length ? '좋은 시간 — ' + goodHours.map(function (h) { return h.label + '(' + h.range + ')'; }).join(', ') : '특별히 좋은 시간은 없다') + (badHours.length ? ' · 주의할 시간 — ' + badHours.map(function (h) { return h.label + '(' + h.range + ')'; }).join(', ') : '') + '</p></div>' +

      '<div class="blk"><p class="blk__t">오늘의 행운</p>' +
      '<div class="luck-row">' +
      '<div class="luck-cell"><i>색</i><b><span class="swatch" style="background:' + le.colorHex + '"></span>' + le.color + '</b></div>' +
      '<div class="luck-cell"><i>방향</i><b>' + le.dir + '</b></div>' +
      '<div class="luck-cell"><i>숫자</i><b>' + le.numbers + '</b></div>' +
      '</div>' +
      '<p class="muted">' + e(name) + '의 부족한 <b>' + luckyEl + '</b> 기운을 오늘 채우면 하루가 덜 무겁다. ' + le.need + ' 쪽으로 한 가지를 해 보라.</p></div>' +

      '<div class="blk"><p class="blk__t">내일은</p><p>오늘의 일진은 자정에 넘어간다. 내일 아침에 다시 열면 그날의 일진으로 새로 짚어 준다. 명식은 보관함에 남아 있으니 이름만 다시 넣으면 된다.</p></div>';

    var meta = '<span><b>' + e(name) + '</b> ' + my.solar.y + '.' + Uu.pad(my.solar.m) + '.' + Uu.pad(my.solar.d) +
      (my.hasTime ? ' ' + Uu.jisiOf(my) : ' 시간 모름') + ' · ' + Uu.pillarsLine(my) + '</span>';

    return {
      score: score,
      grade: { key: gkey, label: grade },
      badge: dateStr + ' · 무료',
      who: e(name),
      verdictLine: line,
      nums: [
        { k: '일진', v: gz, gold: true },
        { k: '내게 오는 기운', v: tg },
        { k: '일지', v: rel.type === 'none' ? '무관' : rel.label }
      ],
      title: '<b>' + e(name) + '</b>의 ' + dateStr + ' 운세',
      meta: meta,
      freeHtml: freeHtml,
      parts: [],
      paidTitle: '',
      paidSub: ''
    };
  }

  global.BK_PRODUCT = {
    id: 'daily',
    title: '오늘의 운세',
    master: '백운 도사',
    kind: '日',
    people: 1,
    price: 0,
    listPrice: 0,
    loadSteps: [
      '오늘의 일진을 세우는 중',
      '내 일간과 마주 세우는 중',
      '열두 시진을 펴는 중'
    ],
    analyse: analyse,
    say: say
  };
})(window);
