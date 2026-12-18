/* ============================================================================
   포우즈 PAWS — 데모 상품 16종 · 산책 세트 4종 · 사이즈표 · 급여량 데이터
   ※ 이 파일은 assets/data.py 에서 자동 생성됩니다 (python3 assets/gen_data_js.py).
   · 카페24 실제 몰에서는 상품 진열 모듈이 상품을 그리고, 이 파일은
     미리보기의 컬러 스와치 · 장바구니 드로어 · 상품 상세 전환 · 가이드 계산기에만 쓰입니다.
   · 상품을 바꾸려면 assets/data.py 를 고치고 gen_data_js.py 를 다시 실행하세요.
   ============================================================================ */
(function () {
  'use strict';

  var CATS = [
  {
    "key": "all",
    "name": "전체",
    "en": "ALL",
    "cate": 0
  },
  {
    "key": "dog",
    "name": "강아지",
    "en": "DOG",
    "cate": 201
  },
  {
    "key": "cat",
    "name": "고양이",
    "en": "CAT",
    "cate": 202
  },
  {
    "key": "walk",
    "name": "산책",
    "en": "WALK",
    "cate": 203
  },
  {
    "key": "living",
    "name": "리빙",
    "en": "LIVING",
    "cate": 204
  },
  {
    "key": "treat",
    "name": "간식",
    "en": "TREAT",
    "cate": 205
  }
];

  var P = [
  {
    "no": 1001,
    "code": "PA26-01",
    "name": "데일리 노즈워크 하네스",
    "en": "Daily Nosework Harness",
    "cat": "산책",
    "catKeys": [
      "walk",
      "dog"
    ],
    "price": 34000,
    "badge": [
      "NEW",
      "BEST"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "포레스트",
        "hex": "#3B5346",
        "img": "pa-p01-a"
      },
      {
        "name": "샌드",
        "hex": "#B79A76",
        "img": "pa-p01-b"
      },
      {
        "name": "네이비",
        "hex": "#2C3A4C",
        "img": "pa-p01-c"
      }
    ],
    "imgs": [
      "pa-p01-a",
      "pa-p01-b",
      "pa-p01-c"
    ],
    "summary": "목이 아닌 가슴 위로 압을 나눠 주는 H자형 하네스입니다. 등판 가운데 손잡이가 있어 차가 많은 길에서 잠깐 붙잡기 편합니다.",
    "detail": "목이 아닌 가슴 위로 압을 나눠 주는 H자형 하네스입니다. 등판 가운데 손잡이가 있어 차가 많은 길에서 잠깐 붙잡기 편합니다. 가슴 스트랩은 앞다리 뒤쪽에 오게 조절하고, 등판에는 밤 산책에도 잘 보이도록 반사 스트라이프를 넣었습니다.",
    "fabric": "폴리에스터 메쉬 · 반사 스트라이프 · 금속 D링",
    "fit": "가슴둘레 S 32–38 / M 38–46 / L 46–56 / XL 56–68cm · 무게 130–210g",
    "model": "비글 18kg · L 착용",
    "care": "찬물 손세탁 · 중성세제 · 그늘에서 건조",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "sizeType": "harness",
    "stockNote": "이번 주 30개 한정"
  },
  {
    "no": 1002,
    "code": "PA26-02",
    "name": "프리 러닝 리드줄 3m",
    "en": "Free Running Leash",
    "cat": "산책",
    "catKeys": [
      "walk",
      "dog"
    ],
    "price": 24000,
    "badge": [
      "BEST"
    ],
    "optLabel": "컬러",
    "sizeLabel": "길이",
    "colors": [
      {
        "name": "블랙",
        "hex": "#262626",
        "img": "pa-p02-a"
      },
      {
        "name": "스톤",
        "hex": "#8C8A84",
        "img": "pa-p02-b"
      },
      {
        "name": "크림",
        "hex": "#D9CFBF",
        "img": "pa-p02-c"
      }
    ],
    "imgs": [
      "pa-p02-a",
      "pa-p02-b",
      "pa-p02-c"
    ],
    "summary": "가볍고 잘 꼬이지 않는 편조 나일론 리드줄입니다. 손잡이 안쪽에 얇은 패드를 넣어 짧게 감아 쥐어도 손목이 덜 아픕니다.",
    "detail": "가볍고 잘 꼬이지 않는 편조 나일론 리드줄입니다. 손잡이 안쪽에 얇은 패드를 넣어 짧게 감아 쥐어도 손목이 덜 아픕니다. 카라비너는 한 손으로도 잠글 수 있는 금속 스냅을 씁니다.",
    "fabric": "편조 나일론 · 금속 카라비너 · 네오프렌 손잡이 패드",
    "fit": "폭 2.0cm · 카라비너 6cm · 3m 150g / 5m 180g",
    "model": "중형견 12–20kg 기준",
    "care": "찬물 손세탁 · 그늘 건조",
    "sizes": [
      "3m",
      "5m"
    ],
    "sizeType": "leash",
    "stockNote": ""
  },
  {
    "no": 1003,
    "code": "PA26-03",
    "name": "에어 메쉬 슬링백",
    "en": "Air Mesh Sling Bag",
    "cat": "산책",
    "catKeys": [
      "walk",
      "dog"
    ],
    "price": 59000,
    "badge": [
      "NEW",
      "BEST"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "브라운",
        "hex": "#8B6A4E",
        "img": "pa-p03-a"
      },
      {
        "name": "아이보리",
        "hex": "#EAE3D4",
        "img": "pa-p03-b"
      },
      {
        "name": "스카이",
        "hex": "#8FB3C7",
        "img": "pa-p03-c"
      }
    ],
    "imgs": [
      "pa-p03-a",
      "pa-p03-b",
      "pa-p03-c"
    ],
    "summary": "어깨에 걸치는 슬링백형 이동 가방입니다. 옆면 메쉬로 공기가 통하고, 바닥에는 미끄럼 방지 패드를 넣어 아이가 움직여도 자리가 잘 밀리지 않습니다.",
    "detail": "어깨에 걸치는 슬링백형 이동 가방입니다. 옆면 메쉬로 공기가 통하고, 바닥에는 미끄럼 방지 패드를 넣어 아이가 움직여도 자리가 잘 밀리지 않습니다. 안쪽에는 안전 리드 고리가 있어 목줄을 연결해 둘 수 있습니다.",
    "fabric": "폴리에스터 메쉬 · 코튼 캔버스 안감 · 지퍼",
    "fit": "S 3–5kg (34×38cm, 420g) / M 5–8kg (40×44cm, 520g)",
    "model": "포메라니안 3.2kg · S 착용",
    "care": "중성세제 손세탁 · 통풍되는 그늘에서 건조",
    "sizes": [
      "S",
      "M"
    ],
    "sizeType": "bag",
    "stockNote": "한정 수량 입고"
  },
  {
    "no": 1004,
    "code": "PA26-04",
    "name": "세라믹 펫 식기",
    "en": "Ceramic Pet Bowl",
    "cat": "리빙",
    "catKeys": [
      "living",
      "dog",
      "cat"
    ],
    "price": 32000,
    "badge": [
      "BEST"
    ],
    "optLabel": "컬러",
    "sizeLabel": "용량",
    "colors": [
      {
        "name": "화이트",
        "hex": "#ECE9E1",
        "img": "pa-p04-a"
      },
      {
        "name": "스카이",
        "hex": "#94AEC2",
        "img": "pa-p04-b"
      },
      {
        "name": "포레스트",
        "hex": "#4A6B63",
        "img": "pa-p04-c"
      }
    ],
    "imgs": [
      "pa-p04-a",
      "pa-p04-b",
      "pa-p04-c"
    ],
    "summary": "높이를 낮게 잡아 목을 과하게 숙이지 않아도 먹기 편한 도자기 식기입니다. 바닥면에 고무링을 붙여 밥 먹을 때 그릇이 밀리지 않습니다.",
    "detail": "높이를 낮게 잡아 목을 과하게 숙이지 않아도 먹기 편한 도자기 식기입니다. 바닥면에 고무링을 붙여 밥 먹을 때 그릇이 밀리지 않습니다. 안쪽은 둥글게 처리해 혀가 닿는 느낌이 부드럽습니다.",
    "fabric": "고온 소성 도자기 · 식품용 유약 · 실리콘 고무링",
    "fit": "S 300ml (13cm, 380g) / M 600ml (16cm, 620g)",
    "model": "소형견·고양이 공용",
    "care": "식기세척기 사용 가능 · 전자레인지 사용 불가",
    "sizes": [
      "S",
      "M"
    ],
    "sizeType": "bowl",
    "stockNote": ""
  },
  {
    "no": 1005,
    "code": "PA26-05",
    "name": "클라우드 펫 방석",
    "en": "Cloud Pet Cushion",
    "cat": "리빙",
    "catKeys": [
      "living",
      "dog",
      "cat"
    ],
    "price": 49000,
    "badge": [
      "NEW"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "오트밀",
        "hex": "#D8CFC0",
        "img": "pa-p05-a"
      },
      {
        "name": "그레이",
        "hex": "#9A9A9A",
        "img": "pa-p05-b"
      },
      {
        "name": "코랄",
        "hex": "#C9655B",
        "img": "pa-p05-c"
      }
    ],
    "imgs": [
      "pa-p05-a",
      "pa-p05-b",
      "pa-p05-c"
    ],
    "summary": "구름처럼 부드러운 스폰지와 사계절 원단을 겹친 방석입니다. 옆면이 낮아 낮잠을 자다 고개를 올려도 턱이 걸리지 않습니다.",
    "detail": "구름처럼 부드러운 스폰지와 사계절 원단을 겹친 방석입니다. 옆면이 낮아 낮잠을 자다 고개를 올려도 턱이 걸리지 않습니다. 바닥면 전체에 미끄럼 방지 원단을 대어 원목 마루에서도 잘 밀리지 않습니다.",
    "fabric": "폴리에스터 벨루어 · 3겹 스폰지 · 미끄럼 방지 원단",
    "fit": "S 50×40cm / M 65×50cm / L 85×65cm · 높이 12–16cm",
    "model": "포메라니안 3.2kg · S / 도베르만 30kg · L",
    "care": "커버 분리 세탁 가능 (찬물·중성세제) · 건조기 사용 금지",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "bed",
    "stockNote": ""
  },
  {
    "no": 1006,
    "code": "PA26-06",
    "name": "수제 닭가슴살 육포 120g",
    "en": "Handmade Chicken Jerky",
    "cat": "간식",
    "catKeys": [
      "treat",
      "dog"
    ],
    "price": 14900,
    "badge": [
      "BEST"
    ],
    "optLabel": "구성",
    "sizeLabel": "용량",
    "colors": [
      {
        "name": "오리지널",
        "hex": "#D9A577",
        "img": "pa-p06-a"
      },
      {
        "name": "저염",
        "hex": "#C98F65",
        "img": "pa-p06-b"
      },
      {
        "name": "한입 사이즈",
        "hex": "#E0B589",
        "img": "pa-p06-c"
      }
    ],
    "imgs": [
      "pa-p06-a",
      "pa-p06-b",
      "pa-p06-c"
    ],
    "summary": "닭가슴살만 얇게 저며 저온 건조한 육포입니다. 밀가루와 방부제를 넣지 않아 예민한 아이 간식으로 부담이 적습니다.",
    "detail": "닭가슴살만 얇게 저며 저온 건조한 육포입니다. 밀가루와 방부제를 넣지 않아 예민한 아이 간식으로 부담이 적습니다. 결대로 찢어 주면 훈련 보상용으로도 나누어 주기 좋습니다.",
    "fabric": "국내산 닭가슴살 100% (첨가물 없음)",
    "fit": "단백질 78g · 조지방 4g / 100g 기준",
    "model": "5kg 이하 하루 10g 이내 권장",
    "care": "개봉 후 냉장 보관 · 2주 안에 급여",
    "sizes": [
      "120g"
    ],
    "sizeType": "treat",
    "stockNote": "주 2회 소량 제작"
  },
  {
    "no": 1007,
    "code": "PA26-07",
    "name": "원목 스크래처 타워",
    "en": "Wooden Scratching Tower",
    "cat": "고양이",
    "catKeys": [
      "cat",
      "living"
    ],
    "price": 89000,
    "badge": [
      "NEW",
      "BEST"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "내추럴",
        "hex": "#D8B98A",
        "img": "pa-p07-a"
      },
      {
        "name": "월넛",
        "hex": "#A97645",
        "img": "pa-p07-b"
      },
      {
        "name": "그레이",
        "hex": "#B7B0A6",
        "img": "pa-p07-c"
      }
    ],
    "imgs": [
      "pa-p07-a",
      "pa-p07-b",
      "pa-p07-c"
    ],
    "summary": "친환경 사이잘 로프를 감은 기둥 세 개와 원목 선반으로 만든 스크래처 타워입니다. 가장 높은 선반은 창가에 두면 햇볕을 쬐기 좋아 먼저 올라갑니다.",
    "detail": "친환경 사이잘 로프를 감은 기둥 세 개와 원목 선반으로 만든 스크래처 타워입니다. 가장 높은 선반은 창가에 두면 햇볕을 쬐기 좋아 먼저 올라갑니다. 기둥 간격을 촘촘히 잡아 어린 고양이도 오르내리기 편합니다.",
    "fabric": "자작나무 합판 · 사이잘 로프 · 저자극 카펫",
    "fit": "높이 128cm · 바닥 50×50cm · 무게 12.5kg",
    "model": "성묘 4–7kg 권장",
    "care": "로프 먼지는 진공청소기로 제거 · 물세탁 금지",
    "sizes": [
      "ONE SIZE"
    ],
    "sizeType": "free",
    "stockNote": "",
    "customTable": {
      "labels": [
        "높이",
        "바닥",
        "기둥 지름",
        "무게"
      ],
      "cols": [
        "ONE SIZE"
      ],
      "rows": [
        [
          128
        ],
        [
          "50 × 50cm"
        ],
        [
          "8cm"
        ],
        [
          "12.5kg"
        ]
      ]
    }
  },
  {
    "no": 1008,
    "code": "PA26-08",
    "name": "우비 레인코트",
    "en": "Raincoat",
    "cat": "산책",
    "catKeys": [
      "walk",
      "dog"
    ],
    "price": 38000,
    "badge": [
      "NEW"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "옐로",
        "hex": "#E0B03A",
        "img": "pa-p08-a"
      },
      {
        "name": "세이지",
        "hex": "#7C8A6A",
        "img": "pa-p08-b"
      },
      {
        "name": "오트",
        "hex": "#D6C8AE",
        "img": "pa-p08-c"
      }
    ],
    "imgs": [
      "pa-p08-a",
      "pa-p08-b",
      "pa-p08-c"
    ],
    "summary": "등부터 엉덩이까지 덮는 길이에 허리 스트랩을 더한 우비입니다. 배에 닿는 부분은 짧게 재단해 배변 때 젖지 않습니다.",
    "detail": "등부터 엉덩이까지 덮는 길이에 허리 스트랩을 더한 우비입니다. 배에 닿는 부분은 짧게 재단해 배변 때 젖지 않습니다. 소매는 고무 밴딩으로 조여 빗물이 안쪽으로 스며드는 것을 줄였습니다.",
    "fabric": "나일론 100% · 발수 코팅 · 반사 테이프",
    "fit": "등길이 S 28 / M 33 / L 38 / XL 44cm · 가슴둘레 S 34–42 / M 42–52 / L 52–64 / XL 64–78cm",
    "model": "비글 18kg · L 착용",
    "care": "물에 헹궈 그늘 건조 · 세제 사용 최소화",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "sizeType": "coat",
    "stockNote": ""
  },
  {
    "no": 1009,
    "code": "PA26-09",
    "name": "고양이 소프트 하네스",
    "en": "Soft Cat Harness",
    "cat": "고양이",
    "catKeys": [
      "cat",
      "walk"
    ],
    "price": 26000,
    "badge": [
      "NEW"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "테라코타",
        "hex": "#B45F43",
        "img": "pa-p09-a"
      },
      {
        "name": "세이지",
        "hex": "#6F7F61",
        "img": "pa-p09-b"
      },
      {
        "name": "네이비",
        "hex": "#2E4057",
        "img": "pa-p09-c"
      }
    ],
    "imgs": [
      "pa-p09-a",
      "pa-p09-b",
      "pa-p09-c"
    ],
    "summary": "가슴을 감싸는 얇은 스트랩형 하네스입니다. 목에 부담을 덜 주도록 가슴둘레로 고정하고, 버클은 턱 아래로 오게 디자인했습니다.",
    "detail": "가슴을 감싸는 얇은 스트랩형 하네스입니다. 목에 부담을 덜 주도록 가슴둘레로 고정하고, 버클은 턱 아래로 오게 디자인했습니다. 처음에는 실내에서 5분 정도 착용에 적응시킨 뒤 바깥에 나가는 것을 권합니다.",
    "fabric": "폴리에스터 웨빙 · 사이드 릴리즈 버클 · 금속 D링",
    "fit": "가슴둘레 S 26–32 / M 32–40cm · 무게 55–70g",
    "model": "래그돌 5kg · M 착용",
    "care": "찬물 손세탁 · 그늘 건조",
    "sizes": [
      "S",
      "M"
    ],
    "sizeType": "catharness",
    "stockNote": "탈출 주의 — 첫 착용은 실내에서"
  },
  {
    "no": 1010,
    "code": "PA26-10",
    "name": "저자극 오트 샴푸",
    "en": "Low-irritation Oat Shampoo",
    "cat": "리빙",
    "catKeys": [
      "living",
      "dog",
      "cat"
    ],
    "price": 22000,
    "badge": [],
    "optLabel": "타입",
    "sizeLabel": "용량",
    "colors": [
      {
        "name": "무향",
        "hex": "#E8E4DC",
        "img": "pa-p10-a"
      },
      {
        "name": "베이비파우더",
        "hex": "#D9D2C9",
        "img": "pa-p10-b"
      },
      {
        "name": "허브",
        "hex": "#9DA98C",
        "img": "pa-p10-c"
      }
    ],
    "imgs": [
      "pa-p10-a",
      "pa-p10-b",
      "pa-p10-c"
    ],
    "summary": "귀리 추출물과 판테놀을 담은 약산성 샴푸입니다. 인공향을 넣지 않아 산책 후 발 씻기기용으로도 부담이 적습니다.",
    "detail": "귀리 추출물과 판테놀을 담은 약산성 샴푸입니다. 인공향을 넣지 않아 산책 후 발 씻기기용으로도 부담이 적습니다. 거품이 적게 나도록 만들어 헹구는 시간을 줄였습니다.",
    "fabric": "정제수 · 귀리 추출물 10% · 코코넛 유래 계면활성제 · 판테놀",
    "fit": "300ml · pH 7.0 ± 0.5",
    "model": "생후 16주 이상 · 강아지·고양이 공용",
    "care": "눈에 들어갔을 때 미지근한 물로 충분히 헹궈 주세요.",
    "sizes": [
      "300ml"
    ],
    "sizeType": "free",
    "stockNote": "",
    "customTable": {
      "labels": [
        "용량",
        "pH",
        "주요 성분",
        "사용 횟수"
      ],
      "cols": [
        "300ml"
      ],
      "rows": [
        [
          "300ml"
        ],
        [
          "7.0 ± 0.5"
        ],
        [
          "귀리 추출물 · 판테놀"
        ],
        [
          "주 2–4회"
        ]
      ]
    }
  },
  {
    "no": 1011,
    "code": "PA26-11",
    "name": "라탄 캣 베드",
    "en": "Rattan Cat Bed",
    "cat": "고양이",
    "catKeys": [
      "cat",
      "living"
    ],
    "price": 42000,
    "badge": [
      "BEST"
    ],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "내추럴",
        "hex": "#D6BE91",
        "img": "pa-p11-a"
      },
      {
        "name": "오트",
        "hex": "#E4DAC6",
        "img": "pa-p11-b"
      },
      {
        "name": "브라운",
        "hex": "#A98B6B",
        "img": "pa-p11-c"
      }
    ],
    "imgs": [
      "pa-p11-a",
      "pa-p11-b",
      "pa-p11-c"
    ],
    "summary": "둥글게 짠 라탄 바구니에 쿠션을 넣은 캣 베드입니다. 턱을 걸칠 수 있는 낮은 입구가 있어 잠이 얕은 아이들이 금방 자리를 잡습니다.",
    "detail": "둥글게 짠 라탄 바구니에 쿠션을 넣은 캣 베드입니다. 턱을 걸칠 수 있는 낮은 입구가 있어 잠이 얕은 아이들이 금방 자리를 잡습니다. 쿠션 커버는 지퍼로 분리해 따로 세탁할 수 있습니다.",
    "fabric": "천연 라탄 · 폴리에스터 쿠션 커버",
    "fit": "S 42×40cm (높이 26cm) / M 52×48cm (높이 30cm)",
    "model": "래그돌 5kg · M 착용",
    "care": "라탄은 마른 천으로 먼지 제거 · 쿠션 커버만 세탁",
    "sizes": [
      "S",
      "M"
    ],
    "sizeType": "catbed",
    "stockNote": ""
  },
  {
    "no": 1012,
    "code": "PA26-12",
    "name": "깃털 낚싯대 장난감",
    "en": "Feather Teaser Wand",
    "cat": "고양이",
    "catKeys": [
      "cat"
    ],
    "price": 9800,
    "badge": [],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "레드",
        "hex": "#C2453C",
        "img": "pa-p12-a"
      },
      {
        "name": "옐로",
        "hex": "#D5A53C",
        "img": "pa-p12-b"
      },
      {
        "name": "그린",
        "hex": "#6C8C5E",
        "img": "pa-p12-c"
      }
    ],
    "imgs": [
      "pa-p12-a",
      "pa-p12-b",
      "pa-p12-c"
    ],
    "summary": "가볍게 흔들면 깃털과 리본이 날리며 시선을 끄는 낚싯대입니다. 오래 놀아도 손목이 덜 피곤하도록 손잡이를 가볍게 만들었습니다.",
    "detail": "가볍게 흔들면 깃털과 리본이 날리며 시선을 끄는 낚싯대입니다. 오래 놀아도 손목이 덜 피곤하도록 손잡이를 가볍게 만들었습니다. 깃털은 아이가 잡아당겨도 쉽게 빠지지 않도록 이중으로 묶었습니다.",
    "fabric": "원목 손잡이 · 천연 깃털 · 면 리본 · 스테인리스 와이어",
    "fit": "총 길이 95cm · 깃털 60cm · 무게 32g",
    "model": "3개월 이상 고양이",
    "care": "놀아 준 뒤에는 아이 손에 닿지 않는 곳에 보관해 주세요.",
    "sizes": [
      "ONE SIZE"
    ],
    "sizeType": "free",
    "stockNote": "",
    "customTable": {
      "labels": [
        "총 길이",
        "깃털 길이",
        "소재",
        "무게"
      ],
      "cols": [
        "ONE SIZE"
      ],
      "rows": [
        [
          "95cm"
        ],
        [
          "60cm"
        ],
        [
          "원목 · 깃털 · 면"
        ],
        [
          "32g"
        ]
      ]
    }
  },
  {
    "no": 1013,
    "code": "PA26-13",
    "name": "노즈워크 로프 토이",
    "en": "Nosework Rope Toy",
    "cat": "강아지",
    "catKeys": [
      "dog"
    ],
    "price": 16000,
    "badge": [],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "블루",
        "hex": "#5A7D9A",
        "img": "pa-p13-a"
      },
      {
        "name": "그린",
        "hex": "#6C8B55",
        "img": "pa-p13-b"
      },
      {
        "name": "레드",
        "hex": "#C1453C",
        "img": "pa-p13-c"
      }
    ],
    "imgs": [
      "pa-p13-a",
      "pa-p13-b",
      "pa-p13-c"
    ],
    "summary": "코튼 로프를 촘촘하게 꼬아 당기기 놀이와 치석 제거를 함께 할 수 있는 장난감입니다. 물에 적셔 얼려 여름 산책 뒤에도 활용할 수 있습니다.",
    "detail": "코튼 로프를 촘촘하게 꼬아 당기기 놀이와 치석 제거를 함께 할 수 있는 장난감입니다. 물에 적셔 얼려 여름 산책 뒤에도 활용할 수 있습니다. 섬유가 풀리기 시작하면 새것으로 바꿔 주세요.",
    "fabric": "천연 코튼 로프 100% · 식용 염료",
    "fit": "S 지름 3.5cm (22cm, 90g) / M 지름 5cm (30cm, 180g)",
    "model": "소형견 S / 중대형견 M",
    "care": "찬물 세탁 가능 · 아이가 풀어 먹지 않도록 지켜봐 주세요.",
    "sizes": [
      "S",
      "M"
    ],
    "sizeType": "toy",
    "stockNote": ""
  },
  {
    "no": 1014,
    "code": "PA26-14",
    "name": "한입 고구마 말랭이 100g",
    "en": "Sweet Potato Chews",
    "cat": "간식",
    "catKeys": [
      "treat",
      "dog",
      "cat"
    ],
    "price": 11900,
    "badge": [
      "NEW"
    ],
    "optLabel": "구성",
    "sizeLabel": "용량",
    "colors": [
      {
        "name": "오리지널",
        "hex": "#E0A458",
        "img": "pa-p14-a"
      },
      {
        "name": "자색",
        "hex": "#8E5B7A",
        "img": "pa-p14-b"
      },
      {
        "name": "세븐",
        "hex": "#D9AE6B",
        "img": "pa-p14-c"
      }
    ],
    "imgs": [
      "pa-p14-a",
      "pa-p14-b",
      "pa-p14-c"
    ],
    "summary": "고구마를 얇게 썰어 오븐에 천천히 말린 무첨가 간식입니다. 씹는 맛이 있어 입이 심심한 아이의 기분 전환으로 주기 좋습니다.",
    "detail": "고구마를 얇게 썰어 오븐에 천천히 말린 무첨가 간식입니다. 씹는 맛이 있어 입이 심심한 아이의 기분 전환으로 주기 좋습니다. 단단한 편이라 작은 아이에게는 잘게 찢어 주세요.",
    "fabric": "고구마 100% (설탕 · 방부제 없음)",
    "fit": "당류 62g · 식이섬유 9g / 100g 기준",
    "model": "5kg 이하 하루 2–3조각 권장",
    "care": "개봉 후 냉장 보관 · 딱딱해지면 물에 살짝 적셔 줍니다.",
    "sizes": [
      "100g"
    ],
    "sizeType": "treat",
    "stockNote": "주 2회 소량 제작"
  },
  {
    "no": 1015,
    "code": "PA26-15",
    "name": "코코넛 스크래처 매트",
    "en": "Coconut Scratching Mat",
    "cat": "고양이",
    "catKeys": [
      "cat",
      "living"
    ],
    "price": 24000,
    "badge": [],
    "optLabel": "컬러",
    "sizeLabel": "사이즈",
    "colors": [
      {
        "name": "베이지",
        "hex": "#D2C3A4",
        "img": "pa-p15-a"
      },
      {
        "name": "브라운",
        "hex": "#A2856A",
        "img": "pa-p15-b"
      },
      {
        "name": "그레이",
        "hex": "#9B9B97",
        "img": "pa-p15-c"
      }
    ],
    "imgs": [
      "pa-p15-a",
      "pa-p15-b",
      "pa-p15-c"
    ],
    "summary": "사이잘 섬유를 압축해 만든 매트입니다. 소파 옆이나 침대 아래처럼 아이가 자주 긁는 자리에 깔아 주면 가구를 덜 긁습니다.",
    "detail": "사이잘 섬유를 압축해 만든 매트입니다. 소파 옆이나 침대 아래처럼 아이가 자주 긁는 자리에 깔아 주면 가구를 덜 긁습니다. 바닥면에 라텍스를 발라 미끄러지지 않고, 세워 두면 스크래처로도 쓸 수 있습니다.",
    "fabric": "사이잘 100% · 미끄럼 방지 라텍스",
    "fit": "55×40cm · 두께 2.5cm · 무게 1.1kg",
    "model": "성묘 권장",
    "care": "먼지는 진공청소기로 제거 · 물세탁 불가",
    "sizes": [
      "ONE SIZE"
    ],
    "sizeType": "free",
    "stockNote": "",
    "customTable": {
      "labels": [
        "가로",
        "세로",
        "두께",
        "무게"
      ],
      "cols": [
        "ONE SIZE"
      ],
      "rows": [
        [
          "55cm"
        ],
        [
          "40cm"
        ],
        [
          "2.5cm"
        ],
        [
          "1.1kg"
        ]
      ]
    }
  },
  {
    "no": 1016,
    "code": "PA26-16",
    "name": "한입 오트 비스킷 200g",
    "en": "Oat Biscuits",
    "cat": "간식",
    "catKeys": [
      "treat",
      "dog"
    ],
    "price": 12900,
    "badge": [
      "BEST"
    ],
    "optLabel": "구성",
    "sizeLabel": "용량",
    "colors": [
      {
        "name": "오트",
        "hex": "#D8B98C",
        "img": "pa-p16-a"
      },
      {
        "name": "치즈",
        "hex": "#D8B07A",
        "img": "pa-p16-b"
      },
      {
        "name": "저당",
        "hex": "#CDB692",
        "img": "pa-p16-c"
      }
    ],
    "imgs": [
      "pa-p16-a",
      "pa-p16-b",
      "pa-p16-c"
    ],
    "summary": "귀리 가루와 단호박으로 구운 작은 비스킷입니다. 한입 크기로 만들어 훈련 보상용으로 하나씩 떼어 주기 좋습니다.",
    "detail": "귀리 가루와 단호박으로 구운 작은 비스킷입니다. 한입 크기로 만들어 훈련 보상용으로 하나씩 떼어 주기 좋습니다. 설탕과 소금을 넣지 않아 하루 급여량 안에서 안심하고 줄 수 있습니다.",
    "fabric": "귀리 가루 40% · 단호박 25% · 달걀 · 코코넛 오일 (설탕·소금 무첨가)",
    "fit": "열량 342kcal · 단백질 11g / 100g 기준",
    "model": "5kg 이하 하루 3–4개 권장",
    "care": "서늘한 곳에 밀봉 보관 · 개봉 후 4주 안에 급여",
    "sizes": [
      "200g"
    ],
    "sizeType": "treat",
    "stockNote": ""
  }
];

  var SIZE_BASE = {
  "harness": {
    "labels": [
      "가슴둘레",
      "목둘레",
      "몸무게",
      "웨빙 폭"
    ],
    "cols": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "rows": [
      [
        "32–38",
        "38–46",
        "46–56",
        "56–68"
      ],
      [
        "26–32",
        "32–40",
        "40–50",
        "50–62"
      ],
      [
        "3–6kg",
        "6–12kg",
        "12–22kg",
        "22–35kg"
      ],
      [
        "1.5cm",
        "2.0cm",
        "2.5cm",
        "2.5cm"
      ]
    ]
  },
  "catharness": {
    "labels": [
      "가슴둘레",
      "목둘레",
      "몸무게",
      "무게"
    ],
    "cols": [
      "S",
      "M"
    ],
    "rows": [
      [
        "26–32",
        "32–40"
      ],
      [
        "18–22",
        "22–27"
      ],
      [
        "2.5–4.5kg",
        "4.5–7kg"
      ],
      [
        "55g",
        "70g"
      ]
    ]
  },
  "coat": {
    "labels": [
      "등길이",
      "가슴둘레",
      "몸무게",
      "목둘레"
    ],
    "cols": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "rows": [
      [
        "28cm",
        "33cm",
        "38cm",
        "44cm"
      ],
      [
        "34–42",
        "42–52",
        "52–64",
        "64–78"
      ],
      [
        "3–6kg",
        "6–11kg",
        "11–20kg",
        "20–32kg"
      ],
      [
        "24–30",
        "30–38",
        "38–46",
        "46–56"
      ]
    ]
  },
  "bowl": {
    "labels": [
      "용량",
      "지름",
      "높이",
      "무게"
    ],
    "cols": [
      "S",
      "M"
    ],
    "rows": [
      [
        "300ml",
        "600ml"
      ],
      [
        "13cm",
        "16cm"
      ],
      [
        "4.8cm",
        "5.2cm"
      ],
      [
        "380g",
        "620g"
      ]
    ]
  },
  "bed": {
    "labels": [
      "가로 × 세로",
      "높이",
      "추천 체중",
      "무게"
    ],
    "cols": [
      "S",
      "M",
      "L"
    ],
    "rows": [
      [
        "50 × 40cm",
        "65 × 50cm",
        "85 × 65cm"
      ],
      [
        "12cm",
        "14cm",
        "16cm"
      ],
      [
        "~5kg",
        "5–15kg",
        "15–30kg"
      ],
      [
        "0.9kg",
        "1.4kg",
        "2.3kg"
      ]
    ]
  },
  "catbed": {
    "labels": [
      "지름",
      "높이",
      "추천 체중",
      "무게"
    ],
    "cols": [
      "S",
      "M"
    ],
    "rows": [
      [
        "42 × 40cm",
        "52 × 48cm"
      ],
      [
        "26cm",
        "30cm"
      ],
      [
        "~5kg",
        "5–8kg"
      ],
      [
        "1.6kg",
        "2.4kg"
      ]
    ]
  },
  "bag": {
    "labels": [
      "추천 체중",
      "가로",
      "세로",
      "무게"
    ],
    "cols": [
      "S",
      "M"
    ],
    "rows": [
      [
        "3–5kg",
        "5–8kg"
      ],
      [
        "34cm",
        "40cm"
      ],
      [
        "38cm",
        "44cm"
      ],
      [
        "420g",
        "520g"
      ]
    ]
  },
  "leash": {
    "labels": [
      "길이",
      "폭",
      "무게",
      "카라비너"
    ],
    "cols": [
      "3m",
      "5m"
    ],
    "rows": [
      [
        "3m",
        "5m"
      ],
      [
        "2.0cm",
        "2.0cm"
      ],
      [
        "150g",
        "180g"
      ],
      [
        "6cm",
        "6cm"
      ]
    ]
  },
  "toy": {
    "labels": [
      "지름",
      "길이",
      "무게",
      "추천 견종"
    ],
    "cols": [
      "S",
      "M"
    ],
    "rows": [
      [
        "3.5cm",
        "5cm"
      ],
      [
        "22cm",
        "30cm"
      ],
      [
        "90g",
        "180g"
      ],
      [
        "~8kg",
        "8–25kg"
      ]
    ]
  }
};

  var FEEDING = {
  "dog": {
    "name": "강아지",
    "kcal": 3.5,
    "factors": {
      "low": 1.2,
      "neut": 1.6,
      "active": 2.0,
      "puppy": 2.5
    },
    "rows": [
      [
        "2kg",
        "55–70g",
        "5–7g"
      ],
      [
        "4kg",
        "95–120g",
        "9–12g"
      ],
      [
        "6kg",
        "130–165g",
        "13–16g"
      ],
      [
        "10kg",
        "190–240g",
        "19–24g"
      ],
      [
        "15kg",
        "260–325g",
        "26–32g"
      ],
      [
        "25kg",
        "380–480g",
        "38–48g"
      ]
    ]
  },
  "cat": {
    "name": "고양이",
    "kcal": 4.0,
    "factors": {
      "low": 0.9,
      "neut": 1.2,
      "active": 1.4,
      "puppy": 2.2
    },
    "rows": [
      [
        "1.5kg",
        "45–60g",
        "4–6g"
      ],
      [
        "3kg",
        "75–100g",
        "7–10g"
      ],
      [
        "4kg",
        "90–120g",
        "9–12g"
      ],
      [
        "5kg",
        "105–140g",
        "10–14g"
      ],
      [
        "6kg",
        "120–160g",
        "12–16g"
      ],
      [
        "8kg",
        "150–200g",
        "15–20g"
      ]
    ]
  },
  "sizes": [
    "S",
    "M",
    "L",
    "XL"
  ]
};

  var WALKS = [
  {
    "id": "walk-01",
    "no": "01",
    "title": "아침 7시, 동네 한 바퀴",
    "en": "Morning Loop",
    "photo": "pa-walk-01",
    "desc": "해가 막 올라온 시간에 맞춰 가볍게 준비하는 세트입니다. 하네스와 3m 리드줄, 주머니에 넣어 둘 한입 간식까지.",
    "note": "소요 20분 · 준비물 3가지",
    "items": [
      {
        "no": 1001,
        "color": 0,
        "size": "M"
      },
      {
        "no": 1002,
        "color": 0,
        "size": "3m"
      },
      {
        "no": 1014,
        "color": 0,
        "size": "100g"
      }
    ]
  },
  {
    "id": "walk-02",
    "no": "02",
    "title": "비 오는 날의 산책",
    "en": "Rainy Day Walk",
    "photo": "pa-walk-02",
    "desc": "비 예보가 있으면 우비와 잘 미끄러지지 않는 리드줄을 먼저 챙깁니다. 배 부분이 짧게 재단된 우비라 산책 뒤 손이 덜 갑니다.",
    "note": "소요 15분 · 귀가 후 발 씻기",
    "items": [
      {
        "no": 1008,
        "color": 0,
        "size": "M"
      },
      {
        "no": 1001,
        "color": 2,
        "size": "M"
      },
      {
        "no": 1002,
        "color": 1,
        "size": "3m"
      }
    ]
  },
  {
    "id": "walk-03",
    "no": "03",
    "title": "주말 공원 나들이",
    "en": "Weekend Park",
    "photo": "pa-walk-03",
    "desc": "조금 멀리 나가는 날에는 이동 가방과 훈련용 비스킷을 함께 챙깁니다. 걷다 지치면 슬링백에 넣어 안고 돌아올 수 있습니다.",
    "note": "소요 1시간 · 준비물 3가지",
    "items": [
      {
        "no": 1003,
        "color": 1,
        "size": "S"
      },
      {
        "no": 1001,
        "color": 0,
        "size": "M"
      },
      {
        "no": 1016,
        "color": 0,
        "size": "200g"
      }
    ]
  },
  {
    "id": "walk-04",
    "no": "04",
    "title": "해 질 녘 천천히",
    "en": "Sunset Stroll",
    "photo": "pa-walk-04",
    "desc": "해가 지기 전에 5m 리드줄로 여유 있게 걷는 저녁 산책입니다. 반사 스트라이프 하네스와 육포로 하루를 마무리합니다.",
    "note": "소요 30분 · 밤 산책은 반사 스트랩 필수",
    "items": [
      {
        "no": 1001,
        "color": 2,
        "size": "L"
      },
      {
        "no": 1002,
        "color": 0,
        "size": "5m"
      },
      {
        "no": 1006,
        "color": 0,
        "size": "120g"
      }
    ]
  }
];

  window.PAWS_CATS = CATS;
  window.PAWS_PRODUCTS = P;
  window.PAWS_SIZE_BASE = SIZE_BASE;
  window.PAWS_FEEDING = FEEDING;
  window.PAWS_WALKS = WALKS;
})();
