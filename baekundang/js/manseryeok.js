/* 만세력 계산 엔진 — 백운당 2027 신년운세
   · 연주: 입춘 절입 시각 기준
   · 월주: 12절(節) 절입 시각 기준
   · 일주: 1900년 기준 일진 역산 (JDN + 49) % 60
   · 시주: 일간에 따른 시간두법
   · 음력→양력: KARI(한국천문연구원) 기준 변환표 (vendor)
   기준: 한국 표준시(UTC+9), 자정(00:00) 일 경계, 진태양시 보정 없음. */
(function (global) {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var ELEMENTS = ['목', '화', '토', '금', '수'];
  var ELEMENTS_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var STEM_ELEM = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var STEM_YANG = [true, false, true, false, true, false, true, false, true, false];
  var BRANCH_ELEM = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  var BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];
  var ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

  var TERM_BRANCH = {
    '입춘': 2, '경칩': 3, '청명': 4, '입하': 5, '망종': 6, '소서': 7,
    '입추': 8, '백로': 9, '한로': 10, '입동': 11, '대설': 0, '소한': 1
  };
  var TERM_ORDER = ['소한', '입춘', '경칩', '청명', '입하', '망종',
                    '소서', '입추', '백로', '한로', '입동', '대설'];

  /* ── 기본 유틸 ─────────────────────────────── */
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy +
      Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function cycleIndex(y, m, d) {
    /* 2002-11-04 = 丙子(12). JDN 2452583 ≡ 23 mod 60 → +49 */
    return ((jdn(y, m, d) + 49) % 60 + 60) % 60;
  }

  function termDate(year, name) {
    var table = global.JEOLGI;
    if (!table || !table[year] || !table[year][name]) return null;
    var s = table[year][name]; // "YYYY-MM-DDTHH:MM" (KST)
    var p = s.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    return new Date(+p[1], +p[2] - 1, +p[3], +p[4], +p[5], 0, 0);
  }

  function sajuYear(date) {
    var t = termDate(date.getFullYear(), '입춘');
    if (!t) return date.getFullYear();
    return date < t ? date.getFullYear() - 1 : date.getFullYear();
  }

  function yearPillarOf(date) {
    var y = sajuYear(date);
    var idx = ((y - 4) % 60 + 60) % 60;
    return { stem: idx % 10, branch: idx % 12, year: y, index: idx };
  }

  function monthPillarOf(date) {
    var y = date.getFullYear();
    var best = null;
    [y - 1, y].forEach(function (yy) {
      TERM_ORDER.forEach(function (name) {
        var t = termDate(yy, name);
        if (t && t <= date && (!best || t > best.time)) {
          best = { time: t, branch: TERM_BRANCH[name], term: name, year: yy };
        }
      });
    });
    if (!best) return null;
    var yp = yearPillarOf(date);
    var inMonthStem = (yp.stem % 5) * 2 + 2; // 甲己丙寅 · 乙庚戊寅 · 丙辛庚寅 · 丁壬壬寅 · 戊癸甲寅
    var offset = ((best.branch - 2) % 12 + 12) % 12;
    return {
      stem: (inMonthStem + offset) % 10,
      branch: best.branch,
      term: best.term,
      termTime: best.time
    };
  }

  function hourBranch(hour) {
    return Math.floor(((hour + 1) % 24) / 2);
  }

  function hourPillarOf(dayStem, hour) {
    var b = hourBranch(hour);
    var jaStem = (dayStem % 5) * 2; // 甲己甲子 · 乙庚丙子 · 丙辛戊子 · 丁壬庚子 · 戊癸壬子
    return { stem: (jaStem + b) % 10, branch: b };
  }

  /* ── 음력 변환 (KARI 표 기준) ─────────────────── */
  function lunarToSolar(y, m, d, leap) {
    if (!global.KoreanLunarCalendar) return null;
    var c = new global.KoreanLunarCalendar();
    if (!c.setLunarDate(y, m, d, !!leap)) return null;
    var s = c.getSolarCalendar();
    return { y: s.year, m: s.month, d: s.day };
  }

  function solarToLunar(y, m, d) {
    if (!global.KoreanLunarCalendar) return null;
    var c = new global.KoreanLunarCalendar();
    if (!c.setSolarDate(y, m, d)) return null;
    return c.getLunarCalendar();
  }

  /* ── 오행 · 십신 ─────────────────────────────── */
  function tenGod(dayStem, otherStem) {
    var de = STEM_ELEM[dayStem], oe = STEM_ELEM[otherStem];
    var samePolarity = STEM_YANG[dayStem] === STEM_YANG[otherStem];
    var di = ELEMENTS.indexOf(de), oi = ELEMENTS.indexOf(oe);
    if (de === oe) return samePolarity ? '비견' : '겁재';
    if ((di + 1) % 5 === oi) return samePolarity ? '식신' : '상관';
    if ((di + 2) % 5 === oi) return samePolarity ? '편재' : '정재';
    if ((oi + 2) % 5 === di) return samePolarity ? '편관' : '정관';
    if ((oi + 1) % 5 === di) return samePolarity ? '편인' : '정인';
    return '';
  }

  function countElements(pillars) {
    var counts = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
    var letters = 0;
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      counts[STEM_ELEM[p.stem]] += 1;
      counts[BRANCH_ELEM[p.branch]] += 1;
      letters += 2;
    });
    var ratio = {};
    ELEMENTS.forEach(function (e) { ratio[e] = letters ? counts[e] / letters : 0; });
    var missing = ELEMENTS.filter(function (e) { return counts[e] === 0; });
    var sorted = ELEMENTS.slice().sort(function (a, b) {
      return counts[b] - counts[a] || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b);
    });
    return { counts: counts, ratio: ratio, letters: letters, missing: missing, strongest: sorted[0], weakest: sorted[4] };
  }

  /* ── 지지 관계 ──────────────────────────────── */
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var HYEONG_PAIRS = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
  var WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
  var HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
  var SAMHAP = [
    { group: [2, 6, 10], elem: '화' },
    { group: [11, 3, 7], elem: '목' },
    { group: [8, 0, 4], elem: '수' },
    { group: [5, 9, 1], elem: '금' }
  ];

  function includes(pair, a, b) {
    return (pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a);
  }

  function branchRelation(a, b) {
    if (a === b) {
      if ([4, 6, 9, 11].indexOf(a) >= 0) return { type: '형', label: '자형' };
      return null;
    }
    for (var i = 0; i < CHUNG.length; i++) if (includes(CHUNG[i], a, b)) return { type: '충', label: '충' };
    for (var j = 0; j < HAP.length; j++) if (includes(HAP[j], a, b)) return { type: '합', label: '육합' };
    for (var k = 0; k < HYEONG_PAIRS.length; k++) if (includes(HYEONG_PAIRS[k], a, b)) return { type: '형', label: '형' };
    for (var l = 0; l < WONJIN.length; l++) if (includes(WONJIN[l], a, b)) return { type: '원진', label: '원진' };
    for (var m = 0; m < HAE.length; m++) if (includes(HAE[m], a, b)) return { type: '해', label: '해' };
    for (var n = 0; n < SAMHAP.length; n++) {
      var g = SAMHAP[n].group;
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return { type: '삼합', label: SAMHAP[n].elem + ' 삼합' };
    }
    return null;
  }

  /* ── 사주 세우기 ────────────────────────────── */
  function buildChart(input) {
    /* input: {y,m,d, hour|null, calendar:'solar'|'lunar', leap:boolean} */
    if (!input) return null;
    var cy = input.y, cm = input.m, cd = input.d;
    var lunarInfo = null;
    if (input.calendar === 'lunar') {
      var conv = lunarToSolar(cy, cm, cd, input.leap);
      if (!conv) return { error: 'lunar_invalid' };
      lunarInfo = { y: cy, m: cm, d: cd, leap: !!input.leap };
      cy = conv.y; cm = conv.m; cd = conv.d;
    } else {
      var l = solarToLunar(cy, cm, cd);
      if (l) lunarInfo = { y: l.year, m: l.month, d: l.day, leap: !!l.intercalation };
    }
    var hasTime = input.hour !== null && input.hour !== undefined;
    var date = new Date(cy, cm - 1, cd, hasTime ? input.hour : 12, 0, 0, 0);
    if (!global.JEOLGI || !global.JEOLGI[cy]) return { error: 'range' };

    var yp = yearPillarOf(date);
    var mp = monthPillarOf(date);
    var dp = cycleIndex(cy, cm, cd);
    var dayStem = dp % 10, dayBranch = dp % 12;
    var hp = hasTime ? hourPillarOf(dayStem, input.hour) : null;

    var pillars = {
      year: { stem: yp.stem, branch: yp.branch },
      month: { stem: mp.stem, branch: mp.branch },
      day: { stem: dayStem, branch: dayBranch },
      hour: hp ? { stem: hp.stem, branch: hp.branch } : null
    };
    var counts = countElements(pillars);

    var labels = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      labels[k] = {
        stemGod: k === 'day' ? '일간(나)' : tenGod(dayStem, p.stem),
        branchGod: tenGod(dayStem, BRANCH_MAIN_STEM[p.branch])
      };
    });

    return {
      solar: { y: cy, m: cm, d: cd },
      lunar: lunarInfo,
      hasTime: hasTime,
      hour: hasTime ? input.hour : null,
      pillars: pillars,
      labels: labels,
      dayMaster: { stem: dayStem, branch: dayBranch, element: STEM_ELEM[dayStem] },
      counts: counts,
      yearPillarYear: yp.year
    };
  }

  /* ── 2027 정미년 세운 ───────────────────────── */
  function saewoon(year) {
    var idx = ((year - 4) % 60 + 60) % 60;
    return { year: year, stem: idx % 10, branch: idx % 12, index: idx };
  }

  function relationsWith(chart, branch) {
    /* 같은 지지·같은 관계가 여러 기둥에서 겹치면 한 줄로 묶는다(삼합 3중 반복 방지) */
    var found = [], index = {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = chart.pillars[k];
      if (!p) return;
      var r = branchRelation(branch, p.branch);
      if (!r) return;
      var key = r.type + '|' + p.branch;
      if (index[key]) {
        index[key].count += 1;
        index[key].pillars.push(k);
        return;
      }
      var item = { pillar: k, pillars: [k], count: 1, type: r.type, label: r.label, branch: p.branch };
      index[key] = item;
      found.push(item);
    });
    /* 세운 천간과 일간의 관계는 십신으로 따로 본다 */
    return found;
  }

  /* 세운 · 월운 점수 */
  var TG_SCORE = { '비견': 0, '겁재': -1, '식신': 2, '상관': 0.5, '편재': 1, '정재': 2, '편관': -1, '정관': 1.5, '편인': -0.5, '정인': 1 };
  var REL_SCORE = { '충': -1.5, '합': 1.5, '형': -1.5, '원진': -1, '해': -0.5, '삼합': 2 };

  function monthCalendar(chart, year) {
    var list = [];
    for (var m = 1; m <= 12; m++) {
      var mid = new Date(year, m - 1, 15, 12, 0, 0, 0);
      var mp = monthPillarOf(mid);
      var tg = tenGod(chart.dayMaster.stem, mp.stem);
      var rels = relationsWith(chart, mp.branch);
      var score = TG_SCORE[tg] || 0;
      rels.forEach(function (r) { score += (REL_SCORE[r.type] || 0) * (r.type === '삼합' ? 1 : 1); });
      var money = (tg === '편재' || tg === '정재') ? 3 : (tg === '식신' ? 2 : (tg === '상관' ? 1 : 0));
      if (rels.some(function (r) { return r.type === '합' || r.type === '삼합'; })) money += 1;
      list.push({
        month: m,
        stem: mp.stem,
        branch: mp.branch,
        term: mp.term,
        tenGod: tg,
        relations: rels,
        score: Math.round(score * 10) / 10,
        money: money,
        grade: score >= 2 ? '길' : (score <= -1 ? '주의' : '무난')
      });
    }
    return list;
  }

  function summarizeYear(chart, year) {
    var sw = saewoon(year);
    var tg = tenGod(chart.dayMaster.stem, sw.stem);
    var branchGod = tenGod(chart.dayMaster.stem, BRANCH_MAIN_STEM[sw.branch]);
    var rels = relationsWith(chart, sw.branch);
    var months = monthCalendar(chart, year);
    var best = months.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var worst = months.slice().sort(function (a, b) { return a.score - b.score; })[0];
    var moneyMonths = months.slice().sort(function (a, b) { return b.money - a.money || b.score - a.score; });
    var chung = months.filter(function (mo) {
      return mo.relations.some(function (r) { return r.type === '충'; });
    });
    var moveMonths = chung.length ? chung : months.filter(function (mo) {
      return mo.score >= 1 && mo.relations.some(function (r) { return r.type === '합' || r.type === '삼합'; });
    });
    return {
      saewoon: sw,
      tenGod: tg,
      branchGod: branchGod,
      relations: rels,
      months: months,
      best: best,
      worst: worst,
      moneyTop: moneyMonths[0],
      moveMonths: moveMonths
    };
  }

  global.Manseryeok = {
    STEMS: STEMS, STEMS_KO: STEMS_KO, BRANCHES: BRANCHES, BRANCHES_KO: BRANCHES_KO,
    ELEMENTS: ELEMENTS, ELEMENTS_HANJA: ELEMENTS_HANJA,
    STEM_ELEM: STEM_ELEM, BRANCH_ELEM: BRANCH_ELEM, BRANCH_MAIN_STEM: BRANCH_MAIN_STEM,
    ANIMALS: ANIMALS, TERM_ORDER: TERM_ORDER,
    termDate: termDate,
    tenGod: tenGod,
    branchRelation: branchRelation,
    buildChart: buildChart,
    saewoon: saewoon,
    relationsWith: relationsWith,
    monthCalendar: monthCalendar,
    summarizeYear: summarizeYear,
    jdn: jdn
  };
})(window);
