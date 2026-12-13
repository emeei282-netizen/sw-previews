/* 두 사람 궁합 — 청람 도령
   두 사람의 일간·일지·오행·십신·2027 월운을 실제로 맞물려 점수(25~95)와 일곱 자리를 만든다. */
(function (global) {
  'use strict';

  var B = global.BKBank;

  function U() { return global.BKRead.util; }
  function e(s) { return U().esc(s); }
  function j(s, k) { return U().j(s, k); }

  var BANDS = [
    { min: 85, key: 'high', label: '천생연분' },
    { min: 74, key: 'high', label: '좋은 인연' },
    { min: 63, key: 'mid', label: '무난한 인연' },
    { min: 52, key: 'mid', label: '손볼 곳이 있는 인연' },
    { min: 0, key: 'low', label: '엇갈리는 인연' }
  ];

  var REL_SCORE = { '합': 14, '삼합': 12, 'none': 0, '해': -5, '원진': -11, '충': -13, '형': -15 };

  function stemOf(chart) { return chart.dayMaster.stem; }
  function branchOf(chart) { return chart.dayMaster.branch; }

  function elementLine(my, ex) {
    var Uu = U();
    var r = Uu.stemRel(stemOf(my), stemOf(ex));
    var a = B.elem[my.dayMaster.element], b = B.elem[ex.dayMaster.element];
    if (r.key === '합') {
      return '두 사람 천간이 <b>천간합</b>으로 묶인다. 처음 만나면 몇 마디 안에 서로의 말투를 알아듣는 사이. 오래된 사람을 다시 만난 것 같은 어색함이 없다.';
    }
    if (r.key === '비') {
      return '두 사람 일간이 같은 <b>' + my.dayMaster.element + '</b> 기운이다. 닮아서 편하고, 닮아서 같은 자리에서 같이 넘어진다. 서로의 빈틈을 못 메워 주는 것이 약점이다.';
    }
    if (r.key === '생' && r.dir === 'out') {
      return '내 <b>' + a.img + '</b> 기운이 상대의 <b>' + b.img + '</b>' + Uu.josa(b.img, 'eul') + ' 살린다. 내가 먼저 챙기고 먼저 움직이는 쪽이고, 상대는 그 위에서 편해진다. 애쓰는 쪽이 정해져 있는 관계다.';
    }
    if (r.key === '생' && r.dir === 'in') {
      return '상대의 <b>' + b.img + '</b> 기운이 내 <b>' + a.img + '</b>' + Uu.josa(a.img, 'eul') + ' 살린다. 내가 기대고 회복하는 쪽이고, 상대가 나를 챙긴다. 다만 한쪽이 계속 주기만 하면 기운다.';
    }
    if (r.key === '극' && r.dir === 'out') {
      return '내 <b>' + a.img + '</b> 기운이 상대의 <b>' + b.img + '</b>' + Uu.josa(b.img, 'eul') + ' 누른다. 내가 주도하게 되고, 상대는 말없이 지친다. 세게 밀수록 멀어진다.';
    }
    return '상대의 <b>' + b.img + '</b> 기운이 내 <b>' + a.img + '</b>' + Uu.josa(a.img, 'eul') + ' 누른다. 상대 앞에서 자꾸 작아지거나, 반대로 버티다 부딪힌다.';
  }

  function relLine(my, ex) {
    var Uu = U();
    var myB = branchOf(my), exB = branchOf(ex);
    var r = Uu.branchRel(myB, exB);
    var w = B.relWord[r.type] || '크게 얽히지도, 크게 부딪히지도 않는 사이';
    var hn = Uu.BRANCHES[myB] + ' · ' + Uu.BRANCHES[exB];
    if (r.type === 'none') {
      return '<b>' + hn + '</b> — 일지에 특별한 합도 충도 없다. ' + w + '. 만든 만큼 가까워지고, 놓으면 그만큼 멀어진다.';
    }
    return '<b>' + hn + ' ' + r.label + '</b> — ' + w + '.';
  }

  function starsIn(chart, refStem, list) {
    var Uu = U(), got = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      var g1 = Uu.tenGod(refStem, p.stem);
      var g2 = Uu.tenGod(refStem, Uu.BRANCH_MAIN_STEM[p.branch]);
      if (list.indexOf(g1) >= 0) got.push({ god: g1, pos: k, kind: 'stem' });
      if (list.indexOf(g2) >= 0) got.push({ god: g2, pos: k, kind: 'branch' });
    });
    return got;
  }

  function pairRels(my, ex) {
    var Uu = U(), out = [], seen = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k1) {
      var p1 = my.pillars[k1];
      if (!p1) return;
      ['year', 'month', 'day', 'hour'].forEach(function (k2) {
        var p2 = ex.pillars[k2];
        if (!p2) return;
        var r = Uu.branchRel(p1.branch, p2.branch);
        if (!r || r.type === 'none') return;
        var key = k1 + k2 + r.type;
        if (seen[key]) return;
        seen[key] = 1;
        out.push({ type: r.type, label: r.label, mine: k1, theirs: k2, myB: p1.branch, exB: p2.branch });
      });
    });
    return out;
  }

  function worryRead(worry) {
    var map = {
      '끌리는 사이': '아직 이름을 붙이지 못한 사이로구나. 이 궁합은 <b>이름을 붙이는 순간</b>이 가장 위태롭다. 마음이 커진 만큼 확인하고 싶어지고, 확인하려는 말이 상대에겐 다그침으로 들린다.',
      '다투는 중': '요즘 부대끼는 게 고민이로구나. 부딪히는 자리는 감정이 아니라 <b>기운이 닿는 자리</b>다. 그 자리를 알면 같은 승강이를 되풀이하지 않는다.',
      '결혼·동거': '결혼을 앞두고 있구나. 이 궁합은 <b>조건을 문서로 남기는지</b>에 오래 가는지가 갈린다. 마음이 좋을 때 숫자를 맞춰 두어야 한다.',
      '잠깐 멀어진 사이': '연락이 끊긴 지 얼마 안 된 모양이구나. 끊긴 이유가 감정인지 사정인지에 따라 다시 잇는 법이 다르다. 이 궁합은 <b>먼저 손 내미는 쪽</b>이 정해져 있다.',
      '짝사랑': '한쪽 마음이 앞서는구나. 짝사랑은 궁합으로도 읽을 수 있다. 다만 <b>한 사람만 애쓰는 구조</b>인지부터 보아야 한다.',
      '': '무엇이 궁금한지 적지 않았구나. 두 사람 사이 전체를 처음부터 짚어 보겠다.'
    };
    return map[worry] || map[''];
  }

  function say(i, v) {
    var Uu = U();
    if (i === 0) {
      return v.name ? e(v.name) + ', 그 이름으로 부르겠소. 이름은 한 사람의 첫 자리요.' : '';
    }
    if (i === 1) {
      var ch = null;
      try { ch = global.BKRead.buildChartOf({ y: v.y, m: v.m, d: v.d, hour: v.hour, cal: v.cal, leap: v.leap }); } catch (err) { }
      if (!ch || ch.error) return '';
      var st = ch.dayMaster.stem;
      var season = v.m >= 3 && v.m <= 5 ? '봄' : v.m >= 6 && v.m <= 8 ? '여름' : v.m >= 9 && v.m <= 11 ? '가을' : '겨울';
      return v.y + '년 ' + season + '에 태어났구나. 일간이 <b>' + B.stems[st].ko + '</b> — ' + B.stems[st].img + '. ' +
        (v.hour === null ? '시간을 몰라도 일지는 나왔으니 반은 본 것이오.' : '시주까지 있으니 더 정확히 보겠소.');
    }
    if (i === 2) {
      return v.worry ? '‘' + e(v.worry) + '’ — 그 자리부터 보겠소.' : '';
    }
    if (i === 3) {
      return v.exName ? e(v.exName) + '. 상대의 이름도 받았소.' : '';
    }
    if (i === 4) {
      var ch2 = null;
      try { ch2 = global.BKRead.buildChartOf({ y: v.exY, m: v.exM, d: v.exD, hour: null, cal: v.exCal, leap: false }); } catch (err) { }
      if (!ch2 || ch2.error) return '';
      return e(v.exName) + '의 일주는 <b>' + Uu.pillarsLine(ch2).split(' ')[2] + '</b>. 이제 두 줄을 맞춰 보겠소.';
    }
    return '';
  }

  function analyse(ctx) {
    var Uu = U();
    var my = ctx.my, ex = ctx.ex;
    var myName = ctx.myName, exName = ctx.exName;
    var myStem = stemOf(my), exStem = stemOf(ex);
    var myB = branchOf(my), exB = branchOf(ex);
    var dRel = Uu.branchRel(myB, exB);
    var sRel = Uu.stemRel(myStem, exStem);
    var myEl = my.dayMaster.element, exEl = ex.dayMaster.element;
    var sShort = sRel.key === '합' ? '천간합'
      : sRel.key === '비' ? '같은 기운'
        : sRel.key === '생' ? (sRel.dir === 'out' ? myEl + '생' + exEl : exEl + '생' + myEl)
          : (sRel.dir === 'out' ? myEl + '극' + exEl : exEl + '극' + myEl);
    var rels = pairRels(my, ex);

    /* 오행 보완 */
    var myCounts = my.counts.counts, exCounts = ex.counts.counts;
    var myLack = Uu.lacking(my, 3);
    var fill = [], sameLack = [];
    myLack.forEach(function (el) {
      if (exCounts[el] >= 2) fill.push({ el: el, n: exCounts[el] });
      else if (exCounts[el] === 0 && myCounts[el] === 0) sameLack.push(el);
    });

    /* 인연별 — 내 배우자성(여: 정관·편관 / 남: 정재·편재)이 상대 원국에 있는지 */
    var mySpouseStars = (ctx.myGender === '여') ? ['정관', '편관'] : ['정재', '편재'];
    var exSpouseStars = (ctx.exGender === '여') ? ['정관', '편관'] : ['정재', '편재'];
    var starsInEx = starsIn(ex, myStem, mySpouseStars);
    var starsInMy = starsIn(my, exStem, exSpouseStars);

    var score = 58;
    score += (REL_SCORE[dRel.type] === undefined ? 0 : REL_SCORE[dRel.type]);
    if (myB === exB && dRel.type === 'none') score += 5;
    score += Math.round(sRel.point * 2.4);
    score += Math.min(15, fill.length * 5);
    score -= Math.min(9, sameLack.length * 3);
    score += Math.min(10, starsInEx.length * 3 + starsInMy.length * 2);
    score = Uu.clamp(Math.round(score), 25, 95);

    var band = Uu.bandOf(score, BANDS);

    /* 2027 월운 — 두 사람 일지에 걸리는 달 */
    var myMonths = Uu.monthsOf(my, 2027);
    var exMonths = Uu.monthsOf(ex, 2027);
    var hardMonths = [], softMonths = [];
    myMonths.forEach(function (mo, i) {
      var e2 = exMonths[i];
      var r1 = Uu.branchRel(mo.branch, myB);
      var r2 = Uu.branchRel(mo.branch, exB);
      var hard = [r1, r2].filter(function (r) { return r.type === '충' || r.type === '형' || r.type === '원진'; });
      var soft = [r1, r2].filter(function (r) { return r.type === '합' || r.type === '삼합'; });
      if (hard.length) hardMonths.push({ m: mo.month, rel: hard[0], who: r1.type !== 'none' && (r1.type === '충' || r1.type === '형' || r1.type === '원진') ? '나' : '상대' });
      else if (soft.length) softMonths.push({ m: mo.month, rel: soft[0], who: r1.type === '합' || r1.type === '삼합' ? '나' : '상대' });
    });
    if (!hardMonths.length) {
      /* 충·형이 없으면 기운이 눌리는 달(상대·나 모두 score 낮은 달)로 대신 */
      myMonths.forEach(function (mo) {
        if (mo.score <= -1.5) hardMonths.push({ m: mo.month, rel: { label: '기운이 눌리는 달' }, who: '나' });
      });
    }

    var myApron = Uu.chartTable(my, '나 · ' + e(myName), Uu.birthLine({ y: my.solar.y, m: my.solar.m, d: my.solar.d, hour: my.hasTime ? my.hour : null }) + ' · ' + Uu.pillarsLine(my));
    var exApron = Uu.chartTable(ex, '상대 · ' + e(exName), Uu.birthLine({ y: ex.solar.y, m: ex.solar.m, d: ex.solar.d, hour: null }) + ' · ' + Uu.pillarsLine(ex));

    /* ── 무료 판정 ─────────────────────── */
    var verdictLine;
    if (dRel.type === '합') verdictLine = '두 사람 일지가 <b>육합</b>으로 붙어 있다.<br>헤어져도 자꾸 서로를 부른다.';
    else if (dRel.type === '삼합') verdictLine = '두 사람이 만나면 <b>판이 커지는</b> 자리다.<br>같이 있을 때 일이 잘 풀린다.';
    else if (dRel.type === '충') verdictLine = '일지가 정면으로 부딪힌다.<br>끌림은 센데 오래 붙어 있기 어렵다.';
    else if (dRel.type === '형') verdictLine = '가까워질수록 서로를 긁는다.<br>좋아하는 만큼 말이 날카로워진다.';
    else if (dRel.type === '원진') verdictLine = '설명하기 어려운 서운함이 쌓인다.<br>애정이 있어도 자주 어긋난다.';
    else if (sRel.key === '생') verdictLine = '한쪽이 다른 쪽을 <b>살리는</b> 사이.<br>애쓰는 쪽이 정해져 있다.';
    else if (sRel.key === '극') verdictLine = '한쪽이 다른 쪽을 <b>누르는</b> 사이.<br>세게 밀면 멀어진다.';
    else verdictLine = '크게 부딪히지도, 크게 얽히지도 않는 사이.<br>만든 만큼 가까워진다.';

    var freeHtml =
      '<div class="blk"><p class="blk__t">네가 물은 것</p><p>' + worryRead(ctx.worry) + '</p></div>' +
      '<div class="blk"><p class="blk__t">두 사람의 명식</p>' + myApron + exApron + '</div>' +
      '<div class="blk"><p class="blk__t">일간으로 본 사이</p>' +
      '<p>' + e(myName) + '의 일간은 <b>' + Uu.STEMS[myStem] + ' ' + B.stems[myStem].ko + '</b>, ' + e(exName) + '의 일간은 <b>' + Uu.STEMS[exStem] + ' ' + B.stems[exStem].ko + '</b>이다.</p>' +
      '<p>' + elementLine(my, ex) + '</p>' +
      '<p class="muted">' + B.stems[myStem].self + '</p>' +
      '</div>' +
      '<div class="blk"><p class="blk__t">일지로 본 사이</p>' +
      '<p>' + relLine(my, ex) + '</p>' +
      '<div class="tags"><span class="tag tag--gold">일지 ' + (dRel.type === 'none' ? '무관' : dRel.label) + '</span>' +
      '<span class="tag">일간 ' + sRel.label + '</span>' +
      (fill.length ? '<span class="tag tag--gold">오행 보완 ' + fill.length + '곳</span>' : '<span class="tag">오행 보완 없음</span>') +
      '</div>' +
      '</div>' +
      '<div class="blk"><p class="blk__t">오행의 분포</p>' +
      '<p class="muted">' + e(myName) + '</p>' + Uu.ohaengBars(my) +
      '<p class="muted" style="margin-top:10px">' + e(exName) + '</p>' + Uu.ohaengBars(ex) +
      '</div>';

    /* ── 일곱 자리 ─────────────────────── */
    var parts = [];

    /* 01 첫인상 */
    parts.push({
      n: '01', title: '두 사람의 첫인상', sub: '일간과 일지가 서로를 어떻게 보는가',
      badges: [{ t: B.stems[myStem].ko, k: 'gold' }, { t: B.stems[exStem].ko }],
      teaser: '나를 보는 상대의 눈과, 상대를 보는 내 눈이 다르다. 두 사람 일간의 관계가 <b class="mask">●</b>이라 처음 만난 자리에서 이미 <b class="mask">●</b> 쪽이 먼저 움직였다.',
      body:
        (myStem === exStem
          ? '<p>' + e(myName) + Uu.josa(myName, 'gwa') + ' ' + e(exName) + '의 일간이 모두 <b>' + Uu.STEMS[myStem] + ' ' + B.stems[myStem].ko + '</b> — ' + B.stems[myStem].img + '. ' + B.stems[myStem].self + '</p>'
          : '<p>' + e(myName) + '의 일간은 <b>' + Uu.STEMS[myStem] + ' ' + B.stems[myStem].ko + '</b> — ' + B.stems[myStem].img + '. ' + B.stems[myStem].self + '</p>' +
            '<p>' + e(exName) + '의 일간은 <b>' + Uu.STEMS[exStem] + ' ' + B.stems[exStem].ko + '</b> — ' + B.stems[exStem].img + '. ' + B.stems[exStem].self + '</p>') +
        '<p>두 사람 천간의 관계는 <b>' + sRel.label + '</b>' + (/다$/.test(sRel.label) ? '.' : '이다.') + ' ' + elementLine(my, ex) + '</p>' +
        (myB === exB
          ? '<p>두 사람의 일지가 모두 <b>' + Uu.BRANCHES[myB] + '</b> — ' + B.branches[myB].img + '. ' + B.branches[myB].self + ' 같은 결이라 말하지 않아도 통하는 대신, 같은 자리에서 같이 막힌다.</p>'
          : '<p>일지는 <b>' + Uu.BRANCHES[myB] + '</b>' + Uu.josa(Uu.BRANCHES_KO[myB], 'gwa') + ' <b>' + Uu.BRANCHES[exB] + '</b>. ' +
            (dRel.type === 'none' ? '특별한 합도 충도 없어, 서로의 사정을 천천히 알아 가는 사이.' : sRel.key === '생' ? '한쪽이 먼저 손을 내미는 자리에서 관계가 시작된다.' : '처음부터 서로의 결이 드러나 빨리 가까워지거나 빨리 어긋난다.') +
            ' ' + B.branches[myB].self + ' ' + B.branches[exB].self + '</p>') +
        '<blockquote>“' + (dRel.type === '합' || dRel.type === '삼합' ? '두 사람 사이에 줄이 이미 하나 걸려 있구나.' : '줄은 있는데, 한쪽이 자꾸 놓으려 하는구나.') + '”<span>— 청람 도령</span></blockquote>'
    });

    /* 02 끌리는 이유 · 부딪히는 지점 */
    var hardRels = rels.filter(function (r) { return r.type === '충' || r.type === '형' || r.type === '원진'; });
    var goodRels = rels.filter(function (r) { return r.type === '합' || r.type === '삼합'; });
    parts.push({
      n: '02', title: '끌리는 이유와 부딪히는 지점', sub: '오행과 지지가 어디서 당기고 어디서 걸리는가',
      badges: [{ t: '합 ' + goodRels.length }, { t: '충·형 ' + hardRels.length, k: 'bad' }].concat(fill.length ? [{ t: fill.map(function (f) { return f.el; }).join('·') + ' 보완', k: 'gold' }] : []),
      teaser: '끌리는 이유와 부딪히는 이유가 같은 자리에서 나온다. 두 사람 사이에 <b class="mask">●</b>이 <b class="mask">●</b>곳, <b class="mask">●</b>이 <b class="mask">●</b>곳 걸려 있다.',
      body:
        '<p>' + (sRel.key === '생'
          ? '끌리는 이유는 <b>기운이 통하기 때문</b>이다. ' + (sRel.dir === 'out' ? e(exName) + '가 내 기운을 받아 편해지고, 그 편안함이 나를 다시 부른다.' : e(exName) + '의 기운이 내게로 흘러 들어와 내가 그 앞에서 숨을 고른다.')
          : sRel.key === '극'
            ? '끌리는 이유는 <b>긴장</b>이다. ' + (sRel.dir === 'out' ? '내가 누르는 쪽이라 상대가 긴장하고, 그 긴장이 나를 자극한다.' : '상대가 나를 누르는 쪽이라, 나는 자꾸 잘 보이고 싶어진다.')
            : '끌리는 이유는 <b>닮음</b>이다. 같은 기운이라 설명하지 않아도 통한다.') + '</p>' +
        (fill.length ? '<p>오행은 이렇게 채워 준다. ' + fill.map(function (f) {
          return e(exName) + '의 원국에 <b>' + f.el + '</b>' + Uu.josa(f.el, 'i') + ' ' + f.n + '글자 있어, 내게 모자란 ' + f.el + ' 기운을 메워 준다.';
        }).join(' ') + '</p>' : '<p>오행이 서로를 크게 메워 주지는 않는다. 같은 자리에서 같이 마르고 같이 채워야 하는 사이.</p>') +
        (sameLack.length ? '<p>둘 다 <b>' + sameLack.join('·') + '</b>' + Uu.josa(sameLack[sameLack.length - 1], 'i') + ' 거의 없다. 이 기운이 비는 때 두 사람이 같이 흔들린다. 돈이든 건강이든, 같은 달에 같이 무너지는 패턴이 나온다.</p>' : '') +
        '<p><b>부딪히는 지점</b>은 ' + (hardRels.length
          ? hardRels.slice(0, 3).map(function (r) {
            return '내 ' + { year: '연주', month: '월주', day: '일주', hour: '시주' }[r.mine] + ' ' + Uu.BRANCHES[r.myB] + '와 ' + e(exName) + '의 ' + { year: '연주', month: '월주', day: '일주', hour: '시주' }[r.theirs] + ' ' + Uu.BRANCHES[r.exB] + '의 <b>' + r.label + '</b>';
          }).join(', ') + '. 여기서 나오는 말다툼은 감정이 아니라 <b>기운이 부딪히는 소리</b>다.'
          : '두 원국 사이에 충·형이 거의 없다. 부딪히는 일이 적은 대신, 쌓인 서운함을 꺼낼 자리가 없다.') + '</p>' +
        '<p>' + (starsInEx.length ? e(exName) + '의 원국에 내 배우자성이 <b>' + starsInEx.length + '글자</b> 있다. 상대는 나를 ‘가족이 될 사람’으로 먼저 인식한다.' : e(exName) + '의 원국에 내 배우자성이 뚜렷하지 않다. 상대는 나를 편한 사람으로 보지만, 결혼을 떠올리는 데 시간이 걸린다.') + '</p>'
    });

    /* 03 강점 */
    parts.push({
      n: '03', title: '이 궁합의 강점', sub: '두 사람이 같이 있을 때 실제로 좋아지는 것',
      badges: goodRels.length ? [{ t: '합 ' + goodRels.length + '곳', k: 'gold' }] : [{ t: '합 없음' }],
      teaser: '두 사람이 같이 있으면 <b class="mask">●</b>이 좋아진다. 그 이유는 원국에 <b class="mask">●</b>이 있기 때문이다.',
      body:
        (goodRels.length
          ? '<p>두 원국 사이에 <b>합과 삼합이 ' + goodRels.length + '곳</b> 있다. ' + goodRels.slice(0, 4).map(function (r) {
            return '내 ' + { year: '연주', month: '월주', day: '일주', hour: '시주' }[r.mine] + ' ' + Uu.BRANCHES[r.myB] + ' ↔ ' + e(exName) + ' ' + { year: '연주', month: '월주', day: '일주', hour: '시주' }[r.theirs] + ' ' + Uu.BRANCHES[r.exB] + ' <b>' + r.label + '</b>';
          }).join(', ') + '. 이런 자리는 같이 결정을 내릴 때 힘이 두 배가 된다.</p>'
          : '<p>두 원국에 합이 많지 않다. 대신 <b>충돌도 적다</b>. 요란하지 않게 오래 가는 궁합은 이런 쪽이다. 강점은 ‘같이 있어도 지치지 않는다’는 데 있다.</p>') +
        '<p>' + (fill.length
          ? '오행으로는 ' + fill.map(function (f) { return f.el; }).join('·') + '이 채워진다. ' + e(myName) + '가 무너질 때 ' + e(exName) + '가 그 자리를 받쳐 주는 구조다.'
          : '오행이 서로를 받쳐 주는 힘은 약하다. 대신 둘 다 스스로 서는 사람이라, 한쪽이 무너져도 다른 쪽이 무너지지 않는다.') + '</p>' +
        '<p>' + (my.hasTime && ex.pillars.hour ? '시주까지 맞춰 보니 ' + B.branches[my.pillars.hour.branch].img + '와 ' + B.branches[ex.pillars.hour.branch].img + '가 만난다. 두 사람이 늦은 시간에 나누는 이야기가 이 관계의 진짜 바닥이다.' : e(exName) + '의 시간을 몰라도, 일주와 월주만으로 이 관계의 뼈대는 충분히 보인다.') + '</p>' +
        '<blockquote>“같이 있으면 일이 풀리는 자리가 있다. 두 사람은 그 자리에 가깝다.”<span>— 청람 도령</span></blockquote>'
    });

    /* 04 위기가 오는 때 */
    var hardList = hardMonths.slice(0, 3);
    parts.push({
      n: '04', title: '위기가 오는 때', sub: '2027년, 두 사람 사이가 흔들리는 달',
      badges: hardList.length ? hardList.map(function (h) { return { t: Uu.monthName(h.m), k: 'bad' }; }) : [{ t: '큰 충 없음' }],
      teaser: '2027년에 두 사람 사이가 흔들리는 달은 <b class="mask">●월</b>과 <b class="mask">●월</b>이다. 이때는 <b class="mask">●</b>를 꺼내면 안 된다.',
      body:
        (hardList.length
          ? '<p>2027 정미년 열두 달을 두 사람 일지에 하나씩 대 보았다. 걸리는 달은 이렇다.</p>' +
            '<table><tr><th>달</th><th>걸리는 자리</th><th>조심할 것</th></tr>' +
            hardList.map(function (h) {
              return '<tr><td class="mn">' + Uu.monthName(h.m) + '</td><td>' + h.who + ' 일지에 ' + (h.rel.label || '압박') + '</td><td>' + (h.rel.label === '충' ? '헤어지자는 말, 큰 결정' : h.rel.label === '형' ? '말투, 가족 문제' : '연락 두절, 오해') + '</td></tr>';
            }).join('') + '</table>' +
            '<p>이 달에는 <b>관계를 정리하는 말</b>을 꺼내지 않는 것이 좋다. 충과 형이 오는 달은 감정이 실제보다 크게 들린다. 같은 말도 다음 달에 하면 다르게 닿는다.</p>'
          : '<p>2027년에는 두 사람 일지에 정면으로 부딪히는 달이 드물다. 흔들림은 밖에서 온다. 일과 돈, 가족 쪽 문제가 관계로 번지는 해다.</p>' +
            '<p>그래도 마음이 무거워지는 달은 있다. ' + (myMonths.slice().sort(function (a, b) { return a.score - b.score; })[0] ? Uu.monthName(myMonths.slice().sort(function (a, b) { return a.score - b.score; })[0].month) : '연말') + ' 무렵, 내 쪽 기운이 눌린다. 그때 상대의 무심함이 크게 느껴진다.</p>') +
        '<p>싸움이 났을 때 이 궁합의 해법은 <b>' + (sRel.key === '극' ? '한 발 물러나 말을 줄이는 것' : '먼저 연락하는 것') + '</b>이다. ' +
        (sRel.key === '극' ? '누르는 쪽이 먼저 사과하면 관계가 살아난다.' : '한쪽이 먼저 손을 내밀면 상대는 반드시 받는다.') + '</p>'
    });

    /* 05 결혼·동거 */
    var marryMonths = myMonths.filter(function (mo) {
      var r = Uu.branchRel(mo.branch, myB);
      var r2 = Uu.branchRel(mo.branch, exB);
      return (r.type === '합' || r.type === '삼합') && (r2.type === '합' || r2.type === '삼합' || r2.type === 'none');
    }).map(function (mo) { return mo.month; });
    if (!marryMonths.length) {
      marryMonths = myMonths.filter(function (mo) {
        var r = Uu.branchRel(mo.branch, myB);
        return r.type === '합' || r.type === '삼합';
      }).map(function (mo) { return mo.month; });
    }
    var sw = Uu.saewoonOf(2027);
    var swRel = Uu.branchRel(sw.branch, myB);
    parts.push({
      n: '05', title: '결혼·동거로 이어질 때', sub: '배우자궁과 2027 세운이 만나는 자리',
      badges: [{ t: '배우자궁 ' + Uu.BRANCHES[myB] }, { t: '2027 ' + Uu.BRANCHES[sw.branch] + (swRel.type === 'none' ? ' 무관' : ' ' + swRel.label), k: swRel.type === '합' ? 'gold' : '' }],
      teaser: '결혼 얘기가 나오는 달은 <b class="mask">●월</b> 무렵이다. 두 사람 배우자궁이 <b class="mask">●</b>이라, 그때가 아니면 말이 잘 안 붙는다.',
      body:
        '<p>' + e(myName) + '의 배우자궁은 일지 <b>' + Uu.BRANCHES[myB] + ' ' + B.branches[myB].img + '</b>다. ' + B.branches[myB].self + '</p>' +
        '<p>' + e(exName) + '의 배우자궁은 <b>' + Uu.BRANCHES[exB] + ' ' + B.branches[exB].img + '</b>. ' + B.branches[exB].self + '</p>' +
        '<p>2027 정미년의 <b>未</b>가 내 배우자궁에 ' + (swRel.type === 'none' ? '직접 닿지는 않는다' : swRel.label + '으로 닿는다') + '. ' +
        (swRel.type === '합' || swRel.type === '삼합'
          ? '이 해에 관계를 공식화하려는 마음이 자연스럽게 올라온다. 말을 꺼내기에 나쁘지 않은 해다.'
          : swRel.type === '충' || swRel.type === '형'
            ? '이 해에 결혼 얘기를 꺼내면 자리나 시기 문제로 부딪히기 쉽다. 결론을 서두르지 말고 조건을 맞추는 해로 쓰는 편이 낫다.'
            : '세운이 배우자궁을 크게 건드리지 않는다. 관계는 관계대로 두고, 각자의 일을 정리하는 해가 된다.') + '</p>' +
        '<p>' + (marryMonths.length
          ? '두 사람 일지에 합이 걸리는 달은 <b>' + marryMonths.map(function (m) { return Uu.monthName(m); }).join(' · ') + '</b>이다. 이 달에 만나는 자리, 소개, 상견례 이야기가 자연스럽다.'
          : '두 사람 일지에 합이 걸리는 달이 2027년에는 뚜렷하지 않다. 결혼보다는 같이 사는 방식, 돈 문제, 집 문제를 정리하는 쪽이 먼저다.') + '</p>' +
        '<p>' + (score >= 74 ? '점수로 보아 이 관계는 <b>제도로 묶을수록 안정</b>된다. 애매하게 두면 양쪽 다 불안해한다.' : '점수로 보아 이 관계는 <b>서두르면 어긋난다</b>. 결혼은 관계가 익은 뒤에, 조건을 문서로 남기는 쪽이 안전하다.') + '</p>'
    });

    /* 06 점수 구성 */
    var comp = [
      { k: '일지 관계', v: dRel.type === 'none' ? '무관' : dRel.label, p: (REL_SCORE[dRel.type] || 0) + (myB === exB && dRel.type === 'none' ? 5 : 0) },
      { k: '일간 관계', v: sRel.label, p: Math.round(sRel.point * 2.4) },
      { k: '오행 보완', v: fill.length ? fill.map(function (f) { return f.el; }).join('·') : '없음', p: Math.min(15, fill.length * 5) },
      { k: '같이 비는 오행', v: sameLack.length ? sameLack.join('·') : '없음', p: -Math.min(9, sameLack.length * 3) },
      { k: '배우자성', v: '상대 원국 ' + starsInEx.length + ' · 내 원국 ' + starsInMy.length, p: Math.min(10, starsInEx.length * 3 + starsInMy.length * 2) },
      { k: '기본', v: '두 원국 대조', p: 58 }
    ];
    var sumLines = comp.map(function (x) {
      return '<tr><td>' + x.k + '</td><td>' + e(x.v) + '</td><td><b>' + (x.p > 0 ? '+' + x.p : x.p) + '</b></td></tr>';
    }).join('');
    parts.push({
      n: '06', title: '점수와 등급의 의미', sub: '왜 이 점수가 나왔는지 그대로 공개한다',
      badges: [{ t: score + '점', k: 'gold' }, { t: band.label }],
      teaser: '이 궁합의 점수는 <b class="mask">●●</b>점이다. 점수를 깎은 자리는 <b class="mask">●</b>이고, 올린 자리는 <b class="mask">●</b>다.',
      body:
        '<table><tr><th>항목</th><th>내용</th><th>점수</th></tr>' + sumLines +
        '<tr><td><b>합계</b></td><td>' + band.label + '</td><td><b>' + score + '</b></td></tr></table>' +
        '<p>이 점수는 <b>사람의 값이 아니다</b>. 두 원국이 서로를 얼마나 받쳐 주는지, 어디서 걸리는지를 숫자로 옮긴 것뿐이다. 25점 아래로 내려가지 않고 95점 위로 올라가지 않는 이유도, 어떤 사이든 살릴 자리는 남아 있기 때문이다.</p>' +
        '<p>' + (score >= 85 ? '85점 위는 흔치 않다. 이 정도면 두 사람 다 “이 사람이다”라는 말을 쉽게 못 지운다.'
          : score >= 74 ? '74점 위는 좋은 축이다. 크게 부딪히는 자리가 적고, 같이 있을 때 서로의 기운이 는다.'
            : score >= 63 ? '63점 안팎은 평범한 궁합이다. 노력으로 채워지는 자리와 그렇지 않은 자리가 반반이다.'
              : score >= 52 ? '52점 안팎은 손볼 곳이 있는 궁합이다. 좋아하는 마음만으로는 오래 못 가고, 규칙이 필요하다.'
                : '50점 아래는 엇갈리는 궁합이다. 끌림이 강해도 같이 살면 매일 같은 자리에서 넘어진다.') + '</p>' +
        '<p class="muted">계산 기준 — 두 사람의 연·월·일·시 기둥, 지지의 합·충·형·원진·해, 천간의 합·생·극, 오행 글자 수, 배우자성의 유무. 상대의 시간을 몰라도 일주·월주만으로 절반은 결정된다.</p>'
    });

    /* 07 처방 */
    var rules = [];
    rules.push(sRel.key === '생' && sRel.dir === 'out'
      ? '먼저 챙기는 쪽이 나다. 그게 억울해지면 이 관계가 흔들린다. 한 달에 한 번은 내가 받는 날을 만들어라.'
      : sRel.key === '생' && sRel.dir === 'in'
        ? '받는 쪽이 나다. 받기만 하면 상대가 마른다. 같은 크기로 돌려주는 계산을 해 두어라.'
        : sRel.key === '극'
          ? '누르는 말을 줄여라. “네가 왜 그래” 대신 “나는 이게 힘들어”로 말을 바꾸면 같은 내용이 다르게 닿는다.'
          : '닮은 사람끼리다. 같은 약점을 같이 갖고 있으니, 둘 다 못 하는 일은 밖에 사람을 두고 맡겨라.');
    rules.push(dRel.type === '충' || dRel.type === '형' || dRel.type === '원진'
      ? '부딪히는 달에는 결론을 미뤄라. 감정이 오른 날의 결정은 다음 달에 반드시 뒤집힌다.'
      : '부딪히는 일이 적은 대신 서운함이 쌓인다. 한 달에 한 번, 불만을 꺼내는 자리를 정해 두어라.');
    if (fill.length) rules.push('같이 있으면 ' + fill.map(function (f) { return f.el; }).join('·') + ' 기운이 채워진다. ' + fill.map(function (f) { return B.elem[f.el].need; }).join(', ') + ' 같은 일을 같이 하면 관계가 실제로 좋아진다.');
    else rules.push('서로의 오행을 메워 주지 못한다. 각자 부족한 기운을 따로 채워야 한다. ' + B.elem[Uu.lacking(my, 1)[0]].need + ' 쪽으로 내 생활을 먼저 고쳐라.');
    if (sameLack.length) rules.push('둘 다 ' + sameLack.join('·') + '이 없다. 이 기운이 비는 달에 같이 무리하지 마라. 한 사람이 흔들릴 때 다른 사람이 같이 흔들리면 관계가 크게 다친다.');
    rules.push('돈 이야기는 ' + (my.counts.counts['금'] >= 2 ? '명확하게 문서로' : '말로 하지 말고 숫자로') + ' 남겨라. 이 궁합은 돈 문제로 조용히 상하는 쪽이다.');
    rules.push('2027년에는 ' + (hardList.length ? hardList.map(function (h) { return Uu.monthName(h.m); }).join('·') : '연말') + '에 큰 결정을 피하고, ' + (marryMonths.length ? marryMonths.slice(0, 2).map(function (m) { return Uu.monthName(m); }).join('·') : '봄') + '에 중요한 이야기를 꺼내라.');

    parts.push({
      n: '07', title: '청람 도령의 처방', sub: '이 관계를 오래 끌고 가는 다섯 가지',
      badges: [{ t: band.label, k: 'gold' }],
      teaser: '이 궁합에는 규칙이 <b class="mask">●</b>가지 필요하다. 그중 첫째는 <b class="mask">●</b>이고, 마지막은 <b class="mask">●</b>이다.',
      body: '<p>줄은 이미 걸려 있다. 끊어지지 않게 잡는 법을 적어 둔다.</p><ul>' +
        rules.slice(0, 5).map(function (r) { return '<li>' + r + '</li>'; }).join('') +
        '</ul><blockquote>“궁합은 점수가 아니라 규칙이다. 규칙을 지키는 사람끼리는 50점도 오래 간다.”<span>— 청람 도령</span></blockquote>'
    });

    var meta = '<span><b>' + e(myName) + '</b> ' + my.solar.y + '.' + Uu.pad(my.solar.m) + '.' + Uu.pad(my.solar.d) +
      (my.hasTime ? ' ' + Uu.jisiOf(my) : ' 시간 모름') + ' · ' + Uu.pillarsLine(my) + '</span><br>' +
      '<span><b>' + e(exName) + '</b> ' + ex.solar.y + '.' + Uu.pad(ex.solar.m) + '.' + Uu.pad(ex.solar.d) + ' · ' + Uu.pillarsLine(ex) + '</span>';

    return {
      score: score,
      grade: { key: band.key, label: band.label },
      badge: '두 사람 궁합 · 25~95',
      who: e(myName) + ' · ' + e(exName),
      verdictLine: verdictLine,
      nums: [
        { k: '일지', v: dRel.type === 'none' ? '무관' : dRel.label, gold: dRel.type === '합' || dRel.type === '삼합' },
        { k: '일간', v: sShort },
        { k: '오행 보완', v: fill.length ? fill.length + '곳' : '없음', gold: fill.length > 0 }
      ],
      title: '<b>' + e(myName) + '</b> · <b>' + e(exName) + '</b>의 궁합',
      meta: meta,
      freeHtml: freeHtml,
      parts: parts,
      paidTitle: j(myName, 'gwa') + ' ' + j(exName, 'ui') + ' 사이, 여기서부터는 청람 도령의 본 이야기다',
      paidSub: '끌리는 이유부터 결혼으로 이어지는 달까지, 일곱 자리를 하나하나 짚었다.'
    };
  }

  global.BK_PRODUCT = {
    id: 'compat',
    title: '두 사람 궁합',
    master: '청람 도령',
    kind: '緣',
    people: 2,
    price: 17900,
    listPrice: 39000,
    payTitle: '두 사람 궁합 전체 풀이 열기',
    teaserHint: '앞 문단은 그대로 읽힙니다. 달과 날짜, 이름만 가렸습니다.',
    loadSteps: [
      '두 사람의 생년월일을 절기 시각에 맞추는 중',
      '일간과 일지를 마주 세우는 중',
      '두 원국의 합과 충을 세는 중',
      '2027년 열두 달의 문을 여는 중',
      '청람 도령의 문장을 고르는 중'
    ],
    analyse: analyse,
    say: say
  };
})(window);
