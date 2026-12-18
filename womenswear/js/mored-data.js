/* ============================================================================
   모어드 MORED — 데모 상품 17종 · 룩북 5룩 · 실측표 데이터
   ※ 이 파일은 assets/data.py 에서 자동 생성됩니다 (python3 assets/gen_data_js.py).
   · 카페24 실제 몰에서는 상품 진열 모듈이 상품을 그리고, 이 파일은
     미리보기의 컬러 스와치 · 장바구니 드로어 · 상품 상세 전환에만 쓰입니다.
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
    "key": "outer",
    "name": "아우터",
    "en": "OUTER",
    "cate": 101
  },
  {
    "key": "knit",
    "name": "니트",
    "en": "KNIT",
    "cate": 102
  },
  {
    "key": "top",
    "name": "상의",
    "en": "TOP",
    "cate": 103
  },
  {
    "key": "bottom",
    "name": "하의",
    "en": "BOTTOM",
    "cate": 104
  },
  {
    "key": "dress",
    "name": "원피스",
    "en": "DRESS",
    "cate": 105
  },
  {
    "key": "acc",
    "name": "액세서리",
    "en": "ACCESSORY",
    "cate": 106
  }
];

  var P = [
  {
    "no": 1001,
    "code": "MO26-01",
    "name": "캐멀 핸드메이드 코트",
    "en": "Handmade Camel Coat",
    "cat": "아우터",
    "catKey": "outer",
    "price": 389000,
    "badge": [
      "NEW",
      "BEST"
    ],
    "colors": [
      {
        "name": "카멜",
        "hex": "#B5885A",
        "img": "mo-p01-a"
      },
      {
        "name": "토프",
        "hex": "#8C7764",
        "img": "mo-p01-b"
      }
    ],
    "imgs": [
      "mo-p01-a",
      "mo-p01-b",
      "mo-p01-c"
    ],
    "summary": "이중 안감 대신 울 원단을 두 겹으로 붙여 만든 핸드메이드 코트입니다. 어깨선을 세우지 않고 자연스럽게 떨어뜨려 니트 위에 입어도 겉핏이 두껍지 않습니다.",
    "detail": "이중 안감 대신 울 원단을 두 겹으로 붙여 만든 핸드메이드 코트입니다. 어깨선을 세우지 않고 자연스럽게 떨어뜨려 니트 위에 입어도 겉핏이 두껍지 않습니다. 허리 벨트는 따로 넣지 않았고, 앞섶을 여미면 A라인으로 열면 일자로 떨어집니다.",
    "fabric": "울 90% · 캐시미어 10% (안감 없음, 두 겹 접착)",
    "fit": "세미 오버핏 · 총장 112cm",
    "model": "173cm · 55kg / M 착용",
    "care": "드라이클리닝. 입고 난 뒤에는 부드러운 브러시로 먼지를 털어 주세요.",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "outer",
    "stockNote": "이번 시즌 40벌 한정"
  },
  {
    "no": 1002,
    "code": "MO26-02",
    "name": "벨티드 트렌치 코트",
    "en": "Belted Trench Coat",
    "cat": "아우터",
    "catKey": "outer",
    "price": 298000,
    "badge": [
      "BEST"
    ],
    "colors": [
      {
        "name": "카멜",
        "hex": "#B5885A",
        "img": "mo-p02-a"
      },
      {
        "name": "샌드",
        "hex": "#D2BFA4",
        "img": "mo-p02-b"
      }
    ],
    "imgs": [
      "mo-p02-a",
      "mo-p02-b",
      "mo-p02-c"
    ],
    "summary": "허리끈을 묶으면 A라인으로, 풀면 일자로 떨어지는 트렌치 코트입니다. 소매 끝의 스트랩으로 손목을 조일 수 있어 바람이 부는 날에도 따뜻합니다.",
    "detail": "허리끈을 묶으면 A라인으로, 풀면 일자로 떨어지는 트렌치 코트입니다. 소매 끝의 스트랩으로 손목을 조일 수 있어 바람이 부는 날에도 따뜻합니다. 어깨 안쪽에 이중 덧감을 대 보온을 더했습니다.",
    "fabric": "코튼 65% · 폴리에스터 35%",
    "fit": "오버핏 · 총장 118cm",
    "model": "172cm · 52kg / M 착용",
    "care": "드라이클리닝",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "outer",
    "stockNote": ""
  },
  {
    "no": 1003,
    "code": "MO26-03",
    "name": "오버핏 울 자켓",
    "en": "Oversized Wool Jacket",
    "cat": "아우터",
    "catKey": "outer",
    "price": 258000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "아이보리",
        "hex": "#EAE3D6",
        "img": "mo-p03-a"
      },
      {
        "name": "차콜",
        "hex": "#3B3A38",
        "img": "mo-p03-b"
      }
    ],
    "imgs": [
      "mo-p03-a",
      "mo-p03-b",
      "mo-p03-c"
    ],
    "summary": "라펠을 넓게 잡고 길이를 엉덩이까지 내린 자켓입니다. 뒤판에 트임을 넣어 걸을 때 실루엣이 끌리지 않습니다.",
    "detail": "라펠을 넓게 잡고 길이를 엉덩이까지 내린 자켓입니다. 뒤판에 트임을 넣어 걸을 때 실루엣이 끌리지 않습니다. 단추를 잠그지 않고 열어 입어도 앞선이 흐트러지지 않도록 안쪽에 작은 고리를 달았습니다.",
    "fabric": "울 70% · 나일론 25% · 캐시미어 5%",
    "fit": "오버핏 · 총장 76cm",
    "model": "170cm · 50kg / M 착용",
    "care": "드라이클리닝",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "outer",
    "stockNote": ""
  },
  {
    "no": 1004,
    "code": "MO26-04",
    "name": "메리노 터틀넥 니트",
    "en": "Merino Turtleneck Knit",
    "cat": "니트",
    "catKey": "knit",
    "price": 128000,
    "badge": [
      "BEST"
    ],
    "colors": [
      {
        "name": "오트",
        "hex": "#D9C7AE",
        "img": "mo-p04-a"
      },
      {
        "name": "차콜",
        "hex": "#454545",
        "img": "mo-p04-b"
      }
    ],
    "imgs": [
      "mo-p04-a",
      "mo-p04-b",
      "mo-p04-c"
    ],
    "summary": "목을 두 번 접어 올린 메리노 울 터틀넥입니다. 잔 털이 적어 코트 안에 입어도 니트와 겉옷이 서로 끼지 않습니다.",
    "detail": "목을 두 번 접어 올린 메리노 울 터틀넥입니다. 잔 털이 적어 코트 안에 입어도 니트와 겉옷이 서로 끼지 않습니다. 목둘레는 넉넉하게 잡아 얼굴이 작아 보이지 않도록 했습니다.",
    "fabric": "메리노 울 90% · 나일론 10%",
    "fit": "슬림핏 · 총장 60cm",
    "model": "173cm · 55kg / S 착용",
    "care": "찬물 손세탁 또는 울 코스. 평평하게 말려 주세요.",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1005,
    "code": "MO26-05",
    "name": "케이블 카디건",
    "en": "Cable Cardigan",
    "cat": "니트",
    "catKey": "knit",
    "price": 148000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "크림",
        "hex": "#EDE6D9",
        "img": "mo-p05-a"
      },
      {
        "name": "모브",
        "hex": "#B7A7A0",
        "img": "mo-p05-b"
      }
    ],
    "imgs": [
      "mo-p05-a",
      "mo-p05-b",
      "mo-p05-c"
    ],
    "summary": "굵은 케이블 짜임을 앞판 가운데에 넣은 카디건입니다. 단추를 모두 잠그면 니트처럼, 열면 가운처럼 입을 수 있습니다.",
    "detail": "굵은 케이블 짜임을 앞판 가운데에 넣은 카디건입니다. 단추를 모두 잠그면 니트처럼, 열면 가운처럼 입을 수 있습니다. 단추는 천연 소재를 써서 원단과 같은 톤으로 맞췄습니다.",
    "fabric": "울 50% · 아크릴 30% · 나일론 20%",
    "fit": "세미 오버핏 · 총장 64cm",
    "model": "172cm · 52kg / M 착용",
    "care": "드라이클리닝. 잘 무너지므로 평평하게 말려 주세요.",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1006,
    "code": "MO26-06",
    "name": "브러시드 램스울 니트",
    "en": "Brushed Lambswool Knit",
    "cat": "니트",
    "catKey": "knit",
    "price": 138000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "머스터드",
        "hex": "#C39A4E",
        "img": "mo-p06-a"
      },
      {
        "name": "오트밀",
        "hex": "#DCD2C0",
        "img": "mo-p06-b"
      }
    ],
    "imgs": [
      "mo-p06-a",
      "mo-p06-b",
      "mo-p06-c"
    ],
    "summary": "표면을 가볍게 브러싱해 보송한 결을 살린 램스울 니트입니다. 라운드 네크라인이 목을 짧게 보이지 않게 정리해 줍니다.",
    "detail": "표면을 가볍게 브러싱해 보송한 결을 살린 램스울 니트입니다. 라운드 네크라인이 목을 짧게 보이지 않게 정리해 줍니다. 겨울에는 코트 안에, 봄에는 단독으로 입기 좋은 두께입니다.",
    "fabric": "램스울 75% · 나일론 25%",
    "fit": "정핏 · 총장 58cm",
    "model": "170cm · 50kg / S 착용",
    "care": "찬물 손세탁. 기계건조는 피해 주세요.",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1007,
    "code": "MO26-07",
    "name": "하프 집업 모헤어 니트",
    "en": "Half-zip Mohair Knit",
    "cat": "니트",
    "catKey": "knit",
    "price": 118000,
    "badge": [],
    "colors": [
      {
        "name": "그레이",
        "hex": "#9A9793",
        "img": "mo-p07-a"
      },
      {
        "name": "크림",
        "hex": "#E9E1D2",
        "img": "mo-p07-b"
      }
    ],
    "imgs": [
      "mo-p07-a",
      "mo-p07-b",
      "mo-p07-c"
    ],
    "summary": "목까지 올리는 하프 집업 니트입니다. 모헤어를 섞어 가볍고 부드럽게 떨어지며, 지퍼를 내리면 안에 셔츠를 겹쳐 입기 좋습니다.",
    "detail": "목까지 올리는 하프 집업 니트입니다. 모헤어를 섞어 가볍고 부드럽게 떨어지며, 지퍼를 내리면 안에 셔츠를 겹쳐 입기 좋습니다. 지퍼는 턱에 닿지 않도록 은색으로 맞췄습니다.",
    "fabric": "모헤어 40% · 울 30% · 나일론 30%",
    "fit": "세미 오버핏 · 총장 61cm",
    "model": "173cm · 55kg / M 착용",
    "care": "드라이클리닝",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1008,
    "code": "MO26-08",
    "name": "코튼 포켓 셔츠",
    "en": "Cotton Pocket Shirt",
    "cat": "상의",
    "catKey": "top",
    "price": 98000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "베이지",
        "hex": "#C9B79F",
        "img": "mo-p08-a"
      },
      {
        "name": "진베이지",
        "hex": "#B39B7F",
        "img": "mo-p08-c"
      }
    ],
    "imgs": [
      "mo-p08-a",
      "mo-p08-c"
    ],
    "summary": "가슴 주머니를 크게 잡은 코튼 셔츠입니다. 안감이 닿지 않도록 봉제선을 안쪽으로 감춰 단독으로 입어도 피부에 걸리지 않습니다.",
    "detail": "가슴 주머니를 크게 잡은 코튼 셔츠입니다. 안감이 닿지 않도록 봉제선을 안쪽으로 감춰 단독으로 입어도 피부에 걸리지 않습니다. 소매는 손등까지 덮는 길이로, 한 번 접어 입으면 손목이 드러납니다.",
    "fabric": "코튼 100%",
    "fit": "오버핏 · 총장 72cm",
    "model": "168cm · 49kg / S 착용",
    "care": "찬물 세탁. 다림질은 중온으로.",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1009,
    "code": "MO26-09",
    "name": "실크 새틴 블라우스",
    "en": "Silk Satin Blouse",
    "cat": "상의",
    "catKey": "top",
    "price": 118000,
    "badge": [],
    "colors": [
      {
        "name": "샴페인",
        "hex": "#D8C7A8",
        "img": "mo-p09-a"
      }
    ],
    "imgs": [
      "mo-p09-a"
    ],
    "summary": "실크와 레이온을 섞어 은은한 광택이 도는 블라우스입니다. 목선을 길게 파고 어깨는 넓게 잡아 니트 베스트 안에 받쳐 입어도 답답하지 않습니다.",
    "detail": "실크와 레이온을 섞어 은은한 광택이 도는 블라우스입니다. 목선을 길게 파고 어깨는 넓게 잡아 니트 베스트 안에 받쳐 입어도 답답하지 않습니다. 밑단은 앞뒤 길이를 다르게 재단해 바지 밖으로 빼 입어도 균형이 맞습니다.",
    "fabric": "실크 30% · 레이온 70%",
    "fit": "정핏 · 총장 66cm",
    "model": "171cm · 51kg / S 착용",
    "care": "드라이클리닝",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1010,
    "code": "MO26-10",
    "name": "오버핏 옥스퍼드 셔츠",
    "en": "Oversized Oxford Shirt",
    "cat": "상의",
    "catKey": "top",
    "price": 108000,
    "badge": [],
    "colors": [
      {
        "name": "화이트",
        "hex": "#F2EFE8",
        "img": "mo-p10-a"
      },
      {
        "name": "스트라이프",
        "hex": "#D6D2C8",
        "img": "mo-p10-b"
      }
    ],
    "imgs": [
      "mo-p10-a",
      "mo-p10-b"
    ],
    "summary": "옥스퍼드 원단을 한 치수 크게 잡아 만든 셔츠입니다. 소매를 걷어 올리고 바지 밖으로 빼 입으면 이너로도 단독으로도 쓸 수 있습니다.",
    "detail": "옥스퍼드 원단을 한 치수 크게 잡아 만든 셔츠입니다. 소매를 걷어 올리고 바지 밖으로 빼 입으면 이너로도 단독으로도 쓸 수 있습니다. 카라는 살짝 높여 목을 감싸 주고, 단추는 작고 납작한 것으로 달았습니다.",
    "fabric": "코튼 100%",
    "fit": "오버핏 · 총장 75cm",
    "model": "170cm · 50kg / S 착용",
    "care": "찬물 세탁. 기계건조는 저온으로.",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "top",
    "stockNote": ""
  },
  {
    "no": 1011,
    "code": "MO26-11",
    "name": "와이드 슬랙스",
    "en": "Wide Slacks",
    "cat": "하의",
    "catKey": "bottom",
    "price": 148000,
    "badge": [
      "BEST"
    ],
    "colors": [
      {
        "name": "오트",
        "hex": "#D9CDB9",
        "img": "mo-p11-a"
      },
      {
        "name": "크림",
        "hex": "#EDE7DA",
        "img": "mo-p11-b"
      }
    ],
    "imgs": [
      "mo-p11-a",
      "mo-p11-b",
      "mo-p11-c"
    ],
    "summary": "허리선을 높게 잡고 다리폭을 넓게 떨어뜨린 슬랙스입니다. 밑단을 바닥에서 조금 띄워 신발이 살짝 보이는 기장입니다.",
    "detail": "허리선을 높게 잡고 다리폭을 넓게 떨어뜨린 슬랙스입니다. 밑단을 바닥에서 조금 띄워 신발이 살짝 보이는 기장입니다. 허리 안쪽에 고무 밴딩을 넣어 앉았다 일어날 때 편하게 움직입니다.",
    "fabric": "울 55% · 폴리에스터 40% · 폴리우레탄 5%",
    "fit": "와이드핏 · 총장 103cm",
    "model": "173cm · 55kg / S 착용",
    "care": "드라이클리닝",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "bottom",
    "stockNote": ""
  },
  {
    "no": 1012,
    "code": "MO26-12",
    "name": "플리츠 미디 스커트",
    "en": "Pleated Midi Skirt",
    "cat": "하의",
    "catKey": "bottom",
    "price": 128000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "블랙",
        "hex": "#1E1E1E",
        "img": "mo-p12-a"
      },
      {
        "name": "네이비",
        "hex": "#2E3A53",
        "img": "mo-p12-b"
      }
    ],
    "imgs": [
      "mo-p12-a",
      "mo-p12-b",
      "mo-p12-c"
    ],
    "summary": "주름을 촘촘하게 잡아 걸을 때마다 실루엣이 흔들리는 미디 스커트입니다. 허리는 밴딩이 아니라 지퍼로 잠가 깔끔하게 떨어집니다.",
    "detail": "주름을 촘촘하게 잡아 걸을 때마다 실루엣이 흔들리는 미디 스커트입니다. 허리는 밴딩이 아니라 지퍼로 잠가 깔끔하게 떨어집니다. 주름이 풀리지 않도록 원단에 열을 두 번 넣어 고정했습니다.",
    "fabric": "폴리에스터 95% · 폴리우레탄 5%",
    "fit": "A라인 · 총장 82cm",
    "model": "172cm · 52kg / S 착용",
    "care": "드라이클리닝",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "bottom",
    "stockNote": ""
  },
  {
    "no": 1013,
    "code": "MO26-13",
    "name": "데님 미디 스커트",
    "en": "Denim Midi Skirt",
    "cat": "하의",
    "catKey": "bottom",
    "price": 98000,
    "badge": [],
    "colors": [
      {
        "name": "인디고",
        "hex": "#4A6382",
        "img": "mo-p13-a"
      }
    ],
    "imgs": [
      "mo-p13-a",
      "mo-p13-b"
    ],
    "summary": "허리에서 골반까지는 맞게, 아래로는 일자로 떨어지는 데님 스커트입니다. 뒤쪽에 트임을 넣어 걸음 폭이 좁지 않습니다.",
    "detail": "허리에서 골반까지는 맞게, 아래로는 일자로 떨어지는 데님 스커트입니다. 뒤쪽에 트임을 넣어 걸음 폭이 좁지 않습니다. 워싱은 한 번만 가볍게 넣어 데님 본연의 색을 남겼습니다.",
    "fabric": "코튼 100%",
    "fit": "일자핏 · 총장 86cm",
    "model": "171cm · 51kg / S 착용",
    "care": "찬물 단독 세탁. 뒤집어서 세탁해 주세요.",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "bottom",
    "stockNote": ""
  },
  {
    "no": 1014,
    "code": "MO26-14",
    "name": "블랙 롱 원피스",
    "en": "Black Long Dress",
    "cat": "원피스",
    "catKey": "dress",
    "price": 178000,
    "badge": [
      "BEST"
    ],
    "colors": [
      {
        "name": "블랙",
        "hex": "#1B1B1B",
        "img": "mo-p14-a"
      }
    ],
    "imgs": [
      "mo-p14-a",
      "mo-p14-b",
      "mo-p14-c"
    ],
    "summary": "목선 가까이 올라오는 라운드 넥과 팔꿈치 아래로 떨어지는 소매가 특징인 롱 원피스입니다. 허리선을 따로 넣지 않아 몸의 선을 그대로 따라갑니다.",
    "detail": "목선 가까이 올라오는 라운드 넥과 팔꿈치 아래로 떨어지는 소매가 특징인 롱 원피스입니다. 허리선을 따로 넣지 않아 몸의 선을 그대로 따라갑니다. 신축성이 있는 원단이라 앉고 걸을 때 불편하지 않습니다.",
    "fabric": "울 45% · 레이온 45% · 폴리우레탄 10%",
    "fit": "롱핏 · 총장 122cm",
    "model": "173cm · 55kg / S 착용",
    "care": "드라이클리닝",
    "sizes": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "sizeType": "dress",
    "stockNote": ""
  },
  {
    "no": 1015,
    "code": "MO26-15",
    "name": "코튼 셔츠 원피스",
    "en": "Cotton Shirt Dress",
    "cat": "원피스",
    "catKey": "dress",
    "price": 158000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "아이보리",
        "hex": "#EFEAE0",
        "img": "mo-p15-a"
      }
    ],
    "imgs": [
      "mo-p15-a",
      "mo-p15-b"
    ],
    "summary": "셔츠의 칼라와 커프스를 그대로 살린 미디 길이 원피스입니다. 허리 끈으로 조이거나 풀어서 두 가지 실루엣으로 입을 수 있습니다.",
    "detail": "셔츠의 칼라와 커프스를 그대로 살린 미디 길이 원피스입니다. 허리 끈으로 조이거나 풀어서 두 가지 실루엣으로 입을 수 있습니다. 단추를 모두 풀면 가벼운 아우터처럼 입을 수 있습니다.",
    "fabric": "코튼 100%",
    "fit": "A라인 · 총장 115cm",
    "model": "170cm · 50kg / S 착용",
    "care": "찬물 세탁. 다림질은 중온으로.",
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "sizeType": "dress",
    "stockNote": ""
  },
  {
    "no": 1016,
    "code": "MO26-16",
    "name": "소프트 레더 토트백",
    "en": "Soft Leather Tote Bag",
    "cat": "액세서리",
    "catKey": "acc",
    "price": 198000,
    "badge": [
      "NEW"
    ],
    "colors": [
      {
        "name": "브라운",
        "hex": "#7A4A2E",
        "img": "mo-p16-a"
      },
      {
        "name": "토프",
        "hex": "#B6A999",
        "img": "mo-p16-b"
      }
    ],
    "imgs": [
      "mo-p16-a",
      "mo-p16-b",
      "mo-p16-c"
    ],
    "summary": "무게가 가벼운 소가죽 토트백입니다. A4 크기의 노트와 13인치 노트북이 들어가고, 어깨끈이 길어 겨울 코트 위에도 멥니다.",
    "detail": "무게가 가벼운 소가죽 토트백입니다. A4 크기의 노트와 13인치 노트북이 들어가고, 어깨끈이 길어 겨울 코트 위에도 멥니다. 안쪽에 작은 포켓 두 개를 넣어 휴대폰과 카드지갑을 따로 보관할 수 있습니다.",
    "fabric": "소가죽 100% (크롬 프리 무두질)",
    "fit": "가로 38cm · 세로 32cm · 폭 12cm · 스트랩 26cm",
    "model": "무게 480g",
    "care": "가죽 전용 크림으로 관리하고 물기가 닿으면 바로 닦아 주세요.",
    "sizes": [
      "ONE SIZE"
    ],
    "sizeType": "acc",
    "stockNote": ""
  },
  {
    "no": 1017,
    "code": "MO26-17",
    "name": "미니 크로스백",
    "en": "Mini Crossbody Bag",
    "cat": "액세서리",
    "catKey": "acc",
    "price": 128000,
    "badge": [],
    "colors": [
      {
        "name": "샌드",
        "hex": "#C9B79C",
        "img": "mo-p17-a"
      },
      {
        "name": "토프",
        "hex": "#8D7B67",
        "img": "mo-p17-b"
      }
    ],
    "imgs": [
      "mo-p17-a",
      "mo-p17-b",
      "mo-p17-c"
    ],
    "summary": "휴대폰과 카드지갑, 립밤이 들어가는 작은 크로스백입니다. 스트랩 길이를 조절해 숄더백으로도 멥니다.",
    "detail": "휴대폰과 카드지갑, 립밤이 들어가는 작은 크로스백입니다. 스트랩 길이를 조절해 숄더백으로도 멥니다. 여닫이는 자석으로, 안쪽에 카드 포켓을 하나 더 넣었습니다.",
    "fabric": "소가죽 100%",
    "fit": "가로 22cm · 세로 17cm · 폭 7cm · 스트랩 95~120cm",
    "model": "무게 320g",
    "care": "가죽 전용 크림으로 관리",
    "sizes": [
      "ONE SIZE"
    ],
    "sizeType": "acc",
    "stockNote": ""
  }
];

  var SIZE_BASE = {
  "outer": {
    "labels": [
      "총장",
      "어깨",
      "가슴(단면)",
      "소매"
    ],
    "cols": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "rows": [
      [
        106,
        42,
        52,
        59
      ],
      [
        109,
        43,
        54,
        60
      ],
      [
        112,
        44.5,
        56,
        61
      ],
      [
        115,
        46,
        58,
        62
      ]
    ]
  },
  "top": {
    "labels": [
      "총장",
      "어깨",
      "가슴(단면)",
      "소매"
    ],
    "cols": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "rows": [
      [
        55,
        36,
        42,
        58
      ],
      [
        58,
        37.5,
        44,
        59
      ],
      [
        60,
        39,
        46,
        60
      ],
      [
        62,
        40.5,
        48,
        61
      ]
    ]
  },
  "bottom": {
    "labels": [
      "총장",
      "허리(단면)",
      "힙(단면)",
      "밑위"
    ],
    "cols": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "rows": [
      [
        101,
        31,
        46,
        29
      ],
      [
        103,
        33,
        48,
        30
      ],
      [
        105,
        35,
        50,
        31
      ],
      [
        107,
        37,
        52,
        32
      ]
    ]
  },
  "dress": {
    "labels": [
      "총장",
      "어깨",
      "가슴(단면)",
      "허리(단면)"
    ],
    "cols": [
      "XS",
      "S",
      "M",
      "L"
    ],
    "rows": [
      [
        119,
        36,
        42,
        36
      ],
      [
        122,
        37.5,
        44,
        38
      ],
      [
        125,
        39,
        46,
        40
      ],
      [
        128,
        40.5,
        48,
        42
      ]
    ]
  },
  "acc": {
    "labels": [
      "가로",
      "세로",
      "폭",
      "무게"
    ],
    "cols": [
      "ONE SIZE"
    ],
    "rows": [
      [
        38,
        32,
        12,
        "480g"
      ],
      [
        22,
        17,
        7,
        "320g"
      ]
    ]
  }
};

  var LOOKS = [
  {
    "id": "look-01",
    "no": "01",
    "title": "조용한 겨울 아침",
    "en": "Quiet Morning",
    "photo": "mo-look-01",
    "desc": "카멜 코트 안에 오트 터틀넥을 넣고 같은 톤의 슬랙스를 맞췄습니다. 색을 세 가지 안에서만 돌려 써서 어디에 서 있어도 튀지 않습니다.",
    "note": "모델 173cm · 55kg / M 착용",
    "items": [
      {
        "no": 1001,
        "color": 0,
        "size": "M"
      },
      {
        "no": 1004,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1011,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1016,
        "color": 0,
        "size": "ONE SIZE"
      }
    ]
  },
  {
    "id": "look-02",
    "no": "02",
    "title": "오후 세 시의 산책",
    "en": "Three O’clock Walk",
    "photo": "mo-look-02",
    "desc": "햇살이 길게 드리운 시간에 어울리는 베이지 한 벌입니다. 셔츠 소매를 걷고, 작은 크로스백을 비스듬히 멨습니다.",
    "note": "모델 170cm · 50kg / S 착용",
    "items": [
      {
        "no": 1008,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1011,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1005,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1017,
        "color": 0,
        "size": "ONE SIZE"
      }
    ]
  },
  {
    "id": "look-03",
    "no": "03",
    "title": "블랙을 겹쳐 입는 법",
    "en": "All in Black",
    "photo": "mo-look-03",
    "desc": "블랙 니트와 롱 원피스, 슬랙스를 한 톤으로 겹쳤습니다. 원단이 달라 같은 검정도 서로 구분됩니다.",
    "note": "모델 173cm · 55kg / S 착용",
    "items": [
      {
        "no": 1007,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1014,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1011,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1016,
        "color": 0,
        "size": "ONE SIZE"
      }
    ]
  },
  {
    "id": "look-04",
    "no": "04",
    "title": "아이보리의 온도",
    "en": "In Ivory",
    "photo": "mo-look-04",
    "desc": "아이보리 셔츠와 팬츠에 크림 카디건을 걸친 룩입니다. 겨울에도 밝게 입고 싶은 날을 위해.",
    "note": "모델 170cm · 50kg / S 착용",
    "items": [
      {
        "no": 1010,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1011,
        "color": 1,
        "size": "S"
      },
      {
        "no": 1005,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1017,
        "color": 0,
        "size": "ONE SIZE"
      }
    ]
  },
  {
    "id": "look-05",
    "no": "05",
    "title": "선을 감추는 코트",
    "en": "Line of Coat",
    "photo": "mo-look-05",
    "desc": "허리끈을 묶지 않고 열어 입은 트렌치에 새틴 블라우스와 플리츠 스커트를 받쳤습니다. 코트 안쪽에도 결이 남도록 했습니다.",
    "note": "모델 172cm · 52kg / S 착용",
    "items": [
      {
        "no": 1002,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1009,
        "color": 0,
        "size": "S"
      },
      {
        "no": 1012,
        "color": 1,
        "size": "S"
      },
      {
        "no": 1016,
        "color": 0,
        "size": "ONE SIZE"
      }
    ]
  }
];

  window.MORED_CATS = CATS;
  window.MORED_PRODUCTS = P;
  window.MORED_LOOKS = LOOKS;
  window.MORED_SIZE_BASE = SIZE_BASE;
})();
