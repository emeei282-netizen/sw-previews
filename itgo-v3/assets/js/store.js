/* =========================================================================
   잇고 ITGO v3 — 공용 상태 저장소 (localStorage)
   index.html / pro.html / admin.html 이 같은 DB를 읽고 쓴다.
   ========================================================================= */
(function () {
  const KEY = 'itgo_v3_db';
  const V = 3;
  const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const NOW = Date.now();

  /* ---------- 유틸 ---------- */
  const won = (n) => Number(n || 0).toLocaleString('ko-KR');
  const wonW = (n) => won(n) + '원';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const dstr = (t) => { const d = new Date(t); return `${d.getMonth() + 1}.${pad(d.getDate())}`; };
  const dtstr = (t) => { const d = new Date(t); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const ago = (t) => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return '방금';
    if (s < 3600) return Math.floor(s / 60) + '분 전';
    if (s < 86400) return Math.floor(s / 3600) + '시간 전';
    if (s < 86400 * 7) return Math.floor(s / 86400) + '일 전';
    return dstr(t);
  };
  const left = (ms) => {
    if (ms <= 0) return '0분';
    const h = Math.floor(ms / HOUR), m = Math.floor((ms % HOUR) / MIN);
    if (h >= 24) return `${Math.floor(h / 24)}일 ${h % 24}시간`;
    if (h > 0) return `${h}시간 ${m}분`;
    return `${m}분`;
  };
  const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 8);

  /* ---------- 카테고리 ---------- */
  const CATS = [
    { id: 'move', name: '이사·청소', icon: 'truck', fee: 2500, hot: 1, subs: ['원룸·소형이사', '가정이사', '사무실이사', '용달·화물', '입주청소', '이사청소', '거주청소', '사무실·상가청소', '에어컨·세탁기 분해청소', '특수청소·정리수납'] },
    { id: 'install', name: '설치·수리', icon: 'wrench', fee: 2500, hot: 3, subs: ['가전 설치·수리', '수도·보일러·누수', '전기·조명', '도어락·방충망', '휴대폰·태블릿 수리', '컴퓨터·노트북 수리', '가구 조립·수리'] },
    { id: 'interior', name: '인테리어', icon: 'paint', fee: 5000, hot: 5, subs: ['도배·장판', '마루·타일', '욕실 리모델링', '주방·싱크대', '샷시·중문', '페인트·시트지', '상업공간 인테리어', '부분 시공·철거'] },
    { id: 'it', name: 'IT·프로그래밍', icon: 'code', fee: 3000, hot: 2, subs: ['홈페이지·웹 제작', '쇼핑몰 제작', '앱 개발', '프로그램·자동화', 'AI 챗봇·업무자동화', '서버·DB·유지보수'] },
    { id: 'design', name: '디자인', icon: 'palette', fee: 3000, hot: 1, subs: ['명함·인쇄물', '로고·브랜딩', '상세페이지', '배너·카드뉴스', 'PPT·제안서', '패키지·굿즈', 'UI·UX 디자인'] },
    { id: 'marketing', name: '마케팅', icon: 'megaphone', fee: 2500, hot: 4, subs: ['네이버 플레이스·블로그', '인스타그램·스레드', '유튜브·숏폼', '메타·구글 광고', '체험단·인플루언서', 'SEO·검색노출'] },
    { id: 'media', name: '영상·사진·음향', icon: 'film', fee: 2500, hot: 6, subs: ['유튜브·릴스 편집', '홍보·제품 영상 촬영', '제품·음식 사진', '프로필·웨딩 촬영', '보정·합성', '나레이션·음향'] },
    { id: 'doc', name: '문서·번역', icon: 'doc', fee: 2000, hot: 9, subs: ['영어·일본어·중국어 번역', '통역', '사업계획서·제안서', '자기소개서·이력서', '타이핑·녹취록', '교정·윤문'] },
    { id: 'tax', name: '세무·법률', icon: 'scale', fee: 3000, hot: 8, subs: ['세무기장·종합소득세', '부가세·법인세', '사업자·창업 세무', '민사·형사 법률상담', '계약서 검토', '노무·특허·상표'] },
    { id: 'beauty', name: '이벤트·뷰티', icon: 'beauty', fee: 2000, hot: 10, subs: ['메이크업·헤어', '웨딩·돌잔치 사회', '행사 기획·MC', '케이터링·답례품', '네일·속눈썹'] },
    { id: 'lesson', name: '과외·레슨', icon: 'book', fee: 1500, hot: 7, subs: ['영어·수학 과외', '회화(영어·일본어)', '코딩·엑셀·포토샵', '보컬·피아노·기타', '헬스 PT·필라테스'] },
    { id: 'hobby', name: '취미', icon: 'hobby', fee: 1500, hot: 12, subs: ['베이킹·쿠킹', '공예·플라워', '드로잉·캘리그라피', '댄스', '사주·타로'] },
    { id: 'pet', name: '반려동물', icon: 'paw', fee: 1500, hot: 11, subs: ['애견 미용', '펫시터·방문돌봄', '산책 대행', '행동교정·훈련', '반려동물 장례'] },
    { id: 'car', name: '자동차', icon: 'car', fee: 2000, hot: 13, subs: ['외형복원·판금·도색', '썬팅·블랙박스', '세차·광택·유리막', '타이어·경정비', '출장 배터리·긴급수리'] },
  ];

  /* ---------- 분야별 요청서 질문 ---------- */
  const Q = {
    'design:명함': [
      { id: 'qty', q: '명함은 몇 매 정도 필요하세요?', type: 'choice', opts: [{ v: '100매', d: '소량 테스트' }, { v: '200매', d: '가장 많이 선택' }, { v: '500매', d: '넉넉하게' }, { v: '1,000매', d: '대량' }] },
      { id: 'paper', q: '어떤 재질로 만들까요?', type: 'choice', opts: [{ v: '일반지', d: '가볍고 실용적' }, { v: '고급 수입지', d: '두께감·질감' }, { v: '특수지(펄·투명)', d: '개성 있는 재질' }, { v: '잘 모르겠어요', d: '업주가 추천' }] },
      { id: 'side', q: '인쇄면은 어떻게 할까요?', type: 'choice', opts: [{ v: '단면', d: '앞면만' }, { v: '양면', d: '뒷면에 정보 추가' }] },
      { id: 'logo', q: '로고가 준비되어 있나요?', type: 'choice', opts: [{ v: '있다 (AI 파일)', d: '바로 작업 가능' }, { v: '있다 (이미지)', d: '재작업 필요할 수 있음' }, { v: '없다', d: '로고 제작도 함께' }] },
    ],
    'it:홈페이지': [
      { id: 'pages', q: '몇 페이지 정도의 사이트인가요?', type: 'choice', opts: [{ v: '1페이지', d: '원페이지 랜딩' }, { v: '3~5페이지', d: '소규모 사이트' }, { v: '6~10페이지', d: '기업·브랜드' }, { v: '10페이지 이상', d: '쇼핑몰·예약' }] },
      { id: 'pg', q: '결제 기능이 필요한가요?', type: 'choice', opts: [{ v: '필요해요', d: 'PG 연동·결제' }, { v: '필요 없어요', d: '정보 전달용' }, { v: '나중에 붙일 거예요', d: '확장 가능하게' }] },
      { id: 'device', q: '모바일 화면도 중요하세요?', type: 'choice', opts: [{ v: '모바일 필수', d: '반응형으로 제작' }, { v: 'PC 위주', d: '모바일은 기본만' }, { v: '잘 모르겠어요', d: '추천 받기' }] },
      { id: 'domain', q: '도메인은 가지고 계신가요?', type: 'choice', opts: [{ v: '있다', d: '연결만 하면 됨' }, { v: '없다', d: '구매·설정 포함' }] },
    ],
    'it:쇼핑몰': [
      { id: 'platform', q: '어떤 형태의 쇼핑몰인가요?', type: 'choice', opts: [{ v: '카페24', d: '국내 표준' }, { v: '아임웹', d: '디자인 자유도' }, { v: '자사몰', d: '직접 개발' }, { v: '정하지 못했어요', d: '상담 후 결정' }] },
      { id: 'items', q: '상품 수는 몇 개 정도인가요?', type: 'choice', opts: [{ v: '10개 이하' }, { v: '11~50개' }, { v: '51~200개' }, { v: '200개 이상' }] },
      { id: 'pg', q: '결제·배송 연동이 필요하신가요?', type: 'choice', opts: [{ v: 'PG 연동 필요' }, { v: '배송 조회 연동 필요' }, { v: '둘 다 필요' }, { v: '기본 기능만' }] },
    ],
    'move:청소': [
      { id: 'pyeong', q: '청소할 공간은 몇 평 정도인가요?', type: 'choice', opts: [{ v: '10평 이하', d: '원룸·오피스텔' }, { v: '20평대', d: '투룸·소형 아파트' }, { v: '30평대', d: '아파트' }, { v: '40평 이상', d: '대형·상가' }] },
      { id: 'type', q: '어떤 종류의 청소인가요?', type: 'choice', opts: [{ v: '입주 청소', d: '이사 전 전체' }, { v: '이사 청소', d: '짐 뺀 뒤' }, { v: '거주 청소', d: '살면서 부분' }, { v: '에어컨·가전 분해', d: '기기 중심' }] },
      { id: 'elev', q: '엘리베이터가 있나요?', type: 'choice', opts: [{ v: '있어요' }, { v: '없어요', d: '계단 작업' }, { v: '복도 끝·주차 거리 있음' }] },
      { id: 'date', q: '희망하시는 날짜가 있나요?', type: 'date' },
    ],
    'move:이사': [
      { id: 'amount', q: '짐의 양은 어느 정도인가요?', type: 'choice', opts: [{ v: '원룸 한 짐', d: '1톤 이하' }, { v: '투룸', d: '1~2.5톤' }, { v: '3룸 이상', d: '5톤' }, { v: '사무실·상가' }] },
      { id: 'from', q: '출발지와 도착지 층수는요?', type: 'choice', opts: [{ v: '둘 다 1층' }, { v: '한쪽만 엘리베이터' }, { v: '양쪽 엘리베이터' }, { v: '둘 다 계단(2층 이상)' }] },
      { id: 'date', q: '이사 희망일을 알려주세요.', type: 'date' },
    ],
    'interior:시공': [
      { id: 'pyeong', q: '시공할 공간은 몇 평인가요?', type: 'choice', opts: [{ v: '10평 이하' }, { v: '20평대' }, { v: '30평대' }, { v: '40평 이상' }] },
      { id: 'area', q: '어느 공간을 바꾸고 싶으세요?', type: 'choice', opts: [{ v: '거실' }, { v: '주방' }, { v: '욕실' }, { v: '전체' }] },
      { id: 'range', q: '시공 범위를 알려주세요.', type: 'choice', opts: [{ v: '도배·장판만', d: '가장 기본' }, { v: '부분 리모델링', d: '2~3개 공정' }, { v: '전체 리모델링', d: '철거부터' }, { v: '상담 후 결정' }] },
      { id: 'visit', q: '방문 실측이 가능한가요?', type: 'choice', opts: [{ v: '가능해요' }, { v: '사진으로 먼저 상담' }] },
    ],
    'design:로고': [
      { id: 'biz', q: '어떤 업종의 로고인가요?', type: 'choice', opts: [{ v: '카페·음식점' }, { v: '쇼핑몰·브랜드' }, { v: '병원·전문직' }, { v: 'IT·스타트업' }, { v: '기타' }] },
      { id: 'mood', q: '원하는 분위기를 골라주세요.', type: 'choice', opts: [{ v: '심플·모던' }, { v: '따뜻·감성' }, { v: '고급·클래식' }, { v: '발랄·컬러풀' }] },
      { id: 'symbol', q: '심볼(그림)이 필요하세요?', type: 'choice', opts: [{ v: '심볼 + 글자' }, { v: '글자만(워드마크)' }, { v: '업주가 제안' }] },
    ],
    'design:상세페이지': [
      { id: 'channel', q: '어디에 올릴 상세페이지인가요?', type: 'choice', opts: [{ v: '스마트스토어' }, { v: '쿠팡' }, { v: '자사몰' }, { v: '와디즈·펀딩' }] },
      { id: 'length', q: '분량은 어느 정도가 좋을까요?', type: 'choice', opts: [{ v: '5컷 이내', d: '간단히' }, { v: '6~10컷' }, { v: '11~20컷' }, { v: '20컷 이상', d: '풀 페이지' }] },
      { id: 'photo', q: '제품 사진이 준비되어 있나요?', type: 'choice', opts: [{ v: '있다 (고화질)' }, { v: '있다 (휴대폰 사진)' }, { v: '없다', d: '촬영도 함께' }] },
    ],
    'media:영상': [
      { id: 'len', q: '영상 길이는 어느 정도인가요?', type: 'choice', opts: [{ v: '30초 이내' }, { v: '1분 내외' }, { v: '3분 내외' }, { v: '10분 이상' }] },
      { id: 'kind', q: '어떤 영상인가요?', type: 'choice', opts: [{ v: '릴스·숏폼' }, { v: '제품 홍보' }, { v: '브이로그·인터뷰' }, { v: '유튜브 편집' }] },
      { id: 'source', q: '촬영 원본이 있으신가요?', type: 'choice', opts: [{ v: '있다', d: '편집만' }, { v: '없다', d: '촬영 포함' }] },
    ],
    'default': [
      { id: 'scope', q: '진행 범위를 알려주세요.', type: 'choice', opts: [{ v: '가볍게 시작', d: '소규모·단건' }, { v: '일반적인 범위' }, { v: '제대로 진행', d: '범위 넓음' }, { v: '상담 후 결정' }] },
      { id: 'when', q: '언제까지 필요하세요?', type: 'choice', opts: [{ v: '3일 이내', d: '급해요' }, { v: '1주 이내' }, { v: '2주 이내' }, { v: '여유 있어요' }] },
      { id: 'state', q: '자료는 준비되어 있나요?', type: 'choice', opts: [{ v: '모두 준비됨' }, { v: '일부만 있음' }, { v: '없음', d: '업주가 도와줄 수 있어요' }] },
    ],
  };
  function questionsFor(catId, sub) {
    const keys = Object.keys(Q);
    if (sub) {
      const hit = keys.find((k) => k.startsWith(catId + ':') && sub.includes(k.split(':')[1]));
      if (hit) return Q[hit];
      const alt = keys.find((k) => k.startsWith(catId + ':') && k.split(':')[1] === (sub.includes('청소') ? '청소' : sub.includes('이사') ? '이사' : sub.includes('시공') || sub.includes('인테리어') ? '시공' : ''));
      if (alt) return Q[alt];
    }
    return Q[catId + ':'] || Q.default;
  }

  /* ---------- 업주 시드 ---------- */
  const PROS = [
    { id: 'pro_ondo', store: '스튜디오 온도', owner: '박지훈', cat: 'design', subs: ['명함·인쇄물', '로고·브랜딩'], rating: 4.9, reviews: 862, hired: 1284, resp: 8, region: '서울 마포구', since: '2019', badges: ['사업자', '본인', '우수고수'], intro: '카페·베이커리·소규모 브랜드의 인쇄물과 아이덴티티를 만듭니다. 시안은 평일 오전에 확정하면 당일 인쇄까지 가능합니다.', color: '#2F6BFF', ink: 'cut' },
    { id: 'pro_pixel', store: '픽셀룸', owner: '이도현', cat: 'it', subs: ['홈페이지·웹 제작', '쇼핑몰 제작'], rating: 4.9, reviews: 214, hired: 96, resp: 12, region: '서울 강남구', since: '2017', badges: ['사업자', '본인'], intro: '쇼핑몰·브랜드 사이트를 직접 설계하고 만듭니다. 카페24·아임웹부터 자사몰까지, 유지보수까지 책임집니다.', color: '#12A594', ink: 'px' },
    { id: 'pro_clean', store: '클린데이', owner: '김나현', cat: 'move', subs: ['입주청소', '거주청소'], rating: 4.8, reviews: 1264, hired: 2140, resp: 5, region: '경기 성남시', since: '2020', badges: ['사업자', '본인', '우수고수'], intro: '입주청소 3인 1팀으로 방문합니다. 줄눈·배수구·창틀까지 기본 포함이고, 사진 체크리스트로 마무리 확인을 드립니다.', color: '#0D8A64', ink: 'cd' },
    { id: 'pro_air', store: '에어케어', owner: '정민수', cat: 'move', subs: ['에어컨·세탁기 분해청소'], rating: 4.9, reviews: 941, hired: 1102, resp: 7, region: '서울 전지역', since: '2018', badges: ['본인', '우수고수'], intro: '벽걸이·스탠드·시스템에어컨 분해 청소 전문입니다. 완료 후 물때·곰팡이 사진을 함께 보내드립니다.', color: '#3B82C4', ink: 'ac' },
    { id: 'pro_move', store: '무브온', owner: '한재원', cat: 'move', subs: ['원룸·소형이사', '용달·화물'], rating: 4.7, reviews: 508, hired: 640, resp: 9, region: '서울·경기', since: '2016', badges: ['사업자', '본인'], intro: '원룸·오피스텔 이사를 2인 1팀으로 진행합니다. 침대 분해·재조립과 가전 보호 포장은 기본입니다.', color: '#7A5AF8', ink: 'mv' },
    { id: 'pro_space', store: '공간결', owner: '윤서준', cat: 'interior', subs: ['도배·장판', '부분 시공·철거'], rating: 4.9, reviews: 76, hired: 82, resp: 18, region: '서울·인천', since: '2015', badges: ['사업자', '본인'], intro: '부분 시공을 중심으로 합니다. 실측 후 자재·일정·금액을 문서로 먼저 정리해 드리고, 추가금이 생기지 않게 진행합니다.', color: '#B7791F', ink: 'sp' },
    { id: 'pro_phone', store: '폰케어', owner: '오세훈', cat: 'install', subs: ['휴대폰·태블릿 수리'], rating: 4.8, reviews: 2310, hired: 3021, resp: 4, region: '서울 관악구', since: '2014', badges: ['사업자', '본인', '우수고수'], intro: '아이폰·갤럭시 액정·배터리 교체를 30분 안에 합니다. 부품은 정품 등급, 수리 후 3개월 보증입니다.', color: '#D14B4B', ink: 'pc' },
    { id: 'pro_leaf', store: '브랜드리프', owner: '최유진', cat: 'design', subs: ['상세페이지', '배너·카드뉴스'], rating: 4.9, reviews: 431, hired: 512, resp: 11, region: '서울 송파구', since: '2018', badges: ['사업자', '본인', '우수고수'], intro: '스마트스토어·자사몰 상세페이지를 기획부터 디자인까지 합니다. 전환율을 기준으로 컷 구성을 제안드립니다.', color: '#E0654A', ink: 'br' },
    { id: 'pro_logolab', store: '로고랩', owner: '강현우', cat: 'design', subs: ['로고·브랜딩'], rating: 4.9, reviews: 1542, hired: 1803, resp: 10, region: '부산 해운대구', since: '2013', badges: ['사업자', '본인', '우수고수'], intro: '브랜드 이름과 로고를 함께 만드는 스튜디오입니다. 상표 검토까지 확인 후 최종 시안을 정리합니다.', color: '#1F2937', ink: 'lg' },
    { id: 'pro_growth', store: '그로스랩', owner: '임소라', cat: 'marketing', subs: ['네이버 플레이스·블로그', 'SEO·검색노출'], rating: 4.8, reviews: 388, hired: 462, resp: 14, region: '서울 영등포구', since: '2020', badges: ['사업자', '본인'], intro: '동네 매장의 플레이스·블로그 노출을 관리합니다. 월 단위 리포트로 실제 유입과 저장 수를 보여드립니다.', color: '#0EA5A5', ink: 'gl' },
  ];
  PROS.forEach((p) => {
    p.portfolio = [];
    p.verified = true;
    p.joinedAt = NOW - (300 + Math.random() * 900) * DAY;
  });

  /* ---------- 상품 시드 ---------- */
  const TIERS = ['STANDARD', 'DELUXE', 'PREMIUM'];
  function P(o) {
    const [s, d, p] = o.prices;
    return {
      id: o.id, proId: o.proId, cat: o.cat, sub: o.sub, title: o.title, thumb: o.thumb, gallery: o.gallery || [o.thumb],
      rating: o.rating, reviews: o.reviews, sold: o.sold, createdAt: NOW - (o.age || 120) * DAY, badge: o.badge || '',
      summary: o.summary, common: o.common, specs: o.specs,
      tiers: {
        STANDARD: { key: 'STANDARD', price: s, name: o.names[0], desc: o.descs[0], days: o.days[0], revisions: o.rev[0], includes: o.inc[0] },
        DELUXE: { key: 'DELUXE', price: d, name: o.names[1], desc: o.descs[1], days: o.days[1], revisions: o.rev[1], includes: o.inc[1] },
        PREMIUM: { key: 'PREMIUM', price: p, name: o.names[2], desc: o.descs[2], days: o.days[2], revisions: o.rev[2], includes: o.inc[2] },
      },
      options: o.options || [],
      faq: o.faq || [],
    };
  }
  const PRODUCTS = [
    P({
      id: 'pd_card', proId: 'pro_ondo', cat: 'design', sub: '명함·인쇄물', title: '카페·브랜드 명함 디자인 + 인쇄',
      thumb: 'mk-card.jpg', gallery: ['mk-card.jpg', 'svc-card.jpg', 'mk-logo.jpg'], rating: 4.9, reviews: 862, sold: 1284, age: 420, badge: '우수고수',
      summary: '브랜드의 첫인상을 담은 명함. 시안 1~3개 중 선택하고, 인쇄·배송까지 한 번에 진행합니다.',
      names: ['가성비 명함', '고급 명함', '카드 명함'],
      descs: ['디자인 + 양면 인쇄 · 일반지 200매', '디자인 + 양면 인쇄 · 고급 수입지 200매', '디자인 + 양면 인쇄 · PET 카드 200매'],
      prices: [39000, 68000, 120000], days: [3, 3, 4], rev: ['1회', '2회', '3회'],
      common: '모든 패키지에 명함 디자인과 양면 인쇄가 포함됩니다. 작업일은 시안 확정 후 기준입니다.',
      specs: [['인쇄면', '양면'], ['규격', '90 × 50mm'], ['시안', '1~3개']],
      inc: [['기본 시안 1개', '일반지 200매', '양면 인쇄'], ['시안 2개', '고급 수입지 200매', '양면 인쇄', '인쇄 전 교정 1회'], ['시안 3개', 'PET 카드 200매', '양면 인쇄', '후가공(모서리 라운딩)']],
      options: [
        { id: 'fast', name: '빠른 작업', desc: '작업일 2일 단축', add: 15000, days: -1 },
        { id: 'src', name: '원본 파일(AI) 제공', desc: '저작권 포함 원본', add: 33000, days: 0 },
        { id: 'extra', name: '추가 수정 2회', desc: '확정 후 부분 수정', add: 12000, days: 1 },
        { id: 'bizcard', name: '명함 케이스', desc: '가죽 케이스 1개', add: 9000, days: 0 },
      ],
      faq: [
        ['로고가 없어도 명함을 만들 수 있나요?', '가능합니다. 로고 제작은 별도 상품으로 안내드리고, 텍스트만으로 정돈된 명함도 제작합니다.'],
        ['시안은 몇 번까지 볼 수 있나요?', 'STANDARD 1개, DELUXE 2개, PREMIUM 3개 시안을 제공합니다. 시안 선택 후 수정 횟수 안에서 다듬습니다.'],
        ['인쇄 색상이 화면과 다른데요.', '모니터와 인쇄는 색 표현 방식이 달라 5~10% 차이가 날 수 있습니다. 인쇄 전 교정본을 확인하시고 진행합니다.'],
      ],
    }),
    P({
      id: 'pd_web1', proId: 'pro_pixel', cat: 'it', sub: '홈페이지·웹 제작', title: '원페이지 홈페이지 제작 (반응형)',
      thumb: 'svc-web.jpg', gallery: ['svc-web.jpg', 'mk-web.jpg'], rating: 4.9, reviews: 214, sold: 96, age: 300,
      summary: '한 페이지로 브랜드와 서비스를 정리하는 반응형 홈페이지. 디자인부터 배포까지 진행합니다.',
      names: ['원페이지', '원페이지 + 예약', '브랜드 사이트'],
      descs: ['섹션 5개 · 반응형 · 배포', '섹션 7개 · 예약 문의 폼', '섹션 10개 · 서브페이지 2개'],
      prices: [249000, 390000, 620000], days: [7, 10, 14], rev: ['2회', '3회', '4회'],
      common: '도메인 연결과 배포까지 포함입니다. 카페24·아임웹·Vercel 어디든 맞춰 진행합니다.',
      specs: [['페이지', '1~3'], ['반응형', '포함'], ['배포', '포함']],
      inc: [['섹션 5개', '모바일 반응형', '기본 SEO 설정', '배포 1회'], ['섹션 7개', '예약·문의 폼', '카카오 채널 연결', '배포 1회'], ['섹션 10개', '서브페이지 2개', '관리자 페이지', '배포 2회']],
      options: [
        { id: 'copy', name: '카피라이팅', desc: '문구 전체 작성', add: 60000, days: 2 },
        { id: 'pg', name: '결제(PG) 연동', desc: '토스페이먼츠 기준', add: 150000, days: 3 },
        { id: 'care', name: '3개월 유지보수', desc: '수정 월 2회', add: 90000, days: 0 },
      ],
      faq: [
        ['디자인 시안은 몇 개 받나요?', '첫 시안 2개 중 방향을 고르시면, 선택한 방향으로 완성도 있게 다듬어 드립니다.'],
        ['호스팅 비용도 포함인가요?', '도메인·호스팅은 별도 비용입니다. 무료로 시작할 수 있는 배포 방식도 함께 안내드립니다.'],
      ],
    }),
    P({
      id: 'pd_detail', proId: 'pro_leaf', cat: 'design', sub: '상세페이지', title: '스마트스토어 상세페이지 기획·디자인',
      thumb: 'mk-detail.jpg', gallery: ['mk-detail.jpg', 'mk-banner.jpg', 'mk-ppt.jpg'], rating: 4.9, reviews: 431, sold: 512, age: 280, badge: '우수고수',
      summary: '구매 전환을 기준으로 컷 구성을 잡고, 제품 사진과 문구를 배치해 한 장의 상세페이지로 만듭니다.',
      names: ['기본형', '전환형', '풀페이지'],
      descs: ['5컷 이내 · 기본 구성', '10컷 · 문제-해결 구조', '20컷 · 브랜드 스토리 포함'],
      prices: [120000, 220000, 380000], days: [4, 6, 9], rev: ['2회', '3회', '5회'],
      common: '제품 사진은 제공해 주신 이미지를 사용합니다. 촬영이 필요하면 옵션으로 추가할 수 있습니다.',
      specs: [['분량', '5~20컷'], ['채널', '스마트스토어·쿠팡'], ['원본', 'PSD 제공']],
      inc: [['5컷 구성', '기본 문구 정리', '이미지 보정'], ['10컷 구성', '카피 1차 작성', '이미지 보정', '썸네일 1종'], ['20컷 구성', '스토리 기획', '카피 작성', '썸네일 3종']],
      options: [
        { id: 'shoot', name: '제품 촬영', desc: '스튜디오 10컷', add: 180000, days: 3 },
        { id: 'thumb', name: '썸네일 3종 추가', desc: '클릭률 테스트용', add: 30000, days: 1 },
      ],
      faq: [['수정은 어디까지 되나요?', '문구·색상·이미지 위치 변경은 횟수 내 자유롭게 가능합니다. 구조를 다시 짜는 경우 추가 비용이 발생할 수 있습니다.']],
    }),
    P({
      id: 'pd_logo', proId: 'pro_logolab', cat: 'design', sub: '로고·브랜딩', title: '로고 디자인 + 브랜드 기본 세트',
      thumb: 'mk-logo.jpg', gallery: ['mk-logo.jpg', 'mk-card.jpg'], rating: 4.9, reviews: 1542, sold: 1803, age: 460, badge: '우수고수',
      summary: '이름과 로고를 함께 정리합니다. 심볼·워드마크·컬러·서체를 묶어 바로 쓸 수 있는 세트로 드립니다.',
      names: ['심볼형', '풀 브랜딩', '리브랜딩'],
      descs: ['로고 1종 · 시안 3개', '로고 + 명함 + 가이드', '기존 브랜드 개선'],
      prices: [180000, 320000, 550000], days: [5, 9, 12], rev: ['2회', '3회', '4회'],
      common: '최종 파일은 AI·SVG·PNG로 드립니다. 상표 출원 가능성은 간단히 검토해 드립니다.',
      specs: [['시안', '3~5개'], ['파일', 'AI·SVG·PNG'], ['가이드', '선택']],
      inc: [['시안 3개', '로고 1종', 'AI·PNG 파일'], ['시안 5개', '로고 + 명함', '브랜드 가이드 8p'], ['브랜드 진단', '로고 리뉴얼', '적용 목업 3종']],
      options: [
        { id: 'trademark', name: '상표 검토', desc: '유사 상표 조사', add: 45000, days: 2 },
        { id: 'guide', name: '브랜드 가이드 추가', desc: '12p', add: 70000, days: 2 },
      ],
      faq: [['로고만 따로 살 수 있나요?', 'STANDARD가 로고 단품입니다. 명함·가이드는 DELUXE부터 포함됩니다.']],
    }),
    P({
      id: 'pd_banner', proId: 'pro_leaf', cat: 'marketing', sub: '인스타그램·스레드', title: '배너·썸네일 디자인 세트',
      thumb: 'mk-banner.jpg', gallery: ['mk-banner.jpg', 'mk-ppt.jpg'], rating: 4.9, reviews: 188, sold: 240, age: 200,
      summary: '이벤트·시즌 프로모션 배너를 사이즈별로 한 번에. SNS·스토어·현수막 규격에 맞춰 드립니다.',
      names: ['3종 세트', '6종 세트', '10종 세트'],
      descs: ['배너 3종 · 1회 수정', '배너 6종 · 소스 제공', '배너 10종 · 카드뉴스 포함'],
      prices: [59000, 110000, 190000], days: [2, 3, 5], rev: ['1회', '2회', '3회'],
      common: '문구와 이미지는 제공해 주신 자료를 사용합니다. 배경 이미지는 상업용 무료 소스로 구성합니다.',
      specs: [['규격', '1080·1200·5000px'], ['소스', 'PSD'], ['수정', '1~3회']],
      inc: [['배너 3종', '1회 수정', 'PNG·JPG'], ['배너 6종', '2회 수정', 'PSD 소스'], ['배너 10종', '카드뉴스 3장', 'PSD 소스']],
      options: [{ id: 'rush', name: '당일 작업', desc: '24시간 내 초안', add: 25000, days: -1 }],
      faq: [],
    }),
    P({
      id: 'pd_ppt', proId: 'pro_ondo', cat: 'design', sub: 'PPT·제안서', title: '제안서·사업계획서 PPT 디자인',
      thumb: 'mk-ppt.jpg', gallery: ['mk-ppt.jpg', 'mk-detail.jpg'], rating: 4.9, reviews: 96, sold: 118, age: 160,
      summary: '내용은 그대로, 읽히는 구조로. 투자·입찰·내부 보고용 제안서를 정돈된 슬라이드로 만듭니다.',
      names: ['10장', '20장', '30장 이상'],
      descs: ['기본 레이아웃 정리', '스토리라인 재구성', '전체 덱 리디자인'],
      prices: [90000, 170000, 280000], days: [3, 5, 7], rev: ['1회', '2회', '3회'],
      common: '원고는 제공해 주셔야 합니다. 목차 구성이 어려우면 상담 후 스토리라인을 함께 잡습니다.',
      specs: [['장수', '10~40장'], ['파일', 'PPTX·PDF'], ['폰트', '상업용 무료']],
      inc: [['10장', '표지·목차·본문', '도형 4종'], ['20장', '스토리라인 정리', '차트 6종'], ['30장 이상', '전체 덱 리디자인', '발표용 요약본']],
      options: [{ id: 'infographic', name: '인포그래픽 3종', desc: '수치 시각화', add: 45000, days: 1 }],
      faq: [],
    }),
    P({
      id: 'pd_site', proId: 'pro_pixel', cat: 'it', sub: '쇼핑몰 제작', title: '브랜드 쇼핑몰 구축 (카페24·아임웹)',
      thumb: 'mk-web.jpg', gallery: ['mk-web.jpg', 'svc-web.jpg'], rating: 4.9, reviews: 137, sold: 64, age: 240,
      summary: '상품 등록 구조부터 첫 화면·상세·결제까지. 매출이 나는 기본기를 갖춘 쇼핑몰로 세팅합니다.',
      names: ['기본 세팅', '브랜드몰', '풀 구축'],
      descs: ['스킨 1종 · 상품 30개', '커스텀 디자인 · 상품 100개', '자사몰 · 결제 연동'],
      prices: [590000, 890000, 1450000], days: [10, 16, 25], rev: ['2회', '3회', '5회'],
      common: '상품 등록은 엑셀 업로드로 진행합니다. 사진·상세는 별도 제작이 필요할 수 있습니다.',
      specs: [['플랫폼', '카페24·아임웹'], ['상품', '30~200'], ['결제', 'PG 연동']],
      inc: [['스킨 세팅', '상품 30개 등록', '기본 배너'], ['커스텀 디자인', '상품 100개', '기획전 페이지'], ['자사몰 구축', '결제 연동', '관리자 교육']],
      options: [{ id: 'md', name: '상품 상세 10개', desc: '상세페이지 제작', add: 240000, days: 5 }],
      faq: [],
    }),
    P({
      id: 'pd_clean', proId: 'pro_clean', cat: 'move', sub: '입주청소', title: '입주청소 24평 풀패키지',
      thumb: 'svc-clean.jpg', gallery: ['svc-clean.jpg'], rating: 4.8, reviews: 1264, sold: 2140, age: 520, badge: '우수고수',
      summary: '3인 1팀 방문. 창틀·줄눈·배수구·후드까지 기본 포함, 마무리 사진 체크리스트를 보내드립니다.',
      names: ['24평 이하', '30평대', '40평 이상'],
      descs: ['3인 1팀 · 5시간', '4인 1팀 · 6시간', '4인 1팀 · 7시간'],
      prices: [180000, 230000, 320000], days: [1, 1, 1], rev: ['1회', '1회', '1회'],
      common: '이사 전 빈집 기준입니다. 짐이 남아 있으면 추가 비용이 발생할 수 있어요.',
      specs: [['인원', '3~4인'], ['소요', '5~7시간'], ['장비', '스팀·진공']],
      inc: [['주방·욕실', '창틀·베란다', '바닥 왁스'], ['거실·방 3개', '붙박이장 내부', '후드·렌지'], ['복층·대형', '발코니 확장', '샷시 홈 청소']],
      options: [
        { id: 'fridge', name: '냉장고 내부 청소', desc: '분해 세척', add: 40000, days: 0 },
        { id: 'ac', name: '에어컨 1대 추가', desc: '벽걸이 분해', add: 70000, days: 0 },
      ],
      faq: [['당일 예약도 가능한가요?', '오전 9시 이전 요청 시 당일 배정이 가능한 경우가 있습니다. 먼저 채팅으로 확인해 주세요.']],
    }),
    P({
      id: 'pd_air', proId: 'pro_air', cat: 'move', sub: '에어컨·세탁기 분해청소', title: '에어컨 분해 청소 (벽걸이·스탠드)',
      thumb: 'svc-aircon.jpg', gallery: ['svc-aircon.jpg'], rating: 4.9, reviews: 941, sold: 1102, age: 380, badge: '우수고수',
      summary: '분해 후 고압 세척, 곰팡이·물때 제거. 완료 사진과 함께 6개월 무상 점검을 제공합니다.',
      names: ['벽걸이 1대', '스탠드 1대', '벽걸이 2대'],
      descs: ['분해 세척 · 1시간', '분해 세척 · 1시간 30분', '2대 방문 할인'],
      prices: [70000, 120000, 180000], days: [1, 1, 1], rev: ['0회', '0회', '0회'],
      common: '실외기 청소는 포함되지 않습니다. 가스 충전이 필요한 경우 별도 안내드립니다.',
      specs: [['소요', '1~1.5시간'], ['보증', '6개월'], ['사진', '전후 제공']],
      inc: [['필터·열교환기 세척', '배수 트레이', '소독'], ['송풍팬 분해', '배수 호스', '탈취'], ['2대 방문', '동시 작업', '추가 할인']],
      options: [{ id: 'outdoor', name: '실외기 청소', desc: '호스·팬 세척', add: 30000, days: 0 }],
      faq: [],
    }),
    P({
      id: 'pd_move', proId: 'pro_move', cat: 'move', sub: '원룸·소형이사', title: '원룸·오피스텔 포장이사 (2인 1팀)',
      thumb: 'svc-move.jpg', gallery: ['svc-move.jpg'], rating: 4.7, reviews: 508, sold: 640, age: 350,
      summary: '짐 포장부터 운반·정리까지. 침대 분해·재조립과 가전 보호 포장이 기본 포함입니다.',
      names: ['원룸 (1톤)', '투룸 (2.5톤)', '3룸 (5톤)'],
      descs: ['2인 1팀 · 3시간', '3인 1팀 · 5시간', '4인 1팀 · 7시간'],
      prices: [320000, 450000, 620000], days: [1, 1, 1], rev: ['0회', '0회', '0회'],
      common: '엘리베이터 사용 여부와 주차 가능 거리에 따라 금액이 달라질 수 있습니다.',
      specs: [['인원', '2~4인'], ['차량', '1~5톤'], ['보험', '적재물 배상']],
      inc: [['짐 포장', '운반·정리', '침대 분해'], ['가전 보호 포장', '옷장 정리', '재조립'], ['대형 가구', '에어컨 이동', '폐기물 1점']],
      options: [{ id: 'waste', name: '폐가전 수거', desc: '냉장고·세탁기', add: 60000, days: 0 }],
      faq: [],
    }),
    P({
      id: 'pd_interior', proId: 'pro_space', cat: 'interior', sub: '도배·장판', title: '원룸·부분 인테리어 (도배·장판)',
      thumb: 'svc-interior.jpg', gallery: ['svc-interior.jpg'], rating: 4.9, reviews: 76, sold: 82, age: 190,
      summary: '실측 후 자재·일정·금액을 문서로 정리합니다. 부분 시공만 전문으로 하며 추가금이 없습니다.',
      names: ['원룸 10평', '투룸 15평', '20평대'],
      descs: ['도배 + 장판', '도배 + 장판 + 걸레받이', '전체 도배·장판'],
      prices: [900000, 1500000, 2400000], days: [2, 3, 4], rev: ['1회', '1회', '2회'],
      common: '자재는 국내 브랜드(LX·KCC) 기준입니다. 철거·폐기물은 별도 견적으로 안내드립니다.',
      specs: [['공정', '도배·장판'], ['기간', '2~4일'], ['보증', '1년']],
      inc: [['실크 도배', '장판 시공', '걸레받이'], ['고급 벽지', '친환경 장판', '몰딩 정리'], ['전체 시공', '부분 철거', '입주 청소 연계']],
      options: [{ id: 'demo', name: '기존 마감 철거', desc: '폐기물 포함', add: 220000, days: 1 }],
      faq: [],
    }),
    P({
      id: 'pd_phone', proId: 'pro_phone', cat: 'install', sub: '휴대폰·태블릿 수리', title: '아이폰 액정 교체 (당일 수리)',
      thumb: 'svc-repair.jpg', gallery: ['svc-repair.jpg'], rating: 4.8, reviews: 2310, sold: 3021, age: 600, badge: '우수고수',
      summary: '방문 또는 매장 수리, 30분 내 완료. 정품 등급 부품 사용, 수리 후 3개월 보증입니다.',
      names: ['아이폰 13·14', '아이폰 15·16', '아이폰 프로·맥스'],
      descs: ['정품 등급 액정', '정품 등급 액정', '정품 등급 · 방문 수리'],
      prices: [89000, 109000, 139000], days: [1, 1, 1], rev: ['0회', '0회', '0회'],
      common: '기종과 파손 상태에 따라 금액이 달라질 수 있습니다. 채팅으로 기종을 먼저 알려주세요.',
      specs: [['소요', '30분'], ['보증', '3개월'], ['부품', '정품 등급']],
      inc: [['액정 교체', '터치 정상 확인', '방수 테이프'], ['액정 교체', '배터리 점검', '방문 수리'], ['프로·맥스', '방문 수리', '케이스 증정']],
      options: [{ id: 'battery', name: '배터리 교체 추가', desc: '같이 진행', add: 45000, days: 0 }],
      faq: [],
    }),
  ];
  PRODUCTS.forEach((p) => { p.gallery = p.gallery.map((g) => g); });

  /* ---------- 리뷰 ---------- */
  const REVIEWS = [
    { id: 'rv1', productId: 'pd_card', proId: 'pro_ondo', name: '김서연', rating: 5, at: NOW - 4 * DAY, text: '시안 두 개 중에 고르느라 고민했는데, 선택한 쪽으로 색감까지 잡아주셨어요. 인쇄 퀄리티도 좋고 카페에 두니 손님들이 집어갑니다.', tags: ['결과물이 좋아요', '응답이 빨라요'], reply: '감사합니다. 재주문 시 인쇄 할인 적용해 드릴게요!' },
    { id: 'rv2', productId: 'pd_card', proId: 'pro_ondo', name: '이도현', rating: 5, at: NOW - 11 * DAY, text: '로고 파일이 없어서 걱정했는데 텍스트만으로도 깔끔하게 나왔습니다. 수정도 한 번에 반영해 주셨어요.', tags: ['친절해요'], reply: '' },
    { id: 'rv3', productId: 'pd_card', proId: 'pro_ondo', name: '박하늘', rating: 4, at: NOW - 22 * DAY, text: '디자인은 만족스러운데 인쇄가 하루 늦게 왔어요. 그래도 미리 연락 주셔서 일정은 맞췄습니다.', tags: ['결과물이 좋아요'], reply: '인쇄 일정이 밀려 불편 드렸습니다. 다음에는 여유 있게 안내드리겠습니다.' },
    { id: 'rv4', productId: 'pd_web1', proId: 'pro_pixel', name: '정민수', rating: 5, at: NOW - 7 * DAY, text: '원페이지로 충분할 줄 알았는데 예약 폼까지 넣어주셔서 문의가 늘었어요. 배포도 하루 만에 끝났습니다.', tags: ['응답이 빨라요', '결과물이 좋아요'], reply: '' },
    { id: 'rv5', productId: 'pd_web1', proId: 'pro_pixel', name: '한재원', rating: 5, at: NOW - 19 * DAY, text: '수정 요청을 여러 번 했는데도 계속 친절하게 맞춰주셨습니다. 관리자 페이지 설명도 자세했어요.', tags: ['친절해요'], reply: '' },
    { id: 'rv6', productId: 'pd_detail', proId: 'pro_leaf', name: '윤서준', rating: 5, at: NOW - 3 * DAY, text: '상세페이지 바꾸고 전환율이 눈에 띄게 올랐습니다. 컷 구성을 먼저 제안해 주신 게 컸어요.', tags: ['결과물이 좋아요', '재구매'], reply: '수치까지 공유해 주셔서 감사합니다!' },
    { id: 'rv7', productId: 'pd_clean', proId: 'pro_clean', name: '오세훈', rating: 5, at: NOW - 6 * DAY, text: '창틀까지 다 닦여 있었고, 마지막에 사진으로 체크리스트 보내주셔서 안심했어요.', tags: ['꼼꼼해요'], reply: '' },
    { id: 'rv8', productId: 'pd_clean', proId: 'pro_clean', name: '최유진', rating: 4, at: NOW - 14 * DAY, text: '작업은 좋았는데 예약 시간이 30분 늦었습니다. 결과는 만족합니다.', tags: [], reply: '다음 방문 때는 시간 여유 있게 배정하겠습니다.' },
    { id: 'rv9', productId: 'pd_logo', proId: 'pro_logolab', name: '강현우', rating: 5, at: NOW - 9 * DAY, text: '브랜드 이름까지 같이 정리해 주셔서 좋았습니다. 가이드 파일이 특히 유용해요.', tags: ['친절해요', '결과물이 좋아요'], reply: '' },
    { id: 'rv10', productId: 'pd_phone', proId: 'pro_phone', name: '임소라', rating: 5, at: NOW - 2 * DAY, text: '30분 만에 끝났고 액정 색감도 원래대로입니다. 보증서도 챙겨주셨어요.', tags: ['응답이 빨라요'], reply: '' },
    { id: 'rv11', productId: 'pd_air', proId: 'pro_air', name: '김나현', rating: 5, at: NOW - 5 * DAY, text: '분해해서 씻는 모습까지 보여주시고, 물 나오는 것도 확실히 달라졌습니다.', tags: ['꼼꼼해요'], reply: '' },
    { id: 'rv12', productId: 'pd_move', proId: 'pro_move', name: '문지훈', rating: 4, at: NOW - 17 * DAY, text: '짐이 많았는데 추가금 없이 마무리해 주셨습니다. 다만 시작이 조금 늦었어요.', tags: [], reply: '' },
  ];

  /* ---------- 요청서 시드 ---------- */
  const REQUESTS = [
    {
      id: 'rq_1', no: 'RQ-2413-0182', cat: 'design', sub: '명함·인쇄물', title: '카페 명함 디자인 200매 제작',
      answers: { qty: '200매', paper: '고급 수입지', side: '양면', logo: '있다 (AI 파일)' },
      region: '서울 마포구', date: NOW + 6 * DAY, budget: '8만~15만원', detail: '성수동에 작은 로스팅 카페를 열었습니다. 손님이 가져갈 명함인데, 과하지 않고 종이 질감이 살아있는 디자인이면 좋겠습니다. 로고는 AI 파일로 있습니다.',
      mode: 'all', customer: { name: '김서연', phone: '010-****-4821', uses: 3, done: 2 }, createdAt: NOW - 5 * HOUR, status: 'quoted', views: 3,
    },
    {
      id: 'rq_2', no: 'RQ-2413-0179', cat: 'it', sub: '홈페이지·웹 제작', title: '원두 쇼핑몰 원페이지 사이트',
      answers: { pages: '3~5페이지', pg: '필요해요', device: '모바일 필수', domain: '있다' },
      region: '서울 성동구', date: NOW + 14 * DAY, budget: '30만~50만원', detail: '원두 6종을 파는 작은 쇼핑몰입니다. 지금은 스마트스토어만 있는데, 브랜드 사이트를 하나 만들고 싶습니다. 결제는 토스페이먼츠로 붙이고 싶어요.',
      mode: 'all', customer: { name: '이도현', phone: '010-****-7734', uses: 1, done: 0 }, createdAt: NOW - 2 * HOUR, status: 'quoted', views: 1,
    },
    {
      id: 'rq_3', no: 'RQ-2413-0188', cat: 'move', sub: '입주청소', title: '24평 아파트 입주청소 (다음 주)',
      answers: { pyeong: '20평대', type: '입주 청소', elev: '있어요', date: '' },
      region: '경기 성남시 분당구', date: NOW + 8 * DAY, budget: '15만~25만원', detail: '이사가 다음 주 금요일이라 그 전에 청소를 하고 싶습니다. 창틀과 욕실을 특히 신경 써 주세요. 반려묘가 있어서 털이 많습니다.',
      mode: 'all', customer: { name: '박하늘', phone: '010-****-2205', uses: 0, done: 0 }, createdAt: NOW - 30 * MIN, status: 'open', views: 0,
    },
  ];

  REQUESTS.unshift({
    id: 'rq_5', no: 'RQ-2413-0190', cat: 'design', sub: '로고·브랜딩', title: '카페 오픈 로고 + 명함 세트',
    answers: { biz: '카페·음식점', mood: '심플·모던', symbol: '심볼 + 글자' },
    region: '서울 성동구', date: NOW + 12 * DAY, budget: '20만~50만원', detail: '다음 달 초 성수동에 카페를 오픈합니다. 간판·명함·컵에 쓸 로고가 필요하고, 이름은 정해져 있습니다. 심플하고 모던한 방향이면 좋겠습니다.',
    mode: 'all', customer: { name: '박하늘', phone: '010-****-2205', uses: 1, done: 0 }, createdAt: NOW - 40 * 60e3, status: 'open', views: 0,
  });

  REQUESTS.push({
    id: 'rq_4', no: 'RQ-2413-0141', cat: 'design', sub: '로고·브랜딩', title: '카페 로고·브랜드 리뉴얼',
    answers: { biz: '카페·음식점', mood: '따뜻·감성', symbol: '심볼 + 글자' },
    region: '서울 마포구', date: NOW + 10 * DAY, budget: '20만~50만원', detail: '5년 된 로스팅 카페인데 로고가 오래돼서 리뉴얼하려고 합니다. 매장 간판·명함·컵까지 적용할 예정이라 확장성 있는 방향이면 좋겠습니다.',
    mode: 'all', customer: { name: '김서연', phone: '010-****-4821', uses: 3, done: 2 }, createdAt: NOW - 52 * HOUR, status: 'quoted', views: 0,
  });

  /* ---------- 견적 시드 ---------- */
  const QUOTES = [
    { id: 'qt_1', requestId: 'rq_1', proId: 'pro_ondo', price: 118000, days: 3, message: '안녕하세요, 스튜디오 온도입니다. 고급 수입지 200매 양면으로 진행하면 118,000원입니다. 로고 AI 파일 주시면 시안 2개를 먼저 보여드리고, 선택 후 인쇄까지 3일 걸립니다.', createdAt: NOW - 4 * HOUR, viewedAt: null, status: 'wait', fee: 3000, replied: false },
    { id: 'qt_2', requestId: 'rq_1', proId: 'pro_logolab', price: 132000, days: 2, message: '로고랩입니다. 종이 질감을 살리는 방향이면 펄 특수지를 추천드립니다. 200매 기준 132,000원이고, 인쇄 전 교정본을 한 번 더 확인하실 수 있습니다.', createdAt: NOW - 3 * HOUR, viewedAt: NOW - 3 * HOUR, status: 'viewed', fee: 3000, replied: false },
    { id: 'qt_3', requestId: 'rq_1', proId: 'pro_leaf', price: 96000, days: 4, message: '브랜드리프입니다. 카페 명함은 손에 들었을 때의 두께감이 중요해서 250g 수입지를 기본으로 넣었습니다. 96,000원, 시안 1개 + 수정 2회 포함입니다.', createdAt: NOW - 2 * HOUR, viewedAt: null, status: 'wait', fee: 3000, replied: false },
    { id: 'qt_4', requestId: 'rq_2', proId: 'pro_pixel', price: 428000, days: 10, message: '픽셀룸입니다. 원페이지 + 예약 문의 폼, 토스페이먼츠 연동까지 포함한 금액입니다. 도메인 연결과 배포는 무료로 진행해 드리고, 3개월 유지보수도 넣었습니다.', createdAt: NOW - 1 * HOUR, viewedAt: NOW - 40 * MIN, status: 'viewed', fee: 3000, replied: false },
    { id: 'qt_5', requestId: 'rq_2', proId: 'pro_growth', price: 390000, days: 12, message: '그로스랩입니다. 사이트 제작 후 검색 노출 세팅까지 함께 제안드립니다. 결제 연동은 별도(15만원)이고, 사이트만 진행하면 390,000원입니다.', createdAt: NOW - 50 * MIN, viewedAt: null, status: 'wait', fee: 2500, replied: false },
    { id: 'qt_6', requestId: 'rq_0', proId: 'pro_clean', price: 0, days: 0, message: '샘플 만료 견적(48시간 미열람)', createdAt: NOW - 52 * HOUR, viewedAt: null, status: 'wait', fee: 2500, replied: false },
    { id: 'qt_7', requestId: 'rq_4', proId: 'pro_ondo', price: 320000, days: 7, message: '로고 리뉴얼 + 브랜드 가이드 8p 포함 금액입니다. 매장 간판·명함·컵 적용 목업까지 함께 드립니다.', createdAt: NOW - 50 * HOUR, viewedAt: null, status: 'wait', fee: 3000, replied: false },
  ];

  /* ---------- 주문 시드 ---------- */
  const ORDERS = [
    {
      id: 'od_5', no: 'IT-2412-0912', productId: 'pd_web1', proId: 'pro_pixel', tier: 'DELUXE', options: ['copy'],
      title: '원페이지 홈페이지 제작 (반응형)', customer: '이하늘',
      amount: { base: 390000, opt: 60000, subtotal: 450000, feeCustomer: 9000, total: 459000, feePro: 13500, payout: 436500, feeRate: 5 },
      status: 'confirmed', createdAt: NOW - 7 * DAY, startedAt: NOW - 7 * DAY, deliveredAt: NOW - 3 * DAY, confirmedAt: NOW - 2 * DAY,
      timeline: [{ k: 'paid', at: NOW - 7 * DAY, t: '결제가 완료되었어요' }, { k: 'delivered', at: NOW - 3 * DAY, t: '작업물이 납품되었어요' }, { k: 'confirmed', at: NOW - 2 * DAY, t: '구매를 확정했어요' }],
    },
    {
      id: 'od_6', no: 'IT-2412-0934', productId: 'pd_clean', proId: 'pro_clean', tier: 'STANDARD', options: [],
      title: '입주청소 24평 풀패키지', customer: '정민서',
      amount: { base: 180000, opt: 0, subtotal: 180000, feeCustomer: 3600, total: 183600, feePro: 5400, payout: 174600, feeRate: 5 },
      status: 'confirmed', createdAt: NOW - 6 * DAY, startedAt: NOW - 6 * DAY, deliveredAt: NOW - 6 * DAY + 6 * HOUR, confirmedAt: NOW - 5 * DAY,
      timeline: [{ k: 'paid', at: NOW - 6 * DAY, t: '결제가 완료되었어요' }, { k: 'confirmed', at: NOW - 5 * DAY, t: '구매를 확정했어요' }],
    },
    {
      id: 'od_7', no: 'IT-2412-0961', productId: 'pd_interior', proId: 'pro_space', tier: 'DELUXE', options: ['demo'],
      title: '원룸·부분 인테리어 (도배·장판)', customer: '한지원',
      amount: { base: 1500000, opt: 220000, subtotal: 1720000, feeCustomer: 34400, total: 1754400, feePro: 51600, payout: 1668400, feeRate: 5 },
      status: 'working', createdAt: NOW - 5 * DAY, startedAt: NOW - 4 * DAY, deliveredAt: null, confirmedAt: null,
      timeline: [{ k: 'paid', at: NOW - 5 * DAY, t: '결제가 완료되었어요' }, { k: 'working', at: NOW - 4 * DAY, t: '실측 후 시공을 시작했어요' }],
    },
    {
      id: 'od_8', no: 'IT-2412-0977', productId: 'pd_air', proId: 'pro_air', tier: 'STANDARD', options: [],
      title: '에어컨 분해 청소 (벽걸이·스탠드)', customer: '오세린',
      amount: { base: 70000, opt: 0, subtotal: 70000, feeCustomer: 1400, total: 71400, feePro: 2100, payout: 67900, feeRate: 5 },
      status: 'confirmed', createdAt: NOW - 4 * DAY, startedAt: NOW - 4 * DAY, deliveredAt: NOW - 4 * DAY + 3 * HOUR, confirmedAt: NOW - 3 * DAY,
      timeline: [{ k: 'paid', at: NOW - 4 * DAY, t: '결제가 완료되었어요' }, { k: 'confirmed', at: NOW - 3 * DAY, t: '구매를 확정했어요' }],
    },
    {
      id: 'od_9', no: 'IT-2412-0901', productId: 'pd_card', proId: 'pro_ondo', tier: 'DELUXE', options: [],
      title: '카페·브랜드 명함 디자인 + 인쇄', customer: '문가영',
      amount: { base: 68000, opt: 0, subtotal: 68000, feeCustomer: 1360, total: 69360, feePro: 2040, payout: 65960, feeRate: 5 },
      status: 'confirmed', createdAt: NOW - 8 * DAY, startedAt: NOW - 8 * DAY, deliveredAt: NOW - 6 * DAY, confirmedAt: NOW - 5 * DAY,
      timeline: [{ k: 'paid', at: NOW - 8 * DAY, t: '결제가 완료되었어요' }, { k: 'confirmed', at: NOW - 5 * DAY, t: '구매를 확정했어요' }],
    },
    {
      id: 'od_10', no: 'IT-2412-1059', productId: 'pd_banner', proId: 'pro_leaf', tier: 'DELUXE', options: ['rush'],
      title: '배너·썸네일 디자인 세트', customer: '서지호',
      amount: { base: 110000, opt: 25000, subtotal: 135000, feeCustomer: 2700, total: 137700, feePro: 4050, payout: 130950, feeRate: 5 },
      status: 'delivered', createdAt: NOW - 2 * DAY, startedAt: NOW - 2 * DAY, deliveredAt: NOW - 1 * DAY, confirmedAt: null,
      timeline: [{ k: 'paid', at: NOW - 2 * DAY, t: '결제가 완료되었어요' }, { k: 'delivered', at: NOW - 1 * DAY, t: '작업물이 납품되었어요' }],
    },
    {
      id: 'od_1', no: 'IT-2412-1042', productId: 'pd_card', proId: 'pro_ondo', tier: 'DELUXE', options: ['src'],
      title: '카페·브랜드 명함 디자인 + 인쇄', customer: '김서연',
      amount: { base: 68000, opt: 33000, subtotal: 101000, feeCustomer: 2020, total: 103020, feePro: 3030, payout: 97970, feeRate: 5 },
      status: 'delivered', createdAt: NOW - 4 * DAY, startedAt: NOW - 4 * DAY, deliveredAt: NOW - 1 * DAY, confirmedAt: null,
      timeline: [
        { k: 'paid', at: NOW - 4 * DAY, t: '결제가 완료되었어요' },
        { k: 'working', at: NOW - 4 * DAY + 2 * HOUR, t: '전문가가 작업을 시작했어요' },
        { k: 'delivered', at: NOW - 1 * DAY, t: '작업물이 납품되었어요' },
      ],
    },
    {
      id: 'od_2', no: 'IT-2412-1051', productId: 'pd_clean', proId: 'pro_clean', tier: 'STANDARD', options: [],
      title: '입주청소 24평 풀패키지', customer: '김서연',
      amount: { base: 180000, opt: 0, subtotal: 180000, feeCustomer: 3600, total: 183600, feePro: 5400, payout: 174600, feeRate: 5 },
      status: 'working', createdAt: NOW - 1 * DAY, startedAt: NOW - 1 * DAY, deliveredAt: null, confirmedAt: null,
      timeline: [
        { k: 'paid', at: NOW - 1 * DAY, t: '결제가 완료되었어요' },
        { k: 'working', at: NOW - 1 * DAY + 30 * MIN, t: '전문가가 일정을 확정했어요' },
      ],
    },
    {
      id: 'od_3', no: 'IT-2412-0988', productId: 'pd_phone', proId: 'pro_phone', tier: 'PREMIUM', options: ['battery'],
      title: '아이폰 액정 교체 (당일 수리)', customer: '김서연',
      amount: { base: 139000, opt: 45000, subtotal: 184000, feeCustomer: 3680, total: 187680, feePro: 5520, payout: 178480, feeRate: 5 },
      status: 'confirmed', createdAt: NOW - 3 * DAY, startedAt: NOW - 3 * DAY, deliveredAt: NOW - 3 * DAY + 4 * HOUR, confirmedAt: NOW - 3 * DAY + 6 * HOUR,
      timeline: [
        { k: 'paid', at: NOW - 3 * DAY, t: '결제가 완료되었어요' },
        { k: 'working', at: NOW - 3 * DAY + HOUR, t: '방문 수리를 시작했어요' },
        { k: 'delivered', at: NOW - 3 * DAY + 4 * HOUR, t: '수리가 완료되었어요' },
        { k: 'confirmed', at: NOW - 3 * DAY + 6 * HOUR, t: '구매를 확정했어요' },
      ],
    },
    {
      id: 'od_4', no: 'IT-2412-1063', productId: 'pd_detail', proId: 'pro_leaf', tier: 'DELUXE', options: [],
      title: '스마트스토어 상세페이지 기획·디자인', customer: '김서연',
      amount: { base: 220000, opt: 0, subtotal: 220000, feeCustomer: 4400, total: 224400, feePro: 6600, payout: 213400, feeRate: 5 },
      status: 'confirmed', createdAt: NOW - 3 * DAY, startedAt: NOW - 3 * DAY, deliveredAt: NOW - 2 * DAY, confirmedAt: NOW - 4 * HOUR,
      timeline: [
        { k: 'paid', at: NOW - 3 * DAY, t: '결제가 완료되었어요' },
        { k: 'working', at: NOW - 3 * DAY + 3 * HOUR, t: '작업을 시작했어요' },
        { k: 'delivered', at: NOW - 2 * DAY, t: '작업물이 납품되었어요' },
        { k: 'confirmed', at: NOW - 4 * HOUR, t: '구매를 확정했어요' },
      ],
    },
  ];

  /* ---------- 채팅 시드 ---------- */
  const THREADS = [
    {
      id: 'th_1', requestId: 'rq_1', proId: 'pro_ondo', customerName: '김서연', createdAt: NOW - 4 * HOUR, readByPro: 2, readByCustomer: 3,
      messages: [
        { id: 'm1', from: 'system', kind: 'quote', text: '견적서가 도착했어요', amount: 118000, days: 3, at: NOW - 4 * HOUR },
        { id: 'm2', from: 'pro', kind: 'text', text: '안녕하세요! 카페 사진 몇 장 볼 수 있을까요? 분위기에 맞춰 종이 색을 추천드리고 싶습니다.', at: NOW - 3 * HOUR - 40 * MIN },
        { id: 'm3', from: 'customer', kind: 'text', text: '네, 매장 사진 보내드릴게요. 따뜻한 우드 톤이에요.', at: NOW - 3 * HOUR - 20 * MIN },
        { id: 'm4', from: 'pro', kind: 'text', text: '그럼 아이보리 수입지에 먹색 인쇄가 잘 어울릴 것 같아요. 시안 먼저 보여드릴게요.', at: NOW - 3 * HOUR },
      ],
    },
    {
      id: 'th_2', requestId: null, orderId: 'od_2', proId: 'pro_clean', customerName: '박하늘', createdAt: NOW - 1 * DAY, readByPro: 1, readByCustomer: 1,
      messages: [
        { id: 'm1', from: 'system', kind: 'order', text: '주문이 결제되었어요', amount: 183600, at: NOW - 1 * DAY },
        { id: 'm2', from: 'customer', kind: 'text', text: '금요일 오전 9시에 방문 가능하실까요?', at: NOW - 22 * HOUR },
        { id: 'm3', from: 'pro', kind: 'text', text: '네, 9시에 3인 1팀으로 방문하겠습니다. 주차는 지하 2층에 하시면 됩니다.', at: NOW - 21 * HOUR },
      ],
    },
    {
      id: 'th_3', requestId: 'rq_2', proId: 'pro_pixel', customerName: '이도현', createdAt: NOW - 40 * MIN, readByPro: 0, readByCustomer: 1,
      messages: [
        { id: 'm1', from: 'system', kind: 'quote', text: '견적서가 도착했어요', amount: 428000, days: 10, at: NOW - 40 * MIN },
        { id: 'm2', from: 'customer', kind: 'text', text: '결제 연동까지 포함된 금액 맞나요?', at: NOW - 20 * MIN },
      ],
    },
  ];

  /* ---------- 관리자 시드 ---------- */
  const ADMIN = {
    id: 'admin', pw: 'itgo2026', name: '운영자',
    fees: CATS.reduce((a, c) => (a[c.id] = c.fee, a), {}),
    approvals: [
      { id: 'ap_1', proId: 'pro_logolab', at: NOW - 2 * DAY, status: 'pending', type: '입점 신청', docs: ['사업자등록증', '본인확인', '주소확인'], memo: '부산 해운대 · 디자인' },
      { id: 'ap_2', proId: 'pro_growth', at: NOW - 6 * HOUR, status: 'pending', type: '입점 신청', docs: ['사업자등록증', '본인확인', '주소확인'], memo: '서울 영등포 · 마케팅' },
      { id: 'ap_3', proId: 'pro_space', at: NOW - 9 * DAY, status: 'approved', type: '입점 신청', docs: ['사업자등록증', '본인확인', '주소확인'], memo: '서울·인천 · 인테리어' },
      { id: 'ap_4', proId: 'pro_move', at: NOW - 14 * DAY, status: 'rejected', type: '입점 신청', docs: ['사업자등록증'], memo: '주소 확인 서류 누락' },
    ],
    reports: [
      { id: 'rp_1', type: '직거래 의심', target: 'th_1', proId: 'pro_ondo', at: NOW - 3 * HOUR, status: 'open', detail: '채팅에서 휴대폰 번호가 감지되었습니다.', snippet: '010-33**-**21' },
      { id: 'rp_2', type: '허위 요청', target: 'rq_3', proId: null, at: NOW - 20 * MIN, status: 'open', detail: '요청 내용이 20자 미만입니다.', snippet: '24평 아파트 입주청소' },
      { id: 'rp_3', type: '직거래 의심', target: 'th_2', proId: 'pro_clean', at: NOW - 20 * HOUR, status: 'resolved', detail: '계좌번호 감지 · 안내 카드 발송', snippet: '국민은행 ***-**-***' },
    ],
    logs: [
      { id: 'lg_1', at: NOW - 26 * HOUR, actor: '관리자', action: '입점 승인', target: '공간결', detail: '실사 서류 3종 확인' },
      { id: 'lg_2', at: NOW - 20 * HOUR, actor: '시스템', action: '직거래 안내 카드', target: 'th_2', detail: '계좌번호 패턴 감지' },
      { id: 'lg_3', at: NOW - 6 * HOUR, actor: '업주', action: '입점 신청', target: '그로스랩', detail: '사업자·본인·주소 인증 제출' },
    ],
  };

  /* ---------- DB ---------- */
  function seedDb() {
    const db = {
      v: V, createdAt: NOW,
      customer: { name: '김서연', phone: '010-****-4821', verified: true, uses: 3, done: 2, refunds: 0, coupons: [{ id: 'cp1', name: '첫 구매 10% 할인', off: 0.1, min: 30000, exp: NOW + 20 * DAY }], liked: ['pd_logo', 'pd_detail'], recent: ['pd_web1', 'pd_card', 'pd_clean'] },
      pros: PROS, products: PRODUCTS, requests: REQUESTS, quotes: QUOTES, orders: ORDERS, reviews: REVIEWS, threads: THREADS,
      admin: ADMIN, cash: {}, wallet: {}, notifications: [], seq: 1100,
    };
    PROS.forEach((p) => {
      db.cash[p.id] = { balance: p.id === 'pro_ondo' ? 194000 : 48000, history: p.id === 'pro_ondo' ? [] : [{ id: 'c' + p.id, type: 'charge', amount: 60000, note: '카드 충전', at: NOW - 9 * DAY, balance: 60000 }, { id: 'd' + p.id, type: 'spend', amount: -12000, note: '견적 발송 4건', at: NOW - 3 * DAY, balance: 48000 }] };
      db.wallet[p.id] = { released: 0, withdrawn: 0, history: [] };
    });
    db.cash['pro_ondo'].history = [
      { id: 'c1', type: 'charge', amount: 200000, note: '카드 충전', at: NOW - 20 * DAY, balance: 200000 },
      { id: 'c2', type: 'spend', amount: -3000, note: '견적 발송 · 명함·인쇄물', at: NOW - 18 * DAY, balance: 197000 },
      { id: 'c3', type: 'spend', amount: -3000, note: '견적 발송 · 로고·브랜딩', at: NOW - 12 * DAY, balance: 194000 },
      { id: 'c4', type: 'spend', amount: -3000, note: '견적 발송 · 명함·인쇄물', at: NOW - 4 * HOUR, balance: 191000 },
      { id: 'c5', type: 'refund', amount: 3000, note: '자동 환불 100% · 48시간 미열람', at: NOW - 2 * HOUR, balance: 194000 },
    ];
    db.cash['pro_ondo'].balance = 194000;
    db.pros.find((p) => p.id === 'pro_ondo').verified = true;
    db.pros.find((p) => p.id === 'pro_logolab').verified = false;
    db.pros.find((p) => p.id === 'pro_growth').verified = false;
    // 대표 업주 계정 = 스튜디오 온도
    db.me = 'pro_ondo';
    return db;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return seedDb();
      const db = JSON.parse(raw);
      if (!db || db.v !== V) return seedDb();
      return db;
    } catch (e) { return seedDb(); }
  }

  let db = load();
  let subs = [];
  const emit = () => subs.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
  function save(silent) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
    if (!silent) emit();
  }
  function reset() { db = seedDb(); save(); }
  function onChange(fn) { subs.push(fn); return () => { subs = subs.filter((x) => x !== fn); }; }
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { db = load(); subs.forEach((f) => { try { f(); } catch (x) { } }); }
  });
  window.addEventListener('focus', () => {
    const fresh = load();
    if (JSON.stringify(fresh) !== JSON.stringify(db)) { db = fresh; subs.forEach((f) => { try { f(); } catch (x) { } }); }
  });

  /* ---------- 파생/조회 ---------- */
  const cat = (id) => CATS.find((c) => c.id === id) || CATS[0];
  const pro = (id) => db.pros.find((p) => p.id === id);
  const product = (id) => db.products.find((p) => p.id === id);
  const request = (id) => db.requests.find((r) => r.id === id);
  const quote = (id) => db.quotes.find((q) => q.id === id);
  const order = (id) => db.orders.find((o) => o.id === id);
  const thread = (id) => db.threads.find((t) => t.id === id);
  const quotesOf = (rid) => db.quotes.filter((q) => q.requestId === rid && q.status !== 'refund100' && q.status !== 'refund30');
  const ordersOfPro = (pid) => db.orders.filter((o) => o.proId === pid);
  const productsOfPro = (pid) => db.products.filter((p) => p.proId === pid);
  const feeOf = (catId) => (db.admin.fees[catId] != null ? db.admin.fees[catId] : cat(catId).fee);
  const feeGroup = (catId) => {
    const c = catId;
    if (['move', 'install', 'marketing', 'media', 'doc', 'beauty', 'lesson', 'hobby', 'pet', 'car'].includes(c)) return '생활';
    if (['it', 'design', 'tax'].includes(c)) return '전문';
    return '시공';
  };
  const available = (pid) => {
    const w = db.wallet[pid] || { released: 0 };
    let sum = 0;
    db.orders.filter((o) => o.proId === pid && o.confirmedAt).forEach((o) => {
      if (Date.now() >= o.confirmedAt + 12 * HOUR) sum += o.amount.payout;
    });
    return sum - (w.withdrawn || 0);
  };
  const pending = (pid) => {
    let sum = 0; let soonest = null;
    db.orders.filter((o) => o.proId === pid && o.confirmedAt).forEach((o) => {
      const rel = o.confirmedAt + 12 * HOUR;
      if (Date.now() < rel) { sum += o.amount.payout; if (!soonest || rel < soonest) soonest = rel; }
    });
    return { sum, soonest };
  };
  const autoConfirmAt = (o) => (o.deliveredAt ? o.deliveredAt + 5 * DAY : null);

  /* ---------- 타임 스윕 (자동 확정/예치 해제/자동 환불) ---------- */
  function sweep() {
    let changed = false;
    db.orders.forEach((o) => {
      if (o.status === 'delivered' && o.deliveredAt && Date.now() >= o.deliveredAt + 5 * DAY) {
        o.status = 'confirmed'; o.confirmedAt = o.deliveredAt + 5 * DAY;
        o.timeline.push({ k: 'confirmed', at: o.confirmedAt, t: '5일이 지나 자동으로 구매확정 되었어요' });
        log('시스템', '자동 구매확정', o.no, '납품 후 5일 경과');
        changed = true;
      }
    });
    db.quotes.forEach((q) => {
      if (q.status === 'wait' && Date.now() - q.createdAt >= 48 * HOUR) {
        q.status = 'refund100'; q.refundedAt = Date.now();
        cashAdd(q.proId, q.fee, '자동 환불 100% · 48시간 미열람', 'refund');
        log('시스템', '견적비 자동환불 100%', pro(q.proId)?.store || q.proId, '48시간 미열람');
        changed = true;
      } else if (q.status === 'viewed' && !q.replied && q.viewedAt && Date.now() - q.viewedAt >= 24 * HOUR) {
        q.status = 'refund30'; q.refundedAt = Date.now();
        const amt = Math.round(q.fee * 0.3);
        cashAdd(q.proId, amt, '자동 환불 30% · 열람 후 24시간 무응답', 'refund');
        log('시스템', '견적비 자동환불 30%', pro(q.proId)?.store || q.proId, '열람 후 24시간 무응답');
        changed = true;
      }
    });
    if (changed) save(true);
  }

  /* ---------- 액션 ---------- */
  function log(actor, action, target, detail) {
    db.admin.logs.unshift({ id: uid('lg'), at: Date.now(), actor, action, target: target || '-', detail: detail || '' });
    if (db.admin.logs.length > 200) db.admin.logs.length = 200;
  }
  function cashAdd(pid, amount, note, type) {
    const c = db.cash[pid] || (db.cash[pid] = { balance: 0, history: [] });
    c.balance += amount;
    c.history.unshift({ id: uid('c'), type: type || 'charge', amount, note, at: Date.now(), balance: c.balance });
    return c;
  }
  function chargeCash(pid, amount) {
    cashAdd(pid, amount, '카드 충전', 'charge');
    log('업주', '캐시 충전', pro(pid)?.store, wonW(amount));
    save(); return db.cash[pid].balance;
  }
  function withdraw(pid) {
    const amt = available(pid);
    if (amt < 10000) return { ok: false, msg: '출금 가능 금액이 10,000원 이상이어야 합니다.' };
    const w = db.wallet[pid] || (db.wallet[pid] = { withdrawn: 0, history: [] });
    w.withdrawn += amt;
    w.history.unshift({ id: uid('w'), amount: amt, at: Date.now(), status: '신청완료' });
    log('업주', '출금 신청', pro(pid)?.store, wonW(amt));
    save(); return { ok: true, amount: amt };
  }
  function nextNo(prefix) { db.seq += 1; return prefix + '-2412-' + db.seq; }

  function addRequest(data) {
    const r = {
      id: uid('rq'), no: nextNo('RQ'), cat: data.cat, sub: data.sub, title: data.title, answers: data.answers || {},
      region: data.region, date: data.date, budget: data.budget, detail: data.detail, mode: data.mode || 'all',
      targetPro: data.targetPro || null, customer: { ...db.customer }, createdAt: Date.now(), status: 'open', views: 0,
    };
    db.requests.unshift(r);
    // 지정 요청이 아니면 3초 뒤 자동으로 견적 도착을 흉내내는 예약 플래그
    log('고객', '견적 요청', r.no, `${r.title} · ${wonW(0)}`);
    save();
    return r;
  }
  function addQuote(reqId, pid, price, days, message) {
    const r = request(reqId); if (!r) return { ok: false, msg: '요청서를 찾을 수 없습니다.' };
    if (quotesOf(reqId).length >= 5) return { ok: false, msg: '이 요청은 이미 5명의 견적이 도착해 마감되었습니다.' };
    const fee = feeOf(r.cat);
    const c = db.cash[pid];
    if (!c || c.balance < fee) return { ok: false, msg: '캐시가 부족합니다. 충전 후 발송해 주세요.', need: fee };
    cashAdd(pid, -fee, '견적 발송 · ' + r.sub, 'spend');
    const q = { id: uid('qt'), requestId: reqId, proId: pid, price: Number(price), days: Number(days), message, createdAt: Date.now(), viewedAt: null, status: 'wait', fee, replied: false };
    db.quotes.unshift(q);
    r.status = 'quoted';
    r.views = (r.views || 0);
    const t = ensureThread(reqId, pid, r.customer.name);
    pushMsg(t.id, { from: 'system', kind: 'quote', text: '견적서가 도착했어요', amount: q.price, days: q.days });
    log('업주', '견적 발송', pro(pid)?.store, `${r.no} · ${wonW(price)} · 발송비 ${wonW(fee)} 차감`);
    save();
    return { ok: true, quote: q, fee };
  }
  function ensureThread(reqId, pid, name) {
    let t = db.threads.find((x) => x.proId === pid && (reqId ? x.requestId === reqId : x.customerName === name));
    if (!t) {
      t = { id: uid('th'), requestId: reqId || null, proId: pid, customerName: name || db.customer.name, createdAt: Date.now(), messages: [], readByPro: 0, readByCustomer: 0 };
      db.threads.unshift(t);
    }
    return t;
  }
  const GUIDE = '잇고 알리미 · 휴대폰·계좌번호를 받으셨나요? 직접 거래는 사기·피싱 위험이 있어요. 결제와 납품은 잇고 안전결제로 진행하면 문제가 생겼을 때 보호받을 수 있습니다.';
  function detectOffPlatform(text) {
    const t = String(text || '');
    if (/01[016789][\s\-\.]?\d{3,4}[\s\-\.]?\d{4}/.test(t)) return '휴대폰 번호';
    if (/\d{2,3}[\-\s]\d{2,6}[\-\s]\d{2,6}/.test(t) && /(은행|계좌|농협|국민|신한|우리|하나|카카오뱅크|토스뱅크)/.test(t)) return '계좌번호';
    if (/(카톡|카카오톡|오픈채팅|텔레그램|인스타\s?DM)/.test(t)) return '외부 메신저';
    return null;
  }
  function pushMsg(tid, m) {
    const t = thread(tid); if (!t) return;
    const msg = { id: uid('m'), at: Date.now(), from: 'system', kind: 'text', text: '', ...m };
    t.messages.push(msg); return msg;
  }
  function sendMessage(tid, from, text) {
    const t = thread(tid); if (!t) return;
    const m = pushMsg(tid, { from, kind: 'text', text });
    const hit = detectOffPlatform(text);
    if (hit) {
      pushMsg(tid, { from: 'system', kind: 'guide', text: GUIDE, detected: hit });
      db.admin.reports.unshift({ id: uid('rp'), type: '직거래 의심', target: tid, proId: t.proId, at: Date.now(), status: 'open', detail: `채팅에서 ${hit} 감지`, snippet: text.slice(0, 24) });
      log('시스템', '직거래 안내 카드', tid, hit + ' 감지');
    }
    if (from === 'customer') t.readByCustomer = t.messages.length; else t.readByPro = t.messages.length;
    save(); return m;
  }
  function markRead(tid, who) {
    const t = thread(tid); if (!t) return;
    if (who === 'pro') t.readByPro = t.messages.length; else t.readByCustomer = t.messages.length;
    save(true);
  }
  function viewQuotes(reqId) {
    const r = request(reqId); if (!r) return;
    r.views = (r.views || 0) + 1;
    db.quotes.filter((q) => q.requestId === reqId && q.status === 'wait').forEach((q) => { q.status = 'viewed'; q.viewedAt = Date.now(); });
    save(true);
  }
  function replyQuote(qid) {
    const q = quote(qid); if (q && q.status === 'viewed') { q.replied = true; save(true); }
  }
  function hireQuote(qid) {
    const q = quote(qid); if (!q) return null;
    const r = request(q.requestId);
    const p = pro(q.proId);
    q.status = 'hired'; q.replied = true;
    r.status = 'hired';
    db.quotes.filter((x) => x.requestId === r.id && x.id !== qid && (x.status === 'wait' || x.status === 'viewed')).forEach((x) => { x.status = 'lost'; });
    const subtotal = q.price;
    const feeCustomer = Math.round(subtotal * 0.02);
    const feePro = Math.round(subtotal * 0.03);
    const o = {
      id: uid('od'), no: nextNo('IT'), productId: null, proId: q.proId, tier: 'QUOTE', options: [], quoteId: q.id, requestId: r.id,
      title: r.title, customer: r.customer.name,
      amount: { base: subtotal, opt: 0, subtotal, feeCustomer, total: subtotal + feeCustomer, feePro, payout: subtotal - feePro, feeRate: 5 },
      status: 'working', createdAt: Date.now(), startedAt: Date.now(), deliveredAt: null, confirmedAt: null,
      timeline: [{ k: 'paid', at: Date.now(), t: '견적을 수락하고 결제했어요' }, { k: 'working', at: Date.now(), t: '작업이 시작되었어요' }],
    };
    db.orders.unshift(o);
    const t = ensureThread(r.id, q.proId, r.customer.name);
    pushMsg(t.id, { from: 'system', kind: 'order', text: '견적을 수락했어요. 안전결제로 진행됩니다.', amount: o.amount.total });
    log('고객', '견적 수락', o.no, `${p?.store} · ${wonW(q.price)}`);
    save();
    return o;
  }
  function calcOrder(pid, tier, optIds) {
    const p = product(pid);
    const t = p.tiers[tier];
    const opts = (optIds || []).map((id) => p.options.find((o) => o.id === id)).filter(Boolean);
    const base = t.price;
    const opt = opts.reduce((a, o) => a + o.add, 0);
    const subtotal = base + opt;
    const feeCustomer = Math.round(subtotal * 0.02);
    const feePro = Math.round(subtotal * 0.03);
    const days = Math.max(1, t.days + opts.reduce((a, o) => a + (o.days || 0), 0));
    return { base, opt, opts, subtotal, feeCustomer, total: subtotal + feeCustomer, feePro, payout: subtotal - feePro, days, feeRate: 5 };
  }
  function createOrder(pid, tier, optIds) {
    const p = product(pid); const c = calcOrder(pid, tier, optIds);
    const o = {
      id: uid('od'), no: nextNo('IT'), productId: pid, proId: p.proId, tier, options: optIds || [],
      title: p.title, customer: db.customer.name,
      amount: { base: c.base, opt: c.opt, subtotal: c.subtotal, feeCustomer: c.feeCustomer, total: c.total, feePro: c.feePro, payout: c.payout, feeRate: 5 },
      status: 'paid', createdAt: Date.now(), startedAt: null, deliveredAt: null, confirmedAt: null,
      timeline: [{ k: 'paid', at: Date.now(), t: '결제가 완료되었어요' }],
    };
    db.orders.unshift(o);
    const t = ensureThread(null, p.proId, db.customer.name);
    pushMsg(t.id, { from: 'system', kind: 'order', text: '주문이 결제되었어요', amount: c.total });
    log('고객', '상품 결제', o.no, `${p.title} · ${tier} · ${wonW(c.total)}`);
    save();
    return o;
  }
  function setOrderStatus(oid, status, note) {
    const o = order(oid); if (!o) return;
    o.status = status;
    const t = Date.now();
    if (status === 'working') o.startedAt = t;
    if (status === 'delivered') o.deliveredAt = t;
    if (status === 'confirmed') o.confirmedAt = t;
    const label = { working: '작업을 시작했어요', revision: '수정을 요청했어요', delivered: '작업물이 납품되었어요', confirmed: '구매를 확정했어요' }[status] || status;
    o.timeline.push({ k: status, at: t, t: note || label });
    log(status === 'delivered' ? '업주' : '고객', label, o.no, note || '');
    save();
  }
  function addReview(oid, rating, text, tags) {
    const o = order(oid); if (!o) return;
    db.reviews.unshift({ id: uid('rv'), productId: o.productId, proId: o.proId, name: db.customer.name, rating, at: Date.now(), text, tags: tags || [], reply: '', orderId: oid });
    o.reviewed = true;
    const p = product(o.productId);
    if (p) { p.reviews += 1; p.rating = Math.round(((p.rating * (p.reviews - 1) + rating) / p.reviews) * 10) / 10; }
    log('고객', '후기 작성', o.no, `${rating}점`);
    save();
  }
  function approve(apid, ok, memo) {
    const a = db.admin.approvals.find((x) => x.id === apid); if (!a) return;
    a.status = ok ? 'approved' : 'rejected'; a.memo = memo || a.memo; a.decidedAt = Date.now();
    const p = pro(a.proId); if (p) p.verified = ok;
    log('관리자', ok ? '입점 승인' : '입점 반려', p?.store || a.proId, memo || '');
    save();
  }
  function setFee(catId, amount) {
    db.admin.fees[catId] = Number(amount) || 0;
    log('관리자', '견적 발송비 변경', cat(catId).name, wonW(amount));
    save();
  }
  function resolveReport(rid, action) {
    const r = db.admin.reports.find((x) => x.id === rid); if (!r) return;
    r.status = 'resolved'; r.resolvedAt = Date.now(); r.action = action;
    if (action === '환불 100%') {
      const q = db.quotes.find((x) => x.requestId === r.target && (x.status === 'wait' || x.status === 'viewed'));
      if (q) { cashAdd(q.proId, q.fee, '신고 승인 환불 100% · 허위 요청', 'refund'); q.status = 'refund100'; }
    }
    log('관리자', '신고 처리', r.id, action);
    save();
  }
  function notify(text, kind) { db.notifications.unshift({ id: uid('nt'), text, kind: kind || 'info', at: Date.now() }); }
  function toggleLike(pid) {
    const i = db.customer.liked.indexOf(pid);
    if (i >= 0) db.customer.liked.splice(i, 1); else db.customer.liked.unshift(pid);
    save(); return i < 0;
  }
  function pushRecent(pid) {
    db.customer.recent = [pid, ...db.customer.recent.filter((x) => x !== pid)].slice(0, 6);
    save(true);
  }

  sweep();

  window.ITGO = {
    db: () => db, save, reset, onChange, sweep,
    CATS, Q, questionsFor, TIERS,
    cat, pro, product, request, quote, order, thread, quotesOf, ordersOfPro, productsOfPro,
    feeOf, feeGroup, available, pending, autoConfirmAt,
    won, wonW, esc, dstr, dtstr, ago, left, uid,
    addRequest, addQuote, hireQuote, viewQuotes, replyQuote, ensureThread, pushMsg, sendMessage, markRead, detectOffPlatform, GUIDE,
    calcOrder, createOrder, setOrderStatus, addReview, chargeCash, withdraw, cashAdd, approve, setFee, resolveReport, log, notify, toggleLike, pushRecent,
    now: () => Date.now(), MIN, HOUR, DAY,
  };
})();
