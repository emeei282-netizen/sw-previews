/* 평생 정통사주 — 백운 도사
   일주·격국·오행 균형·초년/중년/말년을 원국에서 직접 세워 일곱 자리로 짚는다. */
(function (global) {
  'use strict';

  var B = global.BKBank;
  function U() { return global.BKRead.util; }
  function e(s) { return U().esc(s); }
  function j(s, k) { return U().j(s, k); }

  var BANDS = [
    { min: 86, key: 'high', label: '고른 사주' },
    { min: 74, key: 'high', label: '중심이 선 사주' },
    { min: 62, key: 'mid', label: '기울었다가 서는 사주' },
    { min: 48, key: 'mid', label: '비어 있는 사주' },
    { min: 0, key: 'low', label: '스스로 채워야 하는 사주' }
  ];

  var GYEOK = {
    '정관': { name: '정관격', read: '바르게 세워지는 그릇', line: '조직과 질서 속에서 힘을 쓰는 사람이다. 맡은 자리를 지키면 사람이 따르고, 자리를 벗어나면 흔들린다.' },
    '편관': { name: '편관격', read: '부딪혀 뚫는 그릇', line: '압박을 먹고 자라는 사람이다. 편한 자리에서는 오히려 무너지고, 벅찬 일을 맡으면 판을 뒤집는다.' },
    '정재': { name: '정재격', read: '쌓아서 남기는 그릇', line: '현실을 아는 사람이다. 크게 벌이기보다 오래 쌓아 남기는 데 재주가 있다.' },
    '편재': { name: '편재격', read: '크게 돌리는 그릇', line: '판을 보는 눈이 있는 사람이다. 사람과 돈이 오가는 자리에서 강하고, 틀에 갇히면 답답해한다.' },
    '식신': { name: '식신격', read: '낳아 기르는 그릇', line: '만들고 먹이는 사람이다. 재주가 많고 성정이 순해, 오래 두고 보면 신뢰가 쌓인다.' },
    '상관': { name: '상관격', read: '깨고 다시 짓는 그릇', line: '기존 것을 못 견디는 사람이다. 말과 재주가 세서 앞서 나가지만, 그만큼 적도 만든다.' },
    '정인': { name: '정인격', read: '받아서 기르는 그릇', line: '배움과 보호가 따르는 사람이다. 사람을 통해 자라고, 혼자서는 마르는 사주다.' },
    '편인': { name: '편인격', read: '남다르게 보는 그릇', line: '혼자 파고드는 사람이다. 남이 안 보는 것을 보고, 그 눈이 재주가 된다.' },
    '비견': { name: '건록격', read: '스스로 서는 그릇', line: '내 힘으로 서는 사람이다. 기대지 않으니 강하지만, 혼자 다 지려다 몸이 상한다.' },
    '겁재': { name: '양인격', read: '칼을 쥔 그릇', line: '강한 힘을 가진 사람이다. 그 힘을 어디에 쓰느냐가 평생을 가른다.' }
  };

  function worryRead(worry) {
    var map = {
      '전체 흐름': '한 사람의 전부를 보자고 했네. 평생은 한 줄이 아니라 <b>네 줄</b>이네. 초년·중년·말년이 다르게 흐르지.',
      '직업·적성': '평생 무엇을 하며 살 것인가. 그 답은 <b>격국</b>에 있네. 그릇의 모양을 먼저 보자.',
      '돈': '평생의 돈은 <b>재성</b>과 <b>식상</b>이 만드는 것이네. 그릇의 크기부터 보겠네.',
      '관계·가족': '사람과의 일이 고민이군. 평생의 인연은 <b>일지</b>와 <b>월주</b>가 정하네. 그 자리를 보자.',
      '건강': '몸이 걱정이군. 오행이 치우치면 몸도 치우치네. 어느 쪽이 비었는지부터 보자.',
      '': '무엇이 궁금한지 적지 않았구나. 평생의 뼈대부터 차례로 짚어 주지.'
    };
    return map[worry] || map[''];
  }

  function say(i, v) {
    var Uu = U();
    if (i === 0) return v.name ? e(v.name) + ', 그 이름으로 부르지. 이름은 평생의 첫 글자일세.' : '';
    if (i === 1) {
      var ch = null;
      try { ch = global.BKRead.buildChartOf({ y: v.y, m: v.m, d: v.d, hour: v.hour, cal: v.cal, leap: v.leap }); } catch (err) { }
      if (!ch || ch.error) return '';
      var st = ch.dayMaster.stem, br = ch.dayMaster.branch;
      return Uu.STEMS[st] + ' ' + B.stems[st].ko + ', ' + Uu.BRANCHES[br] + ' ' + B.branches[br].ko + '의 날에 태어났구나. ' +
        (v.hour === null ? '시간을 몰라도 초년·중년은 나왔네. 세 기둥으로도 반은 보이지.' : '네 기둥이 다 섰구나. 평생을 짚을 수 있겠네.');
    }
    if (i === 2) return v.worry ? '‘' + e(v.worry) + '’ — 거기서부터 풀어 보지.' : '';
    return '';
  }

  function analyse(ctx) {
    var Uu = U();
    var my = ctx.my, name = ctx.myName;
    var st = my.dayMaster.stem, br = my.dayMaster.branch;
    var counts = my.counts.counts;
    var missing = my.counts.missing;
    var strongest = my.counts.strongest;
    var weak = Uu.lacking(my, 2);

    /* 격국 — 월지 본기 십신 */
    var monthBranch = my.pillars.month.branch;
    var monthMainStem = Uu.BRANCH_MAIN_STEM[monthBranch];
    var gyeokGod = Uu.tenGod(st, monthMainStem);
    var gyeok = GYEOK[gyeokGod] || GYEOK['비견'];

    /* 초·중·말년 */
    var yearGod = Uu.tenGod(st, my.pillars.year.stem);
    var monthGod = Uu.tenGod(st, my.pillars.month.stem);
    var dayGod = Uu.tenGod(st, Uu.BRANCH_MAIN_STEM[br]);
    var hour = my.pillars.hour;
    var hourGod = hour ? Uu.tenGod(st, hour.stem) : null;

    /* 균형 지수 */
    var score = 88;
    score -= missing.length * 8;
    score -= Math.max(0, counts[strongest] - 3) * 4;
    score += my.counts.letters === 8 ? 2 : 0;
    score = Uu.clamp(Math.round(score), 40, 95);
    var band = Uu.bandOf(score, BANDS);

    var sw = Uu.saewoonOf(2027);
    var swGod = Uu.tenGod(st, sw.stem);

    var chartHtml = Uu.chartTable(my, '나 · ' + e(name), Uu.birthLine({ y: my.solar.y, m: my.solar.m, d: my.solar.d, hour: my.hasTime ? my.hour : null }) + ' · ' + Uu.pillarsLine(my));

    var verdictLine;
    if (missing.length === 0 && counts[strongest] <= 3) verdictLine = '다섯 기운이 <b>고르게</b> 앉았다.<br>흔들려도 제자리로 돌아오는 사주다.';
    else if (missing.length) verdictLine = '<b>' + missing.join('·') + '</b>' + Uu.josa(missing[missing.length - 1], 'i') + ' 비어 있다.<br>그 자리를 사람과 일로 채워야 한다.';
    else verdictLine = '<b>' + strongest + '</b>' + Uu.josa(strongest, 'i') + ' 두텁고 <b>' + weak[0] + '</b>' + Uu.josa(weak[0], 'i') + ' 얇다.<br>기울어진 만큼 강한 사주다.';

    var freeHtml =
      '<div class="blk"><p class="blk__t">네가 물은 것</p><p>' + worryRead(ctx.worry) + '</p></div>' +
      '<div class="blk"><p class="blk__t">평생의 명식</p>' + chartHtml + Uu.ohaengBars(my) + '</div>' +
      '<div class="blk"><p class="blk__t">한 줄로 본 사주</p>' +
      '<p>일주는 <b>' + Uu.STEMS[st] + Uu.BRANCHES[br] + ' ' + B.stems[st].ko + '일주</b>. ' + B.stems[st].self + '</p>' +
      '<p>월지의 본기가 <b>' + gyeokGod + '</b>이라 <b>' + gyeok.name + '</b> — ' + gyeok.read + '. ' + gyeok.line + '</p>' +
      '<p>오행은 <b>' + strongest + '</b>' + Uu.josa(strongest, 'i') + ' 가장 두텁고 <b>' + weak[0] + '</b>' + Uu.josa(weak[0], 'i') + ' 가장 얇다. ' +
      (missing.length ? missing.join('·') + '은 아예 없다.' : '다섯 기운이 다 있다.') + '</p>' +
      '</div>';

    var parts = [];

    parts.push({
      n: '01', title: '일주론 — 나라는 사람', sub: '일간과 일지가 만든 한 사람',
      badges: [{ t: Uu.STEMS[st] + Uu.BRANCHES[br], k: 'gold' }, { t: B.stems[st].ko }],
      teaser: '이 사람의 일주는 <b class="mask">●</b>이다. 겉으로는 <b class="mask">●</b> 같으나, 속은 <b class="mask">●</b>에 가깝다.',
      body:
        '<p>일주는 <b>' + Uu.STEMS[st] + Uu.BRANCHES[br] + ' ' + B.stems[st].ko + '일주</b>다. 일간 ' + Uu.STEMS[st] + ' ' + B.stems[st].ko + '은 ' + B.stems[st].img + ', 그 아래에 ' + B.branches[br].img + '가 앉았다.</p>' +
        '<p>겉으로 보이는 사람은 이렇다. ' + B.stems[st].self + '</p>' +
        '<p>그런데 그 아래에 앉은 자리가 <b>' + B.branches[br].img + '</b>다. ' + B.branches[br].self + ' 이 둘이 같은 방향을 보면 강하고, 반대를 보면 평생 자기 안에서 다툰다.</p>' +
        '<p>' + (B.stems[st].key === '곧게 뻗는' && (br === 5 || br === 11) ? '곧은 나무가 물 위에 앉았다. 뜻은 곧은데 처세가 유연해, 사람들이 이 사람을 두고 다르게 말한다.' :
          B.stems[st].key === '드러내 비추는' && (br === 0 || br === 11) ? '한낮의 해가 물 위에 앉았다. 뜨거운 마음이 밤이 되면 식는다. 그 간격을 아는 사람만 이 사람을 안다.' :
            '이 사주의 겉과 속은 크게 어긋나지 않는다. 대신 한번 마음먹으면 잘 바꾸지 않는 것이 약점이다.') + '</p>' +
        '<p>일주의 약점은 <b>' + B.stems[st].shadow + '</b> 평생 이 한 가지가 발목을 잡는다. 알아두면 피할 수 있다.</p>' +
        '<blockquote>“사람은 일주에서 태어나고, 일주에서 죽네. 그 자리를 고치면 인생이 바뀌지.”<span>— 백운 도사</span></blockquote>'
    });

    parts.push({
      n: '02', title: '격국 — 삶의 그릇', sub: '월지가 정하는 이 사람의 자리',
      badges: [{ t: gyeok.name, k: 'gold' }, { t: '월지 ' + Uu.BRANCHES[monthBranch] + ' ' + gyeokGod }],
      teaser: '이 사주의 격은 <b class="mask">●</b>이네. 그래서 <b class="mask">●</b> 자리에서 크고, <b class="mask">●</b> 자리에서 작아지네.',
      body:
        '<p>격국은 <b>월지</b>가 정한다. 태어난 달의 본기가 내 일간에게 어떤 십신으로 오는지 — 그것이 평생의 그릇 모양이다.</p>' +
        '<p>이 사주는 월지 ' + Uu.BRANCHES[monthBranch] + '(' + B.branches[monthBranch].img + ')의 본기 <b>' + Uu.STEMS[monthMainStem] + '</b>가 <b>' + gyeokGod + '</b>으로 와 <b>' + gyeok.name + '</b>을 이룬다.</p>' +
        '<p>' + gyeok.line + '</p>' +
        '<p>이 그릇에 맞는 자리는 <b>' + (gyeokGod === '정관' || gyeokGod === '편관' ? '조직·공직·책임이 걸린 자리' :
          gyeokGod === '정재' || gyeokGod === '편재' ? '돈을 다루는 자리, 사업·영업·유통' :
            gyeokGod === '식신' || gyeokGod === '상관' ? '만들어 내놓는 자리 — 기술·창작·교육' :
              gyeokGod === '정인' || gyeokGod === '편인' ? '배우고 가르치는 자리 — 연구·교육·상담' :
                '내 이름을 걸고 여는 자리 — 창업·프리랜서') + '</b>다.</p>' +
        '<p>반대로 <b>' + (gyeokGod === '정관' ? '자유로운 1인 사업' : gyeokGod === '편재' ? '틀에 박힌 사무직' : '남의 판에서 조용히 일하는 자리') + '</b>에 오래 있으면 그릇이 상한다.</p>'
    });

    parts.push({
      n: '03', title: '오행의 균형', sub: '무엇이 넘치고 무엇이 비었는가',
      badges: Uu.ELEM_ORDER.map(function (el) { return { t: el + ' ' + counts[el], k: counts[el] === 0 ? 'bad' : (el === strongest ? 'gold' : '') }; }),
      teaser: '다섯 기운 가운데 <b class="mask">●</b>이 넘치고 <b class="mask">●</b>이 비었네. 그 빈자리가 평생의 숙제이고, 넘치는 자리가 평생의 무기일세.',
      body:
        '<p>' + (missing.length ? '<b>' + missing.join('·') + '</b>' + Uu.josa(missing[missing.length - 1], 'i') + ' 아예 없다.' : '다섯 기운이 모두 있다.') + ' 가장 두터운 것은 <b>' + strongest + '(' + counts[strongest] + '글자)</b>, 가장 얇은 것은 <b>' + weak[0] + '(' + counts[weak[0]] + '글자)</b>다.</p>' +
        '<p><b>' + strongest + '</b>' + Uu.josa(strongest, 'i') + ' 넘치면 이렇게 된다. ' + B.elem[strongest].over + '. 그런데 이것이 동시에 이 사람의 무기다. ' + B.elem[strongest].trait + '이 세다는 뜻이니, 그것으로 먹고살면 된다.</p>' +
        '<p><b>' + weak[0] + '</b>' + Uu.josa(weak[0], 'i') + ' 비면 이렇게 된다. ' + B.elem[weak[0]].under + '. 이 기운은 억지로 채우기보다 <b>' + B.elem[weak[0]].need + '</b> 쪽으로 생활을 옮겨 채운다.</p>' +
        '<p>몸으로 보면 ' + B.elem[strongest].body + '이 먼저 지치고, ' + B.elem[weak[0]].body + '이 약하다. 해가 바뀔 때 그 자리부터 아프다.</p>' +
        '<p>색과 방향으로 채우는 법 — ' + B.elem[weak[0]].color + ', ' + B.elem[weak[0]].dir + '. ' + B.elem[weak[0]].season + '에 그 기운이 세진다.</p>'
    });

    parts.push({
      n: '04', title: '초년 — 태어나 스무 살까지', sub: '연주와 월주가 만든 앞자리',
      badges: [{ t: '연주 ' + yearGod }, { t: '월주 ' + monthGod }],
      teaser: '초년은 <b class="mask">●</b>한 시절이었네. <b class="mask">●</b>이 일찍 와서 <b class="mask">●</b>을 배웠지.',
      body:
        '<p>초년은 <b>연주</b>와 <b>월주</b>가 맡는다. 이 사주는 연주 <b>' + yearGod + '</b>, 월주 <b>' + monthGod + '</b>이다.</p>' +
        '<p>' + (yearGod === '정인' || yearGod === '편인' ? '연주에 인성이 앉았다. 어릴 때 보호와 배움이 있었다. 집안이 넉넉하지 않아도 공부나 돌봄은 받은 사주다.' :
          yearGod === '정재' || yearGod === '편재' ? '연주에 재성이 앉았다. 어릴 때부터 돈과 현실을 일찍 알았다. 남들보다 일찍 어른이 된 셈이다.' :
            yearGod === '정관' || yearGod === '편관' ? '연주에 관성이 앉았다. 어릴 때 규율이 강했다. 그 규율이 지금의 뼈대가 되었다.' :
              yearGod === '식신' || yearGod === '상관' ? '연주에 식상이 앉았다. 어릴 때 재주를 먼저 보였다. 말과 손으로 인정을 받은 기억이 있을 것이다.' :
                '연주에 비겁이 앉았다. 어릴 때 형제나 친구와 자리를 다투며 컸다. 그때 배운 것이 지금도 남아 있다.') + '</p>' +
        '<p>' + (monthGod === '비견' || monthGod === '겁재' ? '월주에 비겁이 있어 스무 살 무렵 혼자서는 판을 못 폈다. 사람과 부딪히며 자리를 잡았다.' :
          monthGod === '정인' || monthGod === '편인' ? '월주에 인성이 있어 스무 살 무렵 배움과 사람의 도움으로 방향을 잡았다.' :
            monthGod === '식신' || monthGod === '상관' ? '월주에 식상이 있어 스무 살 무렵 재주로 이름을 얻었다.' :
              monthGod === '정재' || monthGod === '편재' ? '월주에 재성이 있어 스무 살 무렵 돈을 만지는 일을 시작했다.' :
                '월주에 관성이 있어 스무 살 무렵 소속과 책임이 생겼다. 그 소속이 오래 갔다.') + '</p>' +
        '<p>초년의 결은 이 사주에서 <b>' + (yearGod === monthGod ? '한 방향으로 일관되었다' : '두 방향으로 갈렸다') + '</b>. 그 흔적이 지금의 성격에도 남아 있다.</p>'
    });

    parts.push({
      n: '05', title: '중년 — 서른에서 예순까지', sub: '일주가 만든 한가운데',
      badges: [{ t: '일주 ' + dayGod }, { t: gyeok.name }],
      teaser: '중년은 <b class="mask">●</b>으로 간다. <b class="mask">●</b>가 들어오는 해에 판이 바뀌고, <b class="mask">●</b>가 들어오는 해에 돈이 붙는다.',
      body:
        '<p>중년은 <b>일주</b>가 맡는다. 이 사주의 일지 본기는 <b>' + dayGod + '</b> — ' + B.gods[dayGod].read + '</p>' +
        '<p>그래서 중년의 자리는 ' + B.gods[dayGod].money + ' 쪽으로 열린다. ' + B.gods[dayGod].love + ' 그 인연이 중년의 판을 같이 만든다.</p>' +
        '<p>2027 정미년은 이 사주에 <b>' + swGod + '</b>으로 온다. ' +
        (swGod === '정재' || swGod === '편재' ? '재성이 들어오는 해 — 중년의 재물이 이때부터 굵어진다.' :
          swGod === '정관' || swGod === '편관' ? '관성이 들어오는 해 — 자리와 책임이 바뀐다. 승진·이직·계약이 이 무렵에 온다.' :
            swGod === '식신' || swGod === '상관' ? '식상이 들어오는 해 — 내 재주로 새 판을 여는 때다.' :
              swGod === '정인' || swGod === '편인' ? '인성이 들어오는 해 — 배움과 문서가 다음 판을 만든다.' :
                '비겁이 들어오는 해 — 사람과 자리를 나누는 일이 생긴다.') + '</p>' +
        '<p>중년의 고비는 <b>' + (counts[strongest] >= 4 ? '넘치는 ' + strongest + '을 주체하지 못할 때' : '비어 있는 ' + weak[0] + '이 드러날 때') + '</b> 온다. 그때 판을 키우지 말고 접어야 다음이 열린다.</p>' +
        '<blockquote>“마흔에는 벌이고, 쉰에는 접어야 하네. 접는 법을 아는 사람이 오래 간다.”<span>— 백운 도사</span></blockquote>'
    });

    parts.push({
      n: '06', title: '말년 — 예순 이후', sub: '시주가 만든 마지막 자리',
      badges: [{ t: hour ? '시주 ' + hourGod : '시주 비어 있음' }, { t: hour ? Uu.STEMS[hour.stem] + Uu.BRANCHES[hour.branch] : '시간 모름' }],
      teaser: '말년은 <b class="mask">●</b>에서 정해지네. <b class="mask">●</b>한 자리에 앉게 되고, <b class="mask">●</b>이 곁에 남네.',
      body:
        (hour
          ? '<p>말년은 <b>시주</b>가 맡는다. 이 사주는 시주 <b>' + Uu.STEMS[hour.stem] + Uu.BRANCHES[hour.branch] + '</b> — 천간 ' + hourGod + ', 지지 본기 ' + Uu.tenGod(st, Uu.BRANCH_MAIN_STEM[hour.branch]) + '이다.</p>' +
            '<p>' + (hourGod === '정인' || hourGod === '편인' ? '말년에 인성이 앉았다. 배움과 돌봄이 끝까지 남는다. 늦게 배워 이름을 얻는 사주다.' :
              hourGod === '정재' || hourGod === '편재' ? '말년에 재성이 앉았다. 늙어서도 돈 걱정이 적다. 다만 자식에게 재산을 맡기는 일로 다툰다.' :
                hourGod === '정관' || hourGod === '편관' ? '말년에 관성이 앉았다. 늙어서도 책임에서 벗어나지 못한다. 그 책임이 곧 자리다.' :
                  hourGod === '식신' || hourGod === '상관' ? '말년에 식상이 앉았다. 늙어서 재주를 더한다. 취미가 곧 일이 되는 사주다.' :
                    '말년에 비겁이 앉았다. 늙어서 사람이 많다. 다만 그 사람들 사이에서 자리를 지키는 일이 어렵다.') + '</p>' +
            '<p>말년의 자리는 <b>' + B.branches[hour.branch].img + '</b> 쪽 — ' + B.branches[hour.branch].self + ' 그 성정이 끝까지 남는다.</p>'
          : '<p>시간을 몰라 시주를 세우지 못했다. 말년은 <b>일주와 월주</b>로 대신 본다.</p>' +
            '<p>일지 <b>' + B.branches[br].img + '</b>가 말년까지 따라간다. ' + B.branches[br].self + ' 이 성정이 늙어서 더 짙어진다.</p>' +
            '<p>말년의 재물은 <b>' + (counts['토'] >= 2 ? '땅에 두는 쪽' : '흐르는 쪽') + '</b> — ' + (counts['토'] >= 2 ? '부동산·땅·집이 늙어서 힘이 된다.' : '현금과 사람이 늙어서 힘이 된다. 재산을 묶어 두지 마라.') + '</p>' +
            '<p class="muted">태어난 시간을 넣으면 말년 자리와 자식 인연까지 짚을 수 있다.</p>')
    });

    var rules = [
      missing.length ? missing.join('·') + '을 채우는 생활로 살아라. ' + B.elem[missing[0]].need + ' 쪽으로 판을 옮기면 막힌 곳이 풀린다.' : strongest + '을 주체해라. 넘치는 기운은 무기이자 병이다.',
      gyeok.name + '의 그릇에 맞는 자리를 잡아라. 어긋난 자리에 오래 있으면 몸과 마음이 같이 상한다.',
      '초년에 배운 ' + (yearGod === '정관' || yearGod === '편관' ? '규율' : yearGod === '정재' || yearGod === '편재' ? '현실' : yearGod === '정인' || yearGod === '편인' ? '배움' : '사람') + '을 끝까지 가져가라. 그것이 이 사주의 뿌리다.',
      '중년에 판을 키우고, 말년에 접어라. 접을 줄 아는 사람이 오래 산다.',
      '평생의 약점은 ' + B.stems[st].shadow + ' 이 하나만 고쳐도 인생이 달라진다.'
    ];

    parts.push({
      n: '07', title: '백운 도사의 평생 수칙', sub: '이 사주를 오래 쓰는 다섯 가지',
      badges: [{ t: band.label, k: 'gold' }],
      teaser: '평생에 수칙이 <b class="mask">●</b>가지 있네. 첫째는 <b class="mask">●</b>, 마지막은 <b class="mask">●</b>일세.',
      body: '<ul>' + rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' +
        '<blockquote>“사주는 정해진 길이 아니라, 걸어온 자국이네. 자국을 알면 다음 발을 어디 디딜지 알지.”<span>— 백운 도사</span></blockquote>'
    });

    var meta = '<span><b>' + e(name) + '</b> ' + my.solar.y + '.' + Uu.pad(my.solar.m) + '.' + Uu.pad(my.solar.d) +
      (my.hasTime ? ' ' + Uu.jisiOf(my) : ' 시간 모름') + ' · ' + Uu.pillarsLine(my) + '</span>';

    return {
      score: score,
      grade: { key: band.key, label: band.label },
      badge: '오행 균형 지수 · 40~95',
      who: e(name),
      gaugeLow: '40',
      gaugeHigh: '95',
      verdictLine: verdictLine,
      nums: [
        { k: '일주', v: Uu.STEMS[st] + Uu.BRANCHES[br], gold: true },
        { k: '격국', v: gyeok.name.replace('격', '') },
        { k: '빈 오행', v: missing.length ? missing.join('·') : '없음' }
      ],
      title: '<b>' + e(name) + '</b>의 평생 정통사주',
      meta: meta,
      freeHtml: freeHtml,
      parts: parts,
      paidTitle: j(name, 'ui') + ' 평생, 여기서부터는 백운 도사의 본 이야기다',
      paidSub: '일주와 격국, 초년·중년·말년까지 한 사람의 전부를 일곱 자리에 담았다.'
    };
  }

  global.BK_PRODUCT = {
    id: 'lifetime',
    title: '평생 정통사주',
    master: '백운 도사',
    kind: '命',
    people: 1,
    price: 19900,
    listPrice: 49000,
    payTitle: '평생 정통사주 전체 풀이 열기',
    teaserHint: '앞 문단은 그대로 읽힙니다. 자리와 시기만 가렸습니다.',
    loadSteps: [
      '생년월일을 절기 시각에 맞추는 중',
      '네 기둥의 오행을 세는 중',
      '월지로 격국을 세우는 중',
      '초년·중년·말년을 펴는 중',
      '백운 도사의 문장을 고르는 중'
    ],
    analyse: analyse,
    say: say
  };
})(window);
