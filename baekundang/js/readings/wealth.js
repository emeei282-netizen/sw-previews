/* 재물·사업운 — 현묵 거사
   정재·편재·식상·비겁·관성과 2027 정미년 세운·월운을 실제로 세어 점수(25~95)와 일곱 자리를 만든다. */
(function (global) {
  'use strict';

  var B = global.BKBank;
  function U() { return global.BKRead.util; }
  function e(s) { return U().esc(s); }
  function j(s, k) { return U().j(s, k); }

  var BANDS = [
    { min: 84, key: 'high', label: '큰 그릇' },
    { min: 72, key: 'high', label: '돈이 붙는 그릇' },
    { min: 60, key: 'mid', label: '벌 만큼 버는 그릇' },
    { min: 48, key: 'mid', label: '관리를 배워야 할 그릇' },
    { min: 0, key: 'low', label: '새는 그릇' }
  ];

  var MONTH_NOTE = {
    '정재': '들어오는 돈이 정해져 있는 달',
    '편재': '바깥에서 크게 들어오는 달',
    '식신': '만들어서 버는 달',
    '상관': '기술과 입으로 버는 달',
    '비견': '나눠 쓸 일이 생기는 달',
    '겁재': '새는 달',
    '정관': '자리에서 돈이 나오는 달',
    '편관': '압박 속에서 버는 달',
    '정인': '도움과 지원이 들어오는 달',
    '편인': '뜻밖의 곳에서 들어오는 달'
  };

  function worryRead(worry, ctx) {
    var map = {
      '재물·돈': '돈부터 보자고 했네. 이 사주는 <b>버는 힘</b>과 <b>지키는 힘</b>이 따로 논다. 그 둘의 간격을 먼저 메우는 것이 올해의 일이네.',
      '일·사업·이직': '일과 판을 묻는구나. 사업은 <b>재성</b>과 <b>관성</b>이 만나는 자리에서 열리네. 지금 그 자리에 서 있는지부터 보겠네.',
      '빚·지출': '나가는 돈이 문제라니, 그게 가장 급한 화급이지. 새는 구멍은 대개 <b>비겁</b>과 <b>충</b>에서 나오네. 어디서 새는지 짚어 주겠네.',
      '투자': '투자를 묻는구나. 이 사주에 투자는 <b>편재</b>의 자리라 크게 벌고 크게 잃는 쪽이네. 언제 들어가고 언제 빠져야 하는지만 알면 되네.',
      '월급·부업': '월급과 부업 사이에서 고민이군. 정재는 <b>꾸준한 쪽</b>, 편재는 <b>벌이는 쪽</b>이라 두 길이 같이 갈 수 있는지 보겠네.',
      '': '무엇이 궁금한지 적지 않았구나. 돈의 그릇부터 순서대로 짚어 주겠네.'
    };
    return map[worry] || map[''];
  }

  function moneyStars(chart) {
    var Uu = U(), g = Uu.godCount(chart);
    return {
      jeong: g['정재'] || 0, pyeon: g['편재'] || 0,
      sik: g['식신'] || 0, sang: g['상관'] || 0,
      bi: g['비견'] || 0, gub: g['겁재'] || 0,
      jeonggwan: g['정관'] || 0, pyeongwan: g['편관'] || 0,
      in1: g['정인'] || 0, in2: g['편인'] || 0
    };
  }

  function starPositions(chart, list) {
    var Uu = U(), out = [];
    var label = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    Uu.pillarList(chart).forEach(function (k) {
      var p = chart.pillars[k];
      var sg = Uu.tenGod(chart.dayMaster.stem, p.stem);
      var bg = Uu.tenGod(chart.dayMaster.stem, Uu.BRANCH_MAIN_STEM[p.branch]);
      if (list.indexOf(sg) >= 0) out.push({ god: sg, pos: label[k], where: Uu.STEMS[p.stem] + ' ' + Uu.STEMS_KO[p.stem] });
      if (list.indexOf(bg) >= 0) out.push({ god: bg, pos: label[k], where: Uu.BRANCHES[p.branch] + ' ' + Uu.BRANCHES_KO[p.branch] });
    });
    return out;
  }

  function say(i, v) {
    var Uu = U();
    if (i === 0) return v.name ? e(v.name) + ', 그 이름으로 부르겠네. 장부에 이름을 적어 두지.' : '';
    if (i === 1) {
      var ch = null;
      try { ch = global.BKRead.buildChartOf({ y: v.y, m: v.m, d: v.d, hour: v.hour, cal: v.cal, leap: v.leap }); } catch (err) { }
      if (!ch || ch.error) return '';
      var m = moneyStars(ch);
      var total = m.jeong + m.pyeon;
      return '일간은 <b>' + Uu.STEMS[ch.dayMaster.stem] + ' ' + B.stems[ch.dayMaster.stem].ko + '</b>. ' +
        (total >= 2 ? '재성이 ' + total + '글자 — 돈을 다룰 그릇은 타고났네.' : total === 1 ? '재성이 한 글자 — 버는 힘은 있으나 굵지는 않네.' : '재성이 드러나지 않았네. 돈은 재주와 사람을 통해 들어오는 팔자지.');
    }
    if (i === 2) return v.worry ? '‘' + e(v.worry) + '’ — 그 자리부터 보겠네.' : '';
    return '';
  }

  function analyse(ctx) {
    var Uu = U();
    var my = ctx.my, name = ctx.myName;
    var st = my.dayMaster.stem, br = my.dayMaster.branch;
    var m = moneyStars(my);
    var jae = m.jeong + m.pyeon;
    var sik = m.sik + m.sang;
    var bi = m.bi + m.gub;
    var gwan = m.jeonggwan + m.pyeongwan;
    var inS = m.in1 + m.in2;
    var sinGang = bi + inS >= 3;
    var sw = Uu.saewoonOf(2027);
    var swGod = Uu.tenGod(st, sw.stem);
    var swBranchGod = Uu.tenGod(st, Uu.BRANCH_MAIN_STEM[sw.branch]);
    var swIsJae = swGod === '정재' || swGod === '편재';
    var swIsSik = swGod === '식신' || swGod === '상관';
    var months = Uu.monthsOf(my, 2027);

    var score = 50;
    score += Math.min(18, m.jeong * 6 + m.pyeon * 5);
    score += Math.min(12, m.sik * 4 + m.sang * 3);
    score -= Math.min(12, m.gub * 5 + m.bi * 2);
    score += Math.min(6, gwan * 2);
    score += swIsJae ? 6 : swIsSik ? 4 : 0;
    if (swGod === '겁재' || swGod === '비견') score -= 5;
    score += sinGang && jae > 0 ? 5 : (sinGang ? 1 : -3);
    score = Uu.clamp(Math.round(score), 25, 95);
    var band = Uu.bandOf(score, BANDS);

    var goodMonths = months.slice().sort(function (a, b) { return b.money - a.money || b.score - a.score; }).slice(0, 3);
    var leakMonths = months.filter(function (mo) {
      return mo.tenGod === '겁재' || mo.relations.some(function (r) { return r.type === '충' || r.type === '형'; });
    }).slice(0, 3);
    if (!leakMonths.length) leakMonths = months.slice().sort(function (a, b) { return a.money - b.money; }).slice(0, 2);

    var jaePos = starPositions(my, ['정재', '편재']);
    var sikPos = starPositions(my, ['식신', '상관']);
    var biPos = starPositions(my, ['비견', '겁재']);

    var chartHtml = Uu.chartTable(my, '나 · ' + e(name), Uu.birthLine({ y: my.solar.y, m: my.solar.m, d: my.solar.d, hour: my.hasTime ? my.hour : null }) + ' · ' + Uu.pillarsLine(my));

    var verdictLine;
    if (jae >= 3) verdictLine = '재성이 <b>세 글자</b> 넘게 드러났다.<br>돈이 보이는 팔자다. 지키는 법만 배우면 된다.';
    else if (jae === 2) verdictLine = '재성이 두 자리에 앉았다.<br>버는 힘과 쓰는 힘이 반반이다.';
    else if (jae === 1) verdictLine = '재성이 한 글자, <b>한 줄기</b>로 들어온다.<br>그 줄을 굵게 만드는 것이 일이다.';
    else verdictLine = '재성이 드러나지 않았다.<br>돈은 <b>재주와 사람</b>을 통해 들어오는 팔자다.';

    var freeHtml =
      '<div class="blk"><p class="blk__t">네가 물은 것</p><p>' + worryRead(ctx.worry) + '</p></div>' +
      '<div class="blk"><p class="blk__t">돈의 명식</p>' + chartHtml + Uu.ohaengBars(my) + '</div>' +
      '<div class="blk"><p class="blk__t">타고난 돈그릇</p>' +
      '<p>일간은 <b>' + Uu.STEMS[st] + ' ' + B.stems[st].ko + '</b> — ' + B.stems[st].img + '. ' + B.stems[st].money + '</p>' +
      '<p>재성은 <b>' + m.jeong + '정재 · ' + m.pyeon + '편재</b>, 재성을 낳는 식상은 <b>' + m.sik + '식신 · ' + m.sang + '상관</b>, 재성을 나눠 갖는 비겁은 <b>' + bi + '글자</b>다. ' +
      (jae >= 2 ? '재성이 여럿이라 돈이 드나드는 길이 여러 갈래다. 한 갈래만 굵어도 먹고산다.' : jae === 1 ? '길은 하나다. 그 하나를 굵게 만드는 데 집중해야 한다.' : '재성이 없어도 식상이 있으면 재주로 번다. ' + (sik ? '이 사주는 그쪽이다.' : '다만 식상도 약해, 사람을 통해 들어오는 돈에 기대야 한다.')) + '</p>' +
      '<p class="muted">2027 정미년 세운은 <b>' + swGod + '</b>. ' + (swIsJae ? '재성이 들어오는 해라 돈의 문이 열린다.' : swIsSik ? '식상이 들어오는 해라 벌이가 늘어난다.' : swGod === '겁재' ? '겁재가 들어오는 해라 나눠 쓸 일이 많다.' : '재물보다 다른 일이 먼저 오는 해다.') + '</p>' +
      '</div>';

    var parts = [];

    parts.push({
      n: '01', title: '타고난 돈그릇', sub: '재성이 어디에 앉아 있는가',
      badges: [{ t: '정재 ' + m.jeong }, { t: '편재 ' + m.pyeon, k: 'gold' }],
      teaser: '이 사주의 재성은 <b class="mask">●</b>에 앉아 있다. 재물이 들어오는 문이 <b class="mask">●</b>쪽이라, 그 방향으로 일을 벌여야 돈이 붙는다.',
      body:
        '<p>재물은 사주에서 <b>재성</b>이 맡는다. 정재는 정해진 돈, 편재는 바깥에서 크게 도는 돈이다. ' + e(name) + '의 원국에는 정재 <b>' + m.jeong + '</b>, 편재 <b>' + m.pyeon + '</b>이 있다.</p>' +
        (jaePos.length
          ? '<ul>' + jaePos.map(function (p) { return '<li><b>' + p.pos + '</b> ' + p.where + ' — ' + p.god + '. ' + (p.god === '정재' ? '이 자리에서 돈이 꾸준히 들어온다.' : '이 자리에서 한 번에 큰돈이 든다.') + '</li>'; }).join('') + '</ul>'
          : '<p>재성이 천간·지지에 드러나지 않았다. 이런 사주는 돈이 <b>재주·기술·사람</b>을 거쳐 들어온다. 돈 그릇이 없는 것이 아니라, 그릇에 담기는 방식이 다른 것이다.</p>') +
        '<p>' + (sinGang
          ? '비겁과 인성이 두터워 <b>일간이 강한 사주</b>다. 강한 사람은 재물을 감당할 힘이 있다. 큰돈이 들어와도 배기지 않는다. 다만 강한 만큼 돈을 함부로 쓴다.'
          : '일간이 약한 편이라 <b>큰 재물을 혼자 감당하기 어렵다</b>. 사람을 두고 같이 벌거나, 한 번에 큰돈보다 여러 번 작은 돈을 받는 구조가 맞다.') + '</p>' +
        '<p>돈그릇의 크기는 재성의 수보다 <b>재성을 지키는 힘</b>이 정한다. 이 사주의 지키는 힘은 ' + (gwan ? '관성 ' + gwan + '글자' : '아직 약하다') + ' — ' + (gwan ? '일이 커질수록 돈이 남는다.' : '돈이 들어와도 새는 구멍부터 막아야 한다.') + '</p>'
    });

    parts.push({
      n: '02', title: '돈이 들어오는 방식', sub: '정재인가, 편재인가, 식상인가',
      badges: [{ t: '식상 ' + sik }, { t: '관성 ' + gwan }],
      teaser: '이 사주의 돈은 <b class="mask">●</b>로 들어온다. <b class="mask">●</b>을 키우면 들어오는 돈이 굵어지고, <b class="mask">●</b>을 놓치면 들어와도 남지 않는다.',
      body:
        (m.jeong > m.pyeon
          ? '<p><b>정재가 더 센 사주</b>다. 월급, 계약금, 정해진 매출처럼 <b>예측되는 돈</b>이 맞다. 크게 한 번에 버는 판보다, 매달 같은 자리에서 꾸준히 받는 구조에서 강하다. 투기·단타는 이 사주에 맞지 않는다.</p>'
          : m.pyeon > m.jeong
            ? '<p><b>편재가 더 센 사주</b>다. 판이 커지고 사람이 많이 오갈 때 돈이 든다. 사업·영업·중개처럼 <b>바깥을 상대하는 일</b>에서 강하다. 다만 들어온 돈을 붙여 두는 힘이 약하니, 들어올 때 절반을 떼어 놓아야 한다.</p>'
            : m.jeong + m.pyeon === 0
              ? '<p>재성이 없으니 <b>식상</b>이 돈의 통로다. 식신 <b>' + m.sik + '</b>, 상관 <b>' + m.sang + '</b>. 내가 만들어 내놓는 것 — 기술, 글, 디자인, 강의, 손끝의 일 — 이 곧 돈이다. 재주를 게을리하면 돈이 끊긴다.</p>'
              : '<p>정재와 편재가 반반이다. <b>정해진 돈과 벌이는 돈</b>이 같이 들어오는 구조. 한쪽이 막히면 다른 쪽이 받쳐 준다. 안정적인 본업에 작은 판을 하나 얹는 방식이 가장 잘 맞는다.</p>') +
        (sik ? '<p>식상이 <b>' + sik + '글자</b> 있다. ' + sikPos.slice(0, 2).map(function (p) { return p.pos + ' ' + p.god; }).join(', ') + ' — 여기서 재주가 나온다. 이 재주를 돈으로 바꾸는 통로를 하나만 뚫어 두면 평생 굶지 않는다.</p>' : '<p>식상이 약하다. 스스로 만들어 내놓기보다, <b>이미 있는 것을 잘 다루는 쪽</b>이 맞다. 남의 재주를 관리하고 굴리는 자리.</p>') +
        '<blockquote>“돈은 벌어서 모으는 것이 아니라, 들어오는 길을 하나 뚫어 두는 것이네.”<span>— 현묵 거사</span></blockquote>'
    });

    parts.push({
      n: '03', title: '새는 구멍', sub: '돈이 어디로 빠져나가는가',
      badges: [{ t: '비겁 ' + bi, k: bi >= 2 ? 'bad' : '' }, { t: '관성 ' + gwan }],
      teaser: '이 사주에서 돈은 <b class="mask">●</b>로 샌다. 가장 크게 새는 자리는 <b class="mask">●</b>이고, 그 구멍은 <b class="mask">●</b>에 열린다.',
      body:
        (bi >= 3
          ? '<p><b>비겁이 ' + bi + '글자</b> — 이 사주는 나눠 쓰는 힘이 지나치게 세다. 돈이 들어오면 먼저 나눌 일이 생긴다. 보증, 공동 투자, 가족·친구 문제로 나가는 돈이 반복된다.</p>'
          : bi === 2
            ? '<p>비겁이 두 글자. 크게 새지는 않지만, <b>사람 때문에 나가는 돈</b>이 있다. 밥값·경조사·선물로 조금씩 빠진다. 한 달에 한 번은 그 합계를 세어 보아야 한다.</p>'
            : '<p>비겁이 적어 남에게 빼앗기는 돈은 적다. 대신 <b>충·형</b>이 오는 달에 일시적으로 크게 나간다. 그 달만 조심하면 된다.</p>') +
        (biPos.length ? '<ul>' + biPos.slice(0, 3).map(function (p) { return '<li><b>' + p.pos + '</b> ' + p.where + ' — ' + p.god + '. ' + (p.god === '겁재' ? '이 자리에서 돈이 새어 나간다.' : '이 자리에서 나눠 쓸 일이 생긴다.') + '</li>'; }).join('') + '</ul>' : '') +
        '<p>또 하나의 구멍은 <b>충</b>이다. 충이 오는 달에는 예정에 없던 지출이 생긴다. 수리비, 병원비, 보증금, 갑작스러운 이사. ' + (leakMonths.length ? '2027년에는 <b>' + leakMonths.map(function (x) { return Uu.monthName(x.m); }).join('·') + '</b>에 그런 달이 온다.' : '2027년에는 그런 달이 크지 않다.') + '</p>' +
        '<p>새는 구멍을 막는 방법은 하나다. <b>들어온 날 바로 떼어 놓는 것</b>. ' + (m.pyeon > m.jeong ? '편재가 센 사주라 특히 그렇다. 통장을 둘로 나누어, 들어오면 3할을 손대지 못하는 곳으로 옮겨라.' : '정재가 센 사주라 자동이체로 고정 저축을 걸어 두면 새지 않는다.') + '</p>'
    });

    parts.push({
      n: '04', title: '2027 정미년 재물 흐름', sub: '정미년의 丁과 未가 내 사주에 하는 일',
      badges: [{ t: '세운 ' + swGod, k: 'gold' }, { t: '지지 ' + swBranchGod }],
      teaser: '2027년은 재물에 <b class="mask">●</b>한 해다. 상반기에는 <b class="mask">●</b>가 들어오고, 하반기에는 <b class="mask">●</b>를 조심해야 한다.',
      body:
        '<p>2027년은 <b>丁未</b>년. 丁은 ' + e(name) + '의 일간에게 <b>' + swGod + '</b>, 未의 본기는 <b>' + swBranchGod + '</b>이다.</p>' +
        '<p>' + (swIsJae
          ? '재성이 드는 해다. 돈의 문이 열리고, 벌이가 늘어난다. 다만 재성이 들어오는 해는 <b>지출도 같이 는다</b>. 들어온 만큼 나가는 것이 이 해의 법칙이다.'
          : swIsSik
            ? '식상이 드는 해다. 내 재주가 돈으로 바뀌는 해 — 새 일, 새 거래처, 새 기술이 곧 매출이 된다. 만들어 내놓는 일을 미루면 해가 그냥 간다.'
            : swGod === '겁재' || swGod === '비견'
              ? '비겁이 드는 해다. 돈이 들어와도 나눠 쓸 일이 먼저 생긴다. 공동 투자·보증·큰 선물은 이 해에 하지 않는 것이 좋다.'
              : swGod === '정관' || swGod === '편관'
                ? '관성이 드는 해다. 돈이 <b>자리</b>를 통해 들어온다. 승진·계약·직함이 곧 재물이 된다. 대신 책임이 늘고 몸이 상한다.'
                : '인성이 드는 해다. 재물은 크게 늘지 않지만 <b>기반</b>이 다져진다. 배움·자격·문서가 다음 해의 돈을 만든다.') + '</p>' +
        '<p>지지 未는 ' + (function () {
          var rels = Uu.relationsWith(my, sw.branch);
          if (!rels.length) return '내 원국의 어느 지지와도 크게 얽히지 않는다. 조용한 해다.';
          return rels.map(function (r) {
            var pos = { year: '연주', month: '월주', day: '일주', hour: '시주' }[r.pillar];
            return pos + ' ' + Uu.BRANCHES[r.branch] + '와 <b>' + r.label + '</b>';
          }).join(', ') + '로 얽힌다.';
        })() + '</p>' +
        '<p>' + (swIsJae || swIsSik ? '이 해의 재물은 <b>상반기</b>에 잡아야 한다. 하반기로 갈수록 지출이 커진다.' : '이 해에는 큰돈을 만들기보다 <b>구멍을 막고 자리를 다지는</b> 쪽이 이득이다.') + '</p>'
    });

    var tableRows = months.map(function (mo) {
      var isGood = goodMonths.some(function (g2) { return g2.month === mo.month; });
      var isBad = leakMonths.some(function (g2) { return g2.month === mo.month; });
      return '<tr><td class="mn">' + Uu.monthName(mo.month) + '</td><td>' + mo.tenGod + '</td><td class="' + (isGood ? 'good' : isBad ? 'bad' : '') + '">' + (isGood ? '돈이 붙는 달' : isBad ? '새는 달' : MONTH_NOTE[mo.tenGod] || '무난') + '</td></tr>';
    }).join('');

    parts.push({
      n: '05', title: '돈이 붙는 달 · 새는 달', sub: '2027년 열두 달을 하나씩',
      badges: goodMonths.map(function (g2) { return { t: Uu.monthName(g2.month) + ' 돈', k: 'gold' }; }).concat(leakMonths.map(function (g2) { return { t: Uu.monthName(g2.month) + ' 주의', k: 'bad' }; })),
      teaser: '2027년에 돈이 붙는 달은 <b class="mask">●월·●월</b>, 새는 달은 <b class="mask">●월</b>이다. 그 달에 무엇을 해야 하는지는 아래 표에 다 적었다.',
      body:
        '<p>절기 기준으로 2027년 열두 달의 월건을 세우고, 각 달이 내 일간에 어떤 십신으로 오는지 보았다.</p>' +
        '<table><tr><th>달</th><th>월건</th><th>재물의 결</th></tr>' + tableRows + '</table>' +
        '<p><b>돈이 붙는 달 — ' + goodMonths.map(function (x) { return Uu.monthName(x.month); }).join(' · ') + '</b>. 이 달에 계약·청구·판매를 몰아라. 같은 일도 이 달에 하면 값이 붙는다.</p>' +
        '<p><b>새는 달 — ' + leakMonths.map(function (x) { return Uu.monthName(x.month); }).join(' · ') + '</b>. 이 달에는 큰 지출을 미루고, 보증·대출·공동투자를 피하라. 예정에 없던 돈이 나간다.</p>' +
        '<p class="muted">표의 십신은 그 달 월건 천간이 내 일간에 오는 자리다. 재성(정재·편재)과 식상(식신·상관)이 오는 달이 벌이에 유리하고, 비겁(비견·겁재)이 오는 달은 나눠 쓸 일이 생긴다.</p>'
    });

    parts.push({
      n: '06', title: '일과 사업', sub: '관성과 식상이 만드는 자리',
      badges: [{ t: '관성 ' + gwan }, { t: '인성 ' + inS }],
      teaser: '이 사주는 <b class="mask">●</b> 쪽 일에서 돈이 커진다. <b class="mask">●</b>은 피하는 것이 좋다. 그 이유는 원국의 <b class="mask">●</b>에 있다.',
      body:
        '<p>관성은 <b>' + gwan + '글자</b>, 인성은 <b>' + inS + '글자</b>. ' +
        (gwan >= 2 ? '관성이 두터워 조직·직함·책임이 있는 자리에서 돈이 나온다. 혼자 벌이기보다 <b>이름이 걸린 자리</b>를 잡아야 한다.' : gwan === 1 ? '관성이 하나라 직함은 크지 않다. 대신 그 하나를 오래 지키면 돈이 된다.' : '관성이 약해 조직에 묶이는 일은 맞지 않다. <b>내 이름을 걸고 하는 일</b>이 맞다.') + '</p>' +
        '<p>사업을 하려면 재성과 식상이 함께 있어야 한다. 이 사주는 ' + (sik && jae ? '<b>재성과 식상이 모두 있다</b> — 만들어서 파는 구조가 된다. 물건이든 서비스든, 내 손으로 만든 것을 내놓는 사업이 맞다.' : sik ? '식상은 있으나 재성이 약하다. <b>만들 줄 알지만 팔 줄 모르는</b> 사주다. 파는 사람을 반드시 옆에 두어라.' : '식상이 약하다. 직접 만들어 파는 사업보다 <b>중개·유통·관리</b>가 맞다.') + '</p>' +
        '<p>' + (swGod === '정관' || swGod === '편관' ? '2027년에는 관성이 들어와 <b>이직·승진·계약</b>의 문이 열린다. 직장을 옮긴다면 이 해가 맞다.' : '2027년에는 관성이 크게 들어오지 않는다. 이직보다 <b>지금 자리에서 실적을 쌓는</b> 해로 쓰는 편이 낫다.') + '</p>' +
        '<blockquote>“사업은 재주가 아니라 수(數)다. 셈이 서면 벌이고, 셈이 안 서면 벌이지 마라.”<span>— 현묵 거사</span></blockquote>'
    });

    var rules = [
      bi >= 2 ? '사람에게 나가는 돈을 달마다 정해 두어라. 정하지 않으면 새는 구멍이 된다.' : '들어온 날 바로 3할을 떼어 두어라. 남은 돈으로 살아라.',
      jae >= 2 ? '큰돈이 들어오는 달에 지출도 함께 커진다. 들어온 달에는 큰 지출을 미뤄라.' : '한 길로만 벌지 마라. 재성이 적은 사주는 통로를 하나 더 뚫어야 한다.',
      '보증·공동투자·지인 대출은 ' + (bi >= 3 ? '이 사주에서 특히 위험하다' : '한 번만 해도 오래 남는다') + '. 거절하는 말을 미리 연습해 두어라.',
      '2027년에는 ' + goodMonths.map(function (x) { return Uu.monthName(x.month); }).join('·') + '에 계약과 청구를 몰아라.',
      leakMonths.length ? '새는 달 ' + leakMonths.map(function (x) { return Uu.monthName(x.month); }).join('·') + '에는 현금을 넉넉히 두고 다녀라. 예정에 없던 지출이 온다.' : '큰 지출은 달의 초순에 끝내라. 월말로 갈수록 새기 쉽다.'
    ];

    parts.push({
      n: '07', title: '현묵 거사의 재물 수칙', sub: '이 사주에서 돈을 지키는 다섯 가지',
      badges: [{ t: band.label, k: 'gold' }],
      teaser: '이 사주에는 수칙이 <b class="mask">●</b>가지 필요하네. 그중 첫째는 <b class="mask">●</b>이고, 마지막은 <b class="mask">●</b>일세.',
      body: '<ul>' + rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' +
        '<blockquote>“돈은 사람을 닮는다. 급하면 급한 대로, 차분하면 차분한 대로 온다.”<span>— 현묵 거사</span></blockquote>'
    });

    var meta = '<span><b>' + e(name) + '</b> ' + my.solar.y + '.' + Uu.pad(my.solar.m) + '.' + Uu.pad(my.solar.d) +
      (my.hasTime ? ' ' + Uu.jisiOf(my) : ' 시간 모름') + ' · ' + Uu.pillarsLine(my) + '</span>';

    return {
      score: score,
      grade: { key: band.key, label: band.label },
      badge: '재물 점수 · 25~95',
      who: e(name),
      verdictLine: verdictLine,
      nums: [
        { k: '재성', v: m.jeong + '·' + m.pyeon, gold: jae > 0 },
        { k: '식상', v: '' + sik },
        { k: '새는 구멍', v: bi >= 2 ? '비겁 ' + bi : '충 ' + leakMonths.length }
      ],
      title: '<b>' + e(name) + '</b>의 재물·사업운',
      meta: meta,
      freeHtml: freeHtml,
      parts: parts,
      paidTitle: j(name, 'ui') + ' 돈그릇, 여기서부터는 현묵 거사의 장부다',
      paidSub: '돈이 들어오는 방식부터 새는 구멍, 2027년 열두 달까지 하나씩 적었다.'
    };
  }

  global.BK_PRODUCT = {
    id: 'wealth',
    title: '재물·사업운',
    master: '현묵 거사',
    kind: '財',
    people: 1,
    price: 17900,
    listPrice: 39000,
    payTitle: '재물·사업운 전체 풀이 열기',
    teaserHint: '앞 문단은 그대로 읽힙니다. 달과 금액, 자리만 가렸습니다.',
    loadSteps: [
      '생년월일을 절기 시각에 맞추는 중',
      '재성과 식상의 자리를 세는 중',
      '2027년 열두 달 장부를 펴는 중',
      '현묵 거사의 문장을 고르는 중'
    ],
    analyse: analyse,
    say: say
  };
})(window);
