/* 연애·결혼운 — 서린 아씨
   도화·홍염·배우자궁·인연별(정관·편관 / 정재·편재)과 2027 월운을 세어 연애 판정과 일곱 자리를 만든다. */
(function (global) {
  'use strict';

  var B = global.BKBank;
  function U() { return global.BKRead.util; }
  function e(s) { return U().esc(s); }
  function j(s, k) { return U().j(s, k); }

  var BANDS = [
    { min: 84, key: 'high', label: '인연이 짙다' },
    { min: 72, key: 'high', label: '인연이 온다' },
    { min: 60, key: 'mid', label: '천천히 열린다' },
    { min: 48, key: 'mid', label: '고를 줄 알아야 한다' },
    { min: 0, key: 'low', label: '스스로 문을 닫았다' }
  ];

  /* 홍염살 — 일간에 따라 붙는 지지 */
  var HONGYEOM = { 0: 6, 1: 6, 2: 2, 3: 7, 4: 4, 5: 4, 6: 10, 7: 9, 8: 0, 9: 8 };
  var DOHWA = [0, 6, 3, 9]; /* 子 午 卯 酉 */

  function worryRead(worry) {
    var map = {
      '연애·인연': '인연을 묻는구나. 이 사주에 인연이 <b>어느 문으로 들어오는지</b>부터 보자. 문을 모르면 아무리 기다려도 지나간다.',
      '결혼': '결혼을 앞두고 있구나. 결혼은 감정이 아니라 <b>배우자궁</b>이 정하는 것. 그 자리에 누가 앉는지 보자.',
      '짝사랑·썸': '아직 이름 없는 사이로구나. 썸은 <b>도화</b>가 만드는 것이고, 인연은 <b>배우자궁</b>이 받는 것. 둘이 같은 사람인지 보자.',
      '이별·정리': '정리하고 싶은 마음이 있구나. 끊는 것도 때가 있다. 언제 끊어야 덜 아픈지 짚어 주마.',
      '재회': '다시 만나고 싶은 사람이 있구나. 재회는 두 사람의 사주를 같이 봐야 정확하지만, 네 쪽 문이 열려 있는지는 여기서도 보인다.',
      '': '무엇이 궁금한지 적지 않았구나. 인연의 별부터 순서대로 보자.'
    };
    return map[worry] || map[''];
  }

  function countBranch(chart, idx) {
    var n = 0, pos = [];
    var label = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    U().pillarList(chart).forEach(function (k) {
      if (chart.pillars[k].branch === idx) { n += 1; pos.push(label[k]); }
    });
    return { n: n, pos: pos };
  }

  function say(i, v) {
    var Uu = U();
    if (i === 0) return v.name ? e(v.name) + ', 그 이름으로 부르겠어요. 이름은 인연의 첫 자리예요.' : '';
    if (i === 1) {
      var ch = null;
      try { ch = global.BKRead.buildChartOf({ y: v.y, m: v.m, d: v.d, hour: v.hour, cal: v.cal, leap: v.leap }); } catch (err) { }
      if (!ch || ch.error) return '';
      var st = ch.dayMaster.stem;
      var hy = HONGYEOM[st], dh = countBranch(ch, DOHWA[0]).n + countBranch(ch, DOHWA[1]).n + countBranch(ch, DOHWA[2]).n + countBranch(ch, DOHWA[3]).n;
      return '일간은 <b>' + Uu.STEMS[st] + ' ' + B.stems[st].ko + '</b>. ' +
        (dh ? '도화가 ' + dh + '자리 — 사람을 끄는 힘이 있네요.' : '도화는 드러나지 않았네요. 대신 한 사람에게 깊어지는 쪽이에요.') +
        (countBranch(ch, hy).n ? ' 홍염도 있네요. 눈에 띄는 자리가 하나 있어요.' : '');
    }
    if (i === 2) return v.worry ? '‘' + e(v.worry) + '’ — 그 자리부터 보겠어요.' : '';
    return '';
  }

  function analyse(ctx) {
    var Uu = U();
    var my = ctx.my, name = ctx.myName;
    var st = my.dayMaster.stem, dayBranch = my.dayMaster.branch;
    var female = ctx.myGender !== '남';
    var stars = female ? ['정관', '편관'] : ['정재', '편재'];
    var starName = female ? '정관·편관' : '정재·편재';
    var g = Uu.godCount(my);
    var starCount = (g[stars[0]] || 0) + (g[stars[1]] || 0);

    var dohwaCount = 0, dohwaPos = [];
    DOHWA.forEach(function (b) {
      var c = countBranch(my, b);
      dohwaCount += c.n;
      dohwaPos = dohwaPos.concat(c.pos.map(function (p) { return { pos: p, branch: b }; }));
    });
    var hy = HONGYEOM[st];
    var hyCount = countBranch(my, hy);

    var sw = Uu.saewoonOf(2027);
    var dayRel = Uu.branchRel(dayBranch, sw.branch);
    var dayGod = Uu.tenGod(st, Uu.BRANCH_MAIN_STEM[dayBranch]);
    var months = Uu.monthsOf(my, 2027);

    var score = 50;
    score += Math.min(12, dohwaCount * 4);
    score += hyCount.n ? 6 : 0;
    score += Math.min(15, starCount * 5);
    score += dayRel.type === '합' || dayRel.type === '삼합' ? 7 : dayRel.type === '충' || dayRel.type === '형' ? -8 : 0;
    score += my.counts.counts['화'] >= 2 ? 3 : 0;
    score -= Math.abs(my.counts.counts['수'] - my.counts.counts['화']) >= 4 ? 2 : 0;
    score = Uu.clamp(Math.round(score), 25, 95);
    var band = Uu.bandOf(score, BANDS);

    var meetMonths = months.filter(function (mo) {
      var isDohwa = DOHWA.indexOf(mo.branch) >= 0;
      var relDay = Uu.branchRel(mo.branch, dayBranch);
      var isStar = stars.indexOf(mo.tenGod) >= 0;
      return (relDay.type === '합' || relDay.type === '삼합') || isStar || (isDohwa && mo.score >= 0);
    }).slice(0, 4);

    var chartHtml = Uu.chartTable(my, '나 · ' + e(name), Uu.birthLine({ y: my.solar.y, m: my.solar.m, d: my.solar.d, hour: my.hasTime ? my.hour : null }) + ' · ' + Uu.pillarsLine(my));

    var verdictLine;
    if (starCount >= 2 && (dohwaCount || hyCount.n)) verdictLine = '인연의 별이 <b>두 자리</b>에 앉았다.<br>사람이 따르고, 올 사람은 온다.';
    else if (starCount >= 2) verdictLine = '인연의 별이 <b>두 자리</b>다.<br>다만 문이 좁다. 아는 사람을 통해 들어온다.';
    else if (starCount === 1) verdictLine = '인연의 별이 <b>한 자리</b>다.<br>그 하나를 오래 보아야 한다.';
    else if (dohwaCount || hyCount.n) verdictLine = '끄는 힘은 있는데 <b>인연의 별</b>이 없다.<br>만남은 많은데 남는 사람이 드물다.';
    else verdictLine = '인연의 별도 도화도 드러나지 않았다.<br>문을 <b>스스로 열어야</b> 하는 사주다.';

    var freeHtml =
      '<div class="blk"><p class="blk__t">네가 물은 것</p><p>' + worryRead(ctx.worry) + '</p></div>' +
      '<div class="blk"><p class="blk__t">연애의 명식</p>' + chartHtml + Uu.ohaengBars(my) + '</div>' +
      '<div class="blk"><p class="blk__t">인연의 별</p>' +
      '<p>' + e(name) + '의 일간은 <b>' + Uu.STEMS[st] + ' ' + B.stems[st].ko + '</b>. ' + B.stems[st].love + '</p>' +
      '<p>도화는 <b>' + dohwaCount + '자리</b>, 홍염은 <b>' + (hyCount.n ? '한 자리' : '없음') + '</b>, 인연의 별(' + starName + ')은 <b>' + starCount + '글자</b>다. ' +
      (score >= 72 ? '이 셋이 같이 있으면 사람이 먼저 다가온다. 고르는 일만 남았다.' : score >= 60 ? '끄는 힘과 받는 힘이 반반이다. 다가오는 사람을 오래 보아야 인연이 된다.' : '문이 좁은 사주다. 기다리기보다 내가 나가서 만나야 한다.') + '</p>' +
      '<p class="muted">배우자궁은 일지 <b>' + Uu.BRANCHES[dayBranch] + ' ' + B.branches[dayBranch].img + '</b>. 2027 정미년의 未가 이 자리에 ' + (dayRel.type === 'none' ? '직접 닿지 않는다' : dayRel.label + '으로 닿는다') + '.</p>' +
      '</div>';

    var parts = [];

    parts.push({
      n: '01', title: '나의 연애 체질', sub: '일간과 오행이 사람을 대하는 방식',
      badges: [{ t: B.stems[st].ko, k: 'gold' }, { t: my.dayMaster.element + ' ' + B.elem[my.dayMaster.element].img }],
      teaser: '이 사주는 <b class="mask">●</b> 쪽으로 사랑한다. 그런데 <b class="mask">●</b> 앞에서는 말이 달라진다. 그 간격이 이 사람의 연애 체질이다.',
      body:
        '<p>' + e(name) + '의 일간은 <b>' + Uu.STEMS[st] + ' ' + B.stems[st].ko + '</b> — ' + B.stems[st].img + '. ' + B.stems[st].self + '</p>' +
        '<p>연애에서는 이렇게 나온다. ' + B.stems[st].love + '</p>' +
        '<p>오행으로 보면 ' + my.dayMaster.element + '이 ' + B.elem[my.dayMaster.element].trait + '이다. ' +
        (my.counts.counts[my.dayMaster.element] >= 3 ? '같은 기운이 ' + my.counts.counts[my.dayMaster.element] + '글자로 두터워, 자기 방식이 강하다. 상대가 맞춰 주기를 바라게 된다.' : '자기 기운이 과하지 않아 상대의 결을 받아들이는 편이다.') + '</p>' +
        '<p>약점은 <b>' + B.stems[st].shadow + '</b> 이 사주는 애정이 식는 것이 아니라, 말하지 않아서 식는다.</p>' +
        '<blockquote>“사랑은 마음이 아니라 말에서 드러나요. 이 사주는 말을 아껴서 손해를 봐요.”<span>— 서린 아씨</span></blockquote>'
    });

    parts.push({
      n: '02', title: '인연의 별', sub: '도화와 홍염이 앉은 자리',
      badges: [{ t: '도화 ' + dohwaCount, k: dohwaCount ? 'gold' : '' }, { t: '홍염 ' + (hyCount.n ? '있음' : '없음') }],
      teaser: '도화가 <b class="mask">●</b>자리, 홍염이 <b class="mask">●</b>. 그래서 이 사람은 <b class="mask">●</b>에서 인연을 만난다.',
      body:
        '<p><b>도화(桃花)</b>는 사람을 끄는 힘이다. 子·午·卯·酉 — 이 네 글자가 사주에 있으면 그 자리에서 사람이 모인다. ' +
        (dohwaCount ? '이 사주에는 <b>' + dohwaPos.map(function (p) { return p.pos; }).join('·') + '</b>에 도화가 있다.' : '이 사주에는 도화가 드러나지 않았다. 사람을 끄는 힘이 약한 대신, 한 사람에게 깊게 들어간다.') + '</p>' +
        '<p><b>홍염(紅艶)</b>은 눈에 띄는 매력이다. ' + (hyCount.n ? '이 사주는 일간 ' + B.stems[st].ko + '에 홍염 <b>' + Uu.BRANCHES[hy] + '</b>가 붙어 있다. 이유 없이 눈에 띄는 자리가 하나 있고, 그 자리가 인연의 입구가 된다.' : '홍염은 없다. 처음엔 눈에 안 띄지만, 두세 번 만나면 달라 보이는 쪽이다.') + '</p>' +
        '<p><b>인연의 별</b>은 여자에게 정관·편관, 남자에게 정재·편재다. 이 사주는 <b>' + starCount + '글자</b>. ' +
        (starCount >= 2 ? '인연이 여러 번 온다. 그중 하나는 결혼으로 이어지고, 하나는 오래 남는 사람이 된다.' : starCount === 1 ? '인연이 한 번 굵게 온다. 놓치면 다음이 늦다.' : '인연의 별이 드러나지 않았다. 이런 사주는 인연이 <b>재성·관성의 해</b>에만 들어온다. 그 해를 기다려야 한다.') + '</p>' +
        '<p>도화는 <b>만남</b>을 만들고, 인연의 별은 <b>결혼</b>을 만든다. 둘 다 있는 사주가 결혼이 빠르고, 도화만 있으면 연애는 많은데 결혼이 늦다. ' +
        (dohwaCount && starCount ? '이 사주는 둘 다 있다.' : '이 사주는 둘 중 하나가 약하다.') + '</p>'
    });

    parts.push({
      n: '03', title: '배우자궁이 말하는 상대', sub: '일지 — 평생 같이 앉을 자리',
      badges: [{ t: Uu.BRANCHES[dayBranch] + ' ' + B.branches[dayBranch].animal }, { t: dayGod }],
      teaser: '배우자궁은 <b class="mask">●</b>이다. 이 자리에 앉는 사람은 <b class="mask">●</b>한 사람이고, <b class="mask">●</b>할 때 마음이 움직인다.',
      body:
        '<p>일지 <b>' + Uu.BRANCHES[dayBranch] + ' ' + B.branches[dayBranch].img + '</b>가 배우자궁이다. ' + B.branches[dayBranch].self + '</p>' +
        '<p>이 자리의 본기가 <b>' + dayGod + '</b>이라, 배우자는 ' + B.gods[dayGod].read + ' 그런 사람이 온다. 연애에서 ' + B.gods[dayGod].love + '.</p>' +
        '<p>' + (dayBranch === 4 || dayBranch === 10 ? '배우자궁이 辰·戌 — 창고와 언덕이다. 결혼이 늦지만 한번 하면 오래 간다. 이 자리는 사람을 품는 자리라, 배우자가 나보다 크게 보인다.' :
          dayBranch === 0 || dayBranch === 6 ? '배우자궁이 子·午 — 물과 불이다. 뜨겁게 만나고 빠르게 식는다. 결혼을 서두르면 이 자리에서 흔들린다.' :
            dayBranch === 3 || dayBranch === 9 ? '배우자궁이 卯·酉 — 꽃과 칼이다. 예쁘게 만나지만 말이 날카롭다. 이 자리는 말투 하나로 관계가 바뀐다.' :
              dayBranch === 2 || dayBranch === 8 ? '배우자궁이 寅·申 — 호랑이와 원숭이다. 서로 다른 곳에서 왔다. 그 다름이 오래 가는 힘이 된다.' :
                dayBranch === 5 || dayBranch === 11 ? '배우자궁이 巳·亥 — 뱀과 바다다. 겉은 조용하고 속은 깊다. 서로의 속을 늦게 안다.' :
                  '배우자궁이 丑·未 — 겨울 논과 여름 풀이다. 느리게 데워지고, 한번 데워지면 오래 간다.') + '</p>' +
        '<p>배우자궁은 <b>결혼 뒤의 일상</b>을 말한다. 연애의 설렘은 도화가 만들지만, 같이 사는 날들은 이 자리가 만든다.</p>'
    });

    var monthRows = months.map(function (mo) {
      var relDay = Uu.branchRel(mo.branch, dayBranch);
      var isDohwa = DOHWA.indexOf(mo.branch) >= 0;
      var isStar = stars.indexOf(mo.tenGod) >= 0;
      var mark = (relDay.type === '합' || relDay.type === '삼합' || isStar) ? '인연의 문' : isDohwa ? '사람이 모이는 달' : (relDay.type === '충' || relDay.type === '형') ? '어긋나는 달' : '무난';
      return '<tr><td class="mn">' + Uu.monthName(mo.month) + '</td><td>' + mo.tenGod + '</td><td class="' + ((mark === '인연의 문') ? 'good' : (mark === '어긋나는 달') ? 'bad' : '') + '">' + mark + '</td></tr>';
    }).join('');

    parts.push({
      n: '04', title: '인연이 들어오는 달', sub: '2027년, 문이 열리는 때',
      badges: meetMonths.map(function (mo) { return { t: Uu.monthName(mo.month), k: 'gold' }; }),
      teaser: '2027년에 인연이 들어오는 달은 <b class="mask">●월</b>과 <b class="mask">●월</b>이에요. 그 달에 <b class="mask">●</b>하면 인연이 붙어요.',
      body:
        (meetMonths.length
          ? '<p>2027년 열두 달 중 인연의 문이 열리는 달은 <b>' + meetMonths.map(function (mo) { return Uu.monthName(mo.month); }).join(' · ') + '</b>이다.</p>'
          : '<p>2027년에는 인연의 문이 크게 열리지 않는다. 대신 문이 열리는 <b>다음 해</b>를 준비하는 해로 쓰는 것이 낫다.</p>') +
        '<table><tr><th>달</th><th>월건</th><th>인연의 결</th></tr>' + monthRows + '</table>' +
        '<p>‘인연의 문’은 배우자궁과 합이 걸리거나 인연의 별이 들어오는 달이다. 이 달에 <b>새 사람을 만나는 자리</b>에 나가야 한다. 집에 있으면 문은 그냥 닫힌다.</p>' +
        '<p>‘어긋나는 달’은 배우자궁에 충·형이 오는 달이다. 이 달에는 헤어짐, 오해, 연락 두절이 생긴다. 그때 결론을 내리면 다음 달에 후회한다.</p>'
    });

    parts.push({
      n: '05', title: '끌리는 사람과 오래 가는 사람', sub: '도화가 부르는 사람은 오래 못 간다',
      badges: [{ t: '도화 ' + dohwaCount }, { t: '인연별 ' + starCount }],
      teaser: '이 사주가 끌리는 사람과 오래 가는 사람은 <b class="mask">●</b>가 다르다. 그래서 <b class="mask">●</b>한 사람을 <b class="mask">●</b> 때문에 놓친다.',
      body:
        '<p>끌리는 사람은 <b>도화</b>가 부른다. 말이 통하고, 웃기고, 눈에 띄는 사람. ' + (dohwaCount ? '이 사주는 그런 사람에게 약하다.' : '이 사주는 도화가 약해 첫눈에 끌리는 일이 적다.') + '</p>' +
        '<p>오래 가는 사람은 <b>배우자궁</b>이 정한다. ' + Uu.BRANCHES[dayBranch] + ' ' + B.branches[dayBranch].img + ' — ' + B.branches[dayBranch].self + ' 이런 사람이 옆에 앉아야 오래 간다.</p>' +
        '<p>그래서 이 사주는 ' + (dohwaCount >= 2 ? '<b>끌리는 사람과 오래 가는 사람이 자주 다르다</b>. 설레는 사람을 고르면 1년을 못 가고, 편한 사람을 고르면 심심해한다. 그 사이에서 고르는 것이 이 사주의 숙제다.' : '<b>끌리는 사람이 곧 오래 가는 사람</b>인 경우가 많다. 다만 첫인상이 약해 두세 번 만나야 알게 된다.') + '</p>' +
        '<p>결정적인 기준은 하나다. <b>말이 통하는가</b>보다 <b>말을 고치지 않아도 되는가</b>. 이 사주는 상대를 고치려 들면 반드시 진다.</p>'
    });

    parts.push({
      n: '06', title: '결혼운', sub: '배우자궁과 2027 세운이 만나는 자리',
      badges: [
        { t: '배우자궁 ' + Uu.BRANCHES[dayBranch] },
        { t: dayRel.type === 'none' ? '2027 무관' : '2027 ' + dayRel.label, k: dayRel.type === '합' ? 'gold' : (dayRel.type === '충' || dayRel.type === '형' ? 'bad' : '') }
      ],
      teaser: '결혼은 <b class="mask">●</b>에 들어오는 해가 따로 있어요. 2027년은 <b class="mask">●</b>한 해라, <b class="mask">●</b>하면 늦어져요.',
      body:
        '<p>2027 정미년의 <b>未</b>가 배우자궁 <b>' + Uu.BRANCHES[dayBranch] + '</b>에 ' + (dayRel.type === 'none' ? '직접 닿지 않는다' : dayRel.label + '으로 닿는다') + '.</p>' +
        '<p>' + (dayRel.type === '합' || dayRel.type === '삼합'
          ? '배우자궁에 합이 걸리는 해다. <b>결혼·동거·소개</b>가 자연스럽게 올라온다. 이 해에 자리를 잡으면 오래 간다.'
          : dayRel.type === '충' || dayRel.type === '형'
            ? '배우자궁에 충·형이 걸리는 해다. 결혼을 서두르면 <b>자리·집·가족 문제</b>로 흔들린다. 이 해에는 조건을 맞추고, 다음 해에 상을 올리는 편이 낫다.'
            : '배우자궁이 세운과 크게 얽히지 않는다. 결혼은 <b>내가 결정해야</b> 열리는 해다. 기다린다고 저절로 오지 않는다.') + '</p>' +
        '<p>결혼으로 이어지는 신호는 세 가지다. 첫째, 인연의 별이 들어오는 달에 만난 사람. 둘째, 배우자궁과 합이 걸리는 달에 가족 이야기가 나오는 사람. 셋째, ' + (dohwaCount ? '도화가 아니라 <b>편안함</b>으로 기억되는 사람' : '<b>말이 편한</b> 사람') + '.</p>' +
        '<p>' + (score >= 72 ? '이 사주는 결혼이 <b>삶을 안정시키는</b> 쪽이다. 결혼하면 재물도 같이 는다.' : '이 사주는 결혼이 <b>삶을 흔드는</b> 쪽이 될 수 있다. 조건을 문서로 남기고, 서두르지 않는 것이 안전하다.') + '</p>'
    });

    var rules = [
      starCount ? '인연의 별이 ' + starCount + '글자다. 한 사람을 고르면 그 사람에게만 집중해라. 눈을 돌리면 별이 흐려진다.' : '인연의 별이 없다. 스스로 사람을 만나는 자리를 만들어라. 기다림은 이 사주에 없다.',
      dohwaCount >= 2 ? '도화가 세다. 호감과 사랑을 구분해라. 호감은 3개월이면 사라진다.' : '첫인상이 약하다. 두세 번 만나기 전에는 판단하지 마라.',
      '배우자궁 ' + Uu.BRANCHES[dayBranch] + ' — ' + (dayRel.type === '충' || dayRel.type === '형' ? '충·형이 걸리는 해에는 결론을 미뤄라.' : '합이 걸리는 해에 자리를 잡아라.'),
      '말을 아끼지 마라. 이 사주는 애정이 없어서가 아니라 말하지 않아서 끝난다.',
      meetMonths.length ? '2027년 ' + meetMonths.slice(0, 2).map(function (mo) { return Uu.monthName(mo.month); }).join('·') + '에는 밖으로 나가라. 그 달의 만남이 오래 간다.' : '2027년은 준비의 해다. 몸과 마음을 고쳐 다음 해를 맞아라.'
    ];

    parts.push({
      n: '07', title: '서린 아씨의 연애 수칙', sub: '이 사주를 망치지 않는 다섯 가지',
      badges: [{ t: band.label, k: 'gold' }],
      teaser: '이 사주에는 수칙이 <b class="mask">●</b>가지 있어요. 첫째는 <b class="mask">●</b>, 마지막은 <b class="mask">●</b>예요.',
      body: '<ul>' + rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' +
        '<blockquote>“좋은 인연은 찾는 것이 아니라, 알아보는 것이에요. 이 사주는 알아보는 눈이 늦어요.”<span>— 서린 아씨</span></blockquote>'
    });

    var meta = '<span><b>' + e(name) + '</b> ' + my.solar.y + '.' + Uu.pad(my.solar.m) + '.' + Uu.pad(my.solar.d) +
      (my.hasTime ? ' ' + Uu.jisiOf(my) : ' 시간 모름') + ' · ' + Uu.pillarsLine(my) + '</span>';

    return {
      score: score,
      grade: { key: band.key, label: band.label },
      badge: '인연 점수 · 25~95',
      who: e(name),
      verdictLine: verdictLine,
      nums: [
        { k: '도화', v: dohwaCount ? dohwaCount + '자리' : '없음', gold: dohwaCount > 0 },
        { k: '인연별', v: '' + starCount },
        { k: '배우자궁', v: Uu.BRANCHES[dayBranch] }
      ],
      title: '<b>' + e(name) + '</b>의 연애·결혼운',
      meta: meta,
      freeHtml: freeHtml,
      parts: parts,
      paidTitle: j(name, 'ui') + ' 인연, 여기서부터는 서린 아씨의 이야기다',
      paidSub: '인연의 별부터 결혼으로 이어지는 달까지, 일곱 자리를 하나하나.'
    };
  }

  global.BK_PRODUCT = {
    id: 'love',
    title: '연애·결혼운',
    master: '서린 아씨',
    kind: '花',
    people: 1,
    price: 17900,
    listPrice: 39000,
    payTitle: '연애·결혼운 전체 풀이 열기',
    teaserHint: '앞 문단은 그대로 읽힙니다. 달과 자리만 가렸습니다.',
    loadSteps: [
      '생년월일을 절기 시각에 맞추는 중',
      '도화와 홍염의 자리를 세는 중',
      '배우자궁과 인연의 별을 맞추는 중',
      '2027년 열두 달의 문을 여는 중'
    ],
    analyse: analyse,
    say: say
  };
})(window);
