import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import { FoodCategory, FoodShare } from './types';

// ─── 카테고리 메타 (아이콘 + 색상) ──────────────────────────
const categoryMeta: Record<FoodCategory, { label: string; icon: string; accent: string; group: string }> = {
  carrot:     { label: '당근',      icon: '🥕', accent: '#ff7a00', group: '🥬 채소' },
  onion:      { label: '양파',      icon: '🧅', accent: '#d7b98b', group: '🥬 채소' },
  pepper:     { label: '고추',      icon: '🌶️', accent: '#d62828', group: '🥬 채소' },
  cabbage:    { label: '양배추',    icon: '🥬', accent: '#3a9d5d', group: '🥬 채소' },
  potato:     { label: '감자',      icon: '🥔', accent: '#8f633b', group: '🥬 채소' },
  greenonion: { label: '대파',      icon: '🌿', accent: '#4caf50', group: '🥬 채소' },
  garlic:     { label: '마늘',      icon: '🧄', accent: '#c8a96e', group: '🥬 채소' },
  broccoli:   { label: '브로콜리',  icon: '🥦', accent: '#2d7a3a', group: '🥬 채소' },
  mushroom:   { label: '버섯',      icon: '🍄', accent: '#a0785a', group: '🥬 채소' },
  spinach:    { label: '시금치',    icon: '🌱', accent: '#388e3c', group: '🥬 채소' },
  cucumber:   { label: '오이',      icon: '🥒', accent: '#66bb6a', group: '🥬 채소' },
  zucchini:   { label: '애호박',    icon: '🫑', accent: '#7cb342', group: '🥬 채소' },
  radish:     { label: '무',        icon: '🫚', accent: '#ef9a9a', group: '🥬 채소' },
  apple:      { label: '사과',      icon: '🍎', accent: '#e53935', group: '🍎 과일' },
  banana:     { label: '바나나',    icon: '🍌', accent: '#fdd835', group: '🍎 과일' },
  tomato:     { label: '토마토',    icon: '🍅', accent: '#e64a19', group: '🍎 과일' },
  grape:      { label: '포도',      icon: '🍇', accent: '#7b1fa2', group: '🍎 과일' },
  strawberry: { label: '딸기',      icon: '🍓', accent: '#e91e63', group: '🍎 과일' },
  orange:     { label: '귤/오렌지', icon: '🍊', accent: '#fb8c00', group: '🍎 과일' },
  pork:       { label: '돼지고기',  icon: '🥩', accent: '#ef5350', group: '🥩 육류·해산물' },
  chicken:    { label: '닭고기',    icon: '🍗', accent: '#ffb300', group: '🥩 육류·해산물' },
  fish:       { label: '생선',      icon: '🐟', accent: '#29b6f6', group: '🥩 육류·해산물' },
  shrimp:     { label: '새우',      icon: '🦐', accent: '#ff7043', group: '🥩 육류·해산물' },
  egg:        { label: '계란',      icon: '🥚', accent: '#ffa726', group: '🥩 육류·해산물' },
  milk:       { label: '우유',      icon: '🥛', accent: '#90caf9', group: '🧀 유제품' },
  cheese:     { label: '치즈',      icon: '🧀', accent: '#ffca28', group: '🧀 유제품' },
  butter:     { label: '버터',      icon: '🧈', accent: '#ffe082', group: '🧀 유제품' },
  soysauce:   { label: '간장',      icon: '🫙', accent: '#5d4037', group: '🫙 양념·소스' },
  doenjang:   { label: '된장',      icon: '🟤', accent: '#795548', group: '🫙 양념·소스' },
  gochujang:  { label: '고추장',    icon: '🔴', accent: '#b71c1c', group: '🫙 양념·소스' },
  sesameol:   { label: '참기름',    icon: '🫗', accent: '#f9a825', group: '🫙 양념·소스' },
  rice:       { label: '쌀/잡곡',   icon: '🌾', accent: '#a5d6a7', group: '🍚 기타' },
  noodle:     { label: '면류',      icon: '🍜', accent: '#ffcc80', group: '🍚 기타' },
  tofu:       { label: '두부',      icon: '⬜', accent: '#eceff1', group: '🍚 기타' },
  bread:      { label: '빵/베이커리', icon: '🍞', accent: '#d7a86e', group: '🍚 기타' },
};

const groupOrder = ['🥬 채소', '🍎 과일', '🥩 육류·해산물', '🧀 유제품', '🫙 양념·소스', '🍚 기타'];
const defaultPosition: [number, number] = [37.5665, 126.978];

// 대분류 그룹 → 해당 소분류 category 키 배열 (클라이언트 필터용)
const groupToCategories: Record<string, FoodCategory[]> = (() => {
  const map: Record<string, FoodCategory[]> = {};
  groupOrder.forEach((g) => { map[g] = []; });
  (Object.entries(categoryMeta) as [FoodCategory, typeof categoryMeta[FoodCategory]][])
    .forEach(([key, meta]) => { map[meta.group].push(key); });
  return map;
})();

// ─── 서울시 구/동 데이터 ─────────────────────────────────────
const SEOUL_DISTRICTS: Record<string, string[]> = {
  '강남구': ['개포1동','개포2동','개포4동','논현1동','논현2동','대치1동','대치2동','대치4동','도곡1동','도곡2동','삼성1동','삼성2동','세곡동','수서동','압구정동','역삼1동','역삼2동','일원1동','일원2동','일원본동','자곡동','청담동'],
  '강동구': ['강일동','고덕1동','고덕2동','길1동','길2동','둔촌1동','둔촌2동','명일1동','명일2동','상일동','성내1동','성내2동','성내3동','암사1동','암사2동','암사3동','천호1동','천호2동','천호3동'],
  '강북구': ['번1동','번2동','번3동','삼각산동','수유1동','수유2동','수유3동','우이동','인수동','미아동','송중동','송천동'],
  '강서구': ['가양1동','가양2동','가양3동','공항동','등촌1동','등촌2동','등촌3동','마곡동','발산1동','방화1동','방화2동','방화3동','염창동','우장산동','화곡1동','화곡2동','화곡3동','화곡4동','화곡6동','화곡8동'],
  '관악구': ['봉천동','청룡동','은천동','성현동','중앙동','인헌동','남현동','서원동','신원동','서림동','미성동','난곡동','난향동','신림동','조원동','대학동','낙성대동','삼성동','행운동','청림동','승방동','신사동','보라매동'],
  '광진구': ['광장동','구의1동','구의2동','구의3동','군자동','능동','자양1동','자양2동','자양3동','자양4동','중곡1동','중곡2동','중곡3동','중곡4동','화양동'],
  '구로구': ['개봉1동','개봉2동','개봉3동','고척1동','고척2동','구로1동','구로2동','구로3동','궁동','수궁동','신도림동','오류1동','오류2동','온수동','천왕동','항동'],
  '금천구': ['가산동','독산1동','독산2동','독산3동','독산4동','시흥1동','시흥2동','시흥3동','시흥4동','시흥5동'],
  '노원구': ['공릉1동','공릉2동','중계1동','중계2동','중계3동','중계4동','중계본동','하계1동','하계2동','상계1동','상계2동','상계3동','상계4동','상계5동','상계6동','상계7동','상계8동','상계9동','상계10동','월계1동','월계2동','월계3동'],
  '도봉구': ['창1동','창2동','창3동','창4동','창5동','도봉1동','도봉2동','방학1동','방학2동','방학3동','쌍문1동','쌍문2동','쌍문3동','쌍문4동'],
  '동대문구': ['답십리1동','답십리2동','장안1동','장안2동','전농1동','전농2동','청량리동','회기동','휘경1동','휘경2동','이문1동','이문2동','용신동','제기동','신설동','용두동'],
  '동작구': ['노량진1동','노량진2동','대방동','동작동','본동','사당1동','사당2동','사당3동','사당4동','사당5동','상도1동','상도2동','상도3동','상도4동','신대방1동','신대방2동'],
  '마포구': ['공덕동','대흥동','도화동','망원1동','망원2동','상암동','서교동','성산1동','성산2동','신수동','아현동','염리동','용강동','중동','창전동','합정동','현석동'],
  '서대문구': ['가좌1동','가좌2동','남가좌1동','남가좌2동','북가좌1동','북가좌2동','신촌동','연희동','옥천동','천연동','충현동','홍은1동','홍은2동','홍제1동','홍제2동','홍제3동','북아현동'],
  '서초구': ['내곡동','방배1동','방배2동','방배3동','방배본동','반포1동','반포2동','반포3동','반포4동','반포본동','서초1동','서초2동','서초3동','서초4동','양재1동','양재2동','잠원동','우면동'],
  '성동구': ['금호1가동','금호2,3가동','금호4가동','마장동','사근동','성수1가1동','성수1가2동','성수2가1동','성수2가3동','송정동','옥수동','왕십리2동','왕십리도선동','행당1동','행당2동','용답동'],
  '성북구': ['길음1동','길음2동','돈암1동','돈암2동','동선동','보문동','삼선동','석관동','성북동','월곡1동','월곡2동','정릉1동','정릉2동','정릉3동','정릉4동','종암동','장위1동','장위2동','장위3동'],
  '송파구': ['가락1동','가락2동','거여1동','거여2동','마천1동','마천2동','문정1동','문정2동','방이1동','방이2동','삼전동','석촌동','송파1동','송파2동','오금동','위례동','잠실2동','잠실3동','잠실4동','잠실6동','잠실7동','잠실본동','장지동','풍납1동','풍납2동'],
  '양천구': ['목1동','목2동','목3동','목4동','목5동','신월1동','신월2동','신월3동','신월4동','신월5동','신월6동','신월7동','신정1동','신정2동','신정3동','신정4동','신정6동','신정7동'],
  '영등포구': ['당산1동','당산2동','대림1동','대림2동','대림3동','도림동','문래1동','문래2동','문래3동','신길1동','신길3동','신길4동','신길5동','신길6동','신길7동','양평1동','양평2동','여의동','영등포동'],
  '용산구': ['갈월동','남영동','동빙고동','동자동','서빙고동','용문동','용산2가동','이촌1동','이촌2동','이태원1동','이태원2동','청파동','한강로동','한남동','효창동','후암동'],
  '은평구': ['갈현1동','갈현2동','구산동','녹번동','대조동','불광1동','불광2동','신사1동','신사2동','역촌동','응암1동','응암2동','응암3동','진관동'],
  '종로구': ['가회동','건국동','교남동','궁정동','누상동','사직동','삼청동','숭인1동','숭인2동','이화동','창신1동','창신2동','창신3동','청운효자동','종로1,2,3,4가동','종로5,6가동','평창동','부암동','혜화동','무악동'],
  '중구':   ['광희동','다산동','덕수궁동','명동','무학동','신당동','신당5동','을지로동','장충동','청구동','태평로1가동','필동','황학동','회현동','소공동'],
  '중랑구': ['면목2동','면목3,8동','면목4동','면목5동','면목7동','면목본동','망우본동','망우3동','상봉1동','상봉2동','신내1동','신내2동','중화1동','중화2동','묵1동','묵2동'],
};

// ─── 샘플 데이터 (백엔드 미연결 시 목업) ────────────────────
const MOCK_SHARES: FoodShare[] = [
  { id:1,  category:'greenonion', itemName:'대파 반 단',      quantity:'1단',    latitude:37.5512, longitude:126.9882, contact:'카카오 hong123',  description:'당일 수령 부탁드려요',    createdAt:'2025-04-08T09:00:00Z', expirationDate:'2025-04-14', status:'active' },
  { id:2,  category:'potato',     itemName:'감자',            quantity:'5개',    latitude:37.5590, longitude:126.9936, contact:'010-1234-5678',   description:'망원시장 근처 직거래',    createdAt:'2025-04-07T11:00:00Z', expirationDate:'2025-04-20', status:'active' },
  { id:3,  category:'egg',        itemName:'계란',            quantity:'10개',   latitude:37.5648, longitude:126.9779, contact:'카카오 egg_free', description:'유정란입니다',            createdAt:'2025-04-06T08:00:00Z', expirationDate:'2025-04-13', status:'active' },
  { id:4,  category:'cabbage',    itemName:'양배추',          quantity:'1/2통',  latitude:37.5530, longitude:126.9710, contact:'010-2222-3333',   description:'반통 남았어요',           createdAt:'2025-04-05T14:00:00Z', expirationDate:'2025-04-12', status:'active' },
  { id:5,  category:'apple',      itemName:'사과',            quantity:'3개',    latitude:37.5570, longitude:126.9850, contact:'카카오 apple99', description:'새벽배송 남은 거요',      createdAt:'2025-04-08T07:00:00Z', expirationDate:'2025-04-18', status:'active' },
  { id:6,  category:'milk',       itemName:'우유 1L',         quantity:'1팩',    latitude:37.5620, longitude:126.9920, contact:'010-3333-4444',   description:'내일이 유통기한이에요',   createdAt:'2025-04-08T10:00:00Z', expirationDate:'2025-04-10', status:'active' },
  { id:7,  category:'tofu',       itemName:'두부',            quantity:'1모',    latitude:37.5555, longitude:126.9800, contact:'카카오 tofu_man', description:'오늘 개봉 안 한 것',      createdAt:'2025-04-07T16:00:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:8,  category:'rice',       itemName:'쌀',              quantity:'1kg',    latitude:37.5680, longitude:126.9740, contact:'010-5555-6666',   description:'소포장 나눠드려요',       createdAt:'2025-04-06T12:00:00Z', expirationDate:null,          status:'active' },
  { id:9,  category:'onion',      itemName:'양파',            quantity:'4개',    latitude:37.5500, longitude:126.9950, contact:'카카오 onion22', description:'그물망째 드려요',         createdAt:'2025-04-05T09:00:00Z', expirationDate:'2025-04-25', status:'active' },
  { id:10, category:'garlic',     itemName:'마늘',            quantity:'한줌',   latitude:37.5610, longitude:126.9860, contact:'010-7777-8888',   description:'깐마늘이요',              createdAt:'2025-04-04T15:00:00Z', expirationDate:'2025-04-15', status:'active' },
  { id:11, category:'banana',     itemName:'바나나',          quantity:'4개',    latitude:37.5540, longitude:126.9770, contact:'카카오 bana_hi', description:'빨리 익어서요',           createdAt:'2025-04-08T08:00:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:12, category:'pork',       itemName:'삼겹살',          quantity:'200g',   latitude:37.5600, longitude:126.9900, contact:'010-9999-0000',   description:'냉동 상태예요',           createdAt:'2025-04-07T13:00:00Z', expirationDate:'2025-05-01', status:'active' },
  { id:13, category:'cheese',     itemName:'슬라이스 치즈',   quantity:'5장',    latitude:37.5660, longitude:126.9810, contact:'카카오 cheese9', description:'샌드위치용이요',          createdAt:'2025-04-06T10:00:00Z', expirationDate:'2025-04-20', status:'active' },
  { id:14, category:'gochujang',  itemName:'고추장',          quantity:'소포장', latitude:37.5520, longitude:126.9870, contact:'010-1111-2222',   description:'마트 증정품이에요',       createdAt:'2025-04-05T11:00:00Z', expirationDate:null,          status:'active' },
  { id:15, category:'tomato',     itemName:'방울토마토',      quantity:'한 줌',  latitude:37.5580, longitude:126.9730, contact:'카카오 toma_hi', description:'베란다 재배 남은 것',    createdAt:'2025-04-08T06:00:00Z', expirationDate:'2025-04-12', status:'active' },
  { id:16, category:'broccoli',   itemName:'브로콜리',        quantity:'1개',    latitude:37.5630, longitude:126.9960, contact:'010-4444-5555',   description:'큰 거 하나요',            createdAt:'2025-04-07T09:00:00Z', expirationDate:'2025-04-13', status:'active' },
  { id:17, category:'chicken',    itemName:'닭가슴살',        quantity:'150g',   latitude:37.5670, longitude:126.9820, contact:'카카오 fit_kim', description:'냉동팩 하나 남았어요',    createdAt:'2025-04-06T14:00:00Z', expirationDate:'2025-04-30', status:'active' },
  { id:18, category:'noodle',     itemName:'소면',            quantity:'100g',   latitude:37.5510, longitude:126.9890, contact:'010-6666-7777',   description:'한 끼 분량이요',          createdAt:'2025-04-05T16:00:00Z', expirationDate:null,          status:'active' },
  { id:19, category:'spinach',    itemName:'시금치',          quantity:'한 봉',  latitude:37.5560, longitude:126.9750, contact:'카카오 green01', description:'나물 해 드세요',          createdAt:'2025-04-08T11:00:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:20, category:'grape',      itemName:'포도',            quantity:'한 송이',latitude:37.5640, longitude:126.9830, contact:'010-8888-9999',   description:'샤인머스캣이에요',        createdAt:'2025-04-07T10:00:00Z', expirationDate:'2025-04-14', status:'active' },
  { id:21, category:'mushroom',   itemName:'느타리버섯',      quantity:'한 팩',  latitude:37.5595, longitude:126.9905, contact:'카카오 mush_go', description:'국거리용으로 좋아요',     createdAt:'2025-04-07T08:00:00Z', expirationDate:'2025-04-12', status:'active' },
  { id:22, category:'cucumber',   itemName:'오이',            quantity:'2개',    latitude:37.5525, longitude:126.9835, contact:'010-2345-6789',   description:'주말에만 수령 가능',      createdAt:'2025-04-06T09:00:00Z', expirationDate:'2025-04-13', status:'active' },
  { id:23, category:'butter',     itemName:'무염버터',        quantity:'50g',    latitude:37.5655, longitude:126.9755, contact:'카카오 bake_me', description:'베이킹하다 남은 것',      createdAt:'2025-04-05T13:00:00Z', expirationDate:'2025-05-10', status:'active' },
  { id:24, category:'soysauce',   itemName:'양조간장',        quantity:'소분',   latitude:37.5715, longitude:126.9875, contact:'010-3456-7890',   description:'유리병에 소분해드림',     createdAt:'2025-04-04T11:00:00Z', expirationDate:null,          status:'active' },
  { id:25, category:'strawberry', itemName:'딸기',            quantity:'10개',   latitude:37.5545, longitude:126.9815, contact:'카카오 berry22', description:'논현 근처 직거래',        createdAt:'2025-04-08T07:30:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:26, category:'radish',     itemName:'무',              quantity:'1/3토막',latitude:37.5585, longitude:126.9945, contact:'010-4567-8901',   description:'국용으로 좋아요',         createdAt:'2025-04-07T12:00:00Z', expirationDate:'2025-04-20', status:'active' },
  { id:27, category:'fish',       itemName:'고등어',          quantity:'1마리',  latitude:37.5625, longitude:126.9765, contact:'카카오 fish_go', description:'오늘 구워 드세요',        createdAt:'2025-04-08T06:30:00Z', expirationDate:'2025-04-10', status:'active' },
  { id:28, category:'orange',     itemName:'귤',              quantity:'5개',    latitude:37.5535, longitude:126.9895, contact:'010-5678-9012',   description:'제주 귤이에요',           createdAt:'2025-04-06T15:00:00Z', expirationDate:'2025-04-15', status:'active' },
  { id:29, category:'bread',      itemName:'식빵',            quantity:'반 봉',  latitude:37.5665, longitude:126.9785, contact:'카카오 bread11', description:'오늘 개봉한 것',          createdAt:'2025-04-08T08:30:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:30, category:'shrimp',     itemName:'냉동새우',        quantity:'100g',   latitude:37.5715, longitude:126.9855, contact:'010-6789-0123',   description:'볶음용 소포장',           createdAt:'2025-04-05T10:00:00Z', expirationDate:'2025-06-01', status:'active' },
  { id:31, category:'zucchini',   itemName:'애호박',          quantity:'1개',    latitude:37.5550, longitude:126.9725, contact:'카카오 zuc_bye', description:'찌개용으로 딱 맞아요',    createdAt:'2025-04-07T14:00:00Z', expirationDate:'2025-04-16', status:'active' },
  { id:32, category:'pepper',     itemName:'청양고추',        quantity:'6개',    latitude:37.5600, longitude:126.9915, contact:'010-7890-1234',   description:'매워요 주의',             createdAt:'2025-04-06T11:00:00Z', expirationDate:'2025-04-14', status:'active' },
  { id:33, category:'doenjang',   itemName:'된장',            quantity:'2큰술',  latitude:37.5640, longitude:126.9795, contact:'카카오 soup_ok', description:'집된장이에요',            createdAt:'2025-04-05T08:00:00Z', expirationDate:null,          status:'active' },
  { id:34, category:'sesameol',   itemName:'참기름',          quantity:'20ml',   latitude:37.5680, longitude:126.9865, contact:'010-8901-2345',   description:'소분 가능해요',           createdAt:'2025-04-04T16:00:00Z', expirationDate:null,          status:'active' },
  { id:35, category:'carrot',     itemName:'당근',            quantity:'2개',    latitude:37.5515, longitude:126.9905, contact:'카카오 carrot5', description:'주스용으로도 좋아요',     createdAt:'2025-04-08T09:30:00Z', expirationDate:'2025-04-22', status:'active' },
  { id:36, category:'milk',       itemName:'두유',            quantity:'1팩',    latitude:37.5575, longitude:126.9845, contact:'010-9012-3456',   description:'무가당이에요',            createdAt:'2025-04-07T15:00:00Z', expirationDate:'2025-04-18', status:'active' },
  { id:37, category:'rice',       itemName:'현미',            quantity:'500g',   latitude:37.5615, longitude:126.9765, contact:'카카오 rice_ok', description:'건강식이에요',            createdAt:'2025-04-06T13:00:00Z', expirationDate:null,          status:'active' },
  { id:38, category:'chicken',    itemName:'닭볶음탕용 닭',   quantity:'300g',   latitude:37.5655, longitude:126.9835, contact:'010-0123-4567',   description:'손질된 거예요',           createdAt:'2025-04-05T12:00:00Z', expirationDate:'2025-04-12', status:'active' },
  { id:39, category:'apple',      itemName:'홍옥 사과',       quantity:'2개',    latitude:37.5695, longitude:126.9905, contact:'카카오 red_apl', description:'새콤한 품종이에요',       createdAt:'2025-04-08T10:30:00Z', expirationDate:'2025-04-19', status:'active' },
  { id:40, category:'tofu',       itemName:'연두부',          quantity:'1개',    latitude:37.5535, longitude:126.9775, contact:'010-1234-0000',   description:'부드러운 순두부류',       createdAt:'2025-04-07T11:30:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:41, category:'greenonion', itemName:'쪽파',            quantity:'한 줌',  latitude:37.5560, longitude:126.9950, contact:'카카오 pa_king', description:'겉절이 담아드세요',       createdAt:'2025-04-06T08:30:00Z', expirationDate:'2025-04-13', status:'active' },
  { id:42, category:'pork',       itemName:'목살',            quantity:'150g',   latitude:37.5620, longitude:126.9780, contact:'010-2345-1111',   description:'냉동 진공팩',             createdAt:'2025-04-05T14:30:00Z', expirationDate:'2025-05-05', status:'active' },
  { id:43, category:'cheese',     itemName:'파마산 치즈',     quantity:'약간',   latitude:37.5660, longitude:126.9850, contact:'카카오 parm_hi', description:'파스타에 뿌려드세요',     createdAt:'2025-04-04T10:00:00Z', expirationDate:'2025-05-15', status:'active' },
  { id:44, category:'tomato',     itemName:'완숙 토마토',     quantity:'2개',    latitude:37.5700, longitude:126.9920, contact:'010-3456-2222',   description:'샐러드용으로요',          createdAt:'2025-04-08T07:00:00Z', expirationDate:'2025-04-12', status:'active' },
  { id:45, category:'egg',        itemName:'메추리알',        quantity:'20개',   latitude:37.5540, longitude:126.9830, contact:'카카오 quail22', description:'조림하면 맛있어요',       createdAt:'2025-04-07T09:30:00Z', expirationDate:'2025-04-25', status:'active' },
  { id:46, category:'spinach',    itemName:'베이비 시금치',   quantity:'한 봉',  latitude:37.5580, longitude:126.9760, contact:'010-4567-3333',   description:'샐러드용이에요',          createdAt:'2025-04-06T16:00:00Z', expirationDate:'2025-04-11', status:'active' },
  { id:47, category:'noodle',     itemName:'당면',            quantity:'50g',    latitude:37.5630, longitude:126.9970, contact:'카카오 jap_ok', description:'잡채 만들고 남은 것',     createdAt:'2025-04-05T15:00:00Z', expirationDate:null,          status:'active' },
  { id:48, category:'broccoli',   itemName:'냉동 브로콜리',   quantity:'한 줌',  latitude:37.5670, longitude:126.9790, contact:'010-5678-4444',   description:'데쳐서 드세요',           createdAt:'2025-04-04T12:00:00Z', expirationDate:'2025-06-10', status:'active' },
  { id:49, category:'orange',     itemName:'네이블 오렌지',   quantity:'2개',    latitude:37.5710, longitude:126.9860, contact:'카카오 orange9', description:'즙 내 드세요',            createdAt:'2025-04-08T08:00:00Z', expirationDate:'2025-04-16', status:'active' },
  { id:50, category:'potato',     itemName:'미니 감자',       quantity:'7개',    latitude:37.5520, longitude:126.9820, contact:'010-6789-5555',   description:'찜용 작은 감자',          createdAt:'2025-04-07T10:30:00Z', expirationDate:'2025-04-28', status:'active' },
];

const getDaysUntilExpiry = (dateStr: string): number => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const expiry = new Date(dateStr); expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

// ─── 지리(GeoJSON) 데이터 및 상태 관리 ──────────────────────
let geoJsonData: any = null;
let currentPolygon: L.GeoJSON | null = null;
let selectedDong = '';
let allLoadedShares: FoodShare[] = [];

const loadGeoJson = async () => {
  try {
    const res = await fetch('https://raw.githubusercontent.com/southkorea/seoul-maps/master/kostat/2013/json/seoul_submunicipalities_geo_simple.json');
    if (!res.ok) throw new Error(`상태 코드: ${res.status}`);
    geoJsonData = await res.json();
    console.log('✅ 동네 데이터 로딩 성공!');
  } catch (e) {
    console.error('❌ 동네 경계선 데이터를 불러오지 못했습니다.', e);
  }
};

loadGeoJson();

const pointInPolygon = (lng: number, lat: number, polygon: number[][][]) => {
  let inside = false;
  const ring = polygon[0];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
};

const pointInFeature = (lng: number, lat: number, feature: any) => {
  const geom = feature.geometry;
  if (geom.type === 'Polygon') return pointInPolygon(lng, lat, geom.coordinates);
  if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates) {
      if (pointInPolygon(lng, lat, poly)) return true;
    }
  }
  return false;
};

// ─── 앱 HTML 구조 ────────────────────────────────────────────
const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('App root was not found.');

app.innerHTML = `
  <div class="shell">
    <aside class="sidebar">
      <div class="hero">
        <p class="eyebrow">Seoul Ingredient Share</p>
        <h1>자취생 음식 공유 플랫폼</h1>
        <p class="hero-copy">지도에서 아이콘을 눌러 연락처를 확인하고, 남는 재료를 직접 등록할 수 있습니다.</p>
      </div>

      <section class="panel">
        <div class="search-wrap" style="margin-bottom: 12px;">
          <span class="search-icon">🔍</span>
          <input id="searchInput" type="text" placeholder="식재료 이름으로 검색... (예: 대파)" class="search-input" />
          <button id="searchClearBtn" class="search-clear" title="지우기">✕</button>
        </div>

        <div class="search-wrap" style="margin-bottom: 8px;">
          <span class="search-icon">🏙️</span>
          <select id="guSelect" class="search-input" style="cursor: pointer; appearance: none;">
            <option value="">구 선택</option>
          </select>
        </div>

        <div class="search-wrap">
          <span class="search-icon">🏘️</span>
          <select id="dongSelect" class="search-input" style="cursor: pointer; appearance: none;" disabled>
            <option value="">동 선택 (구를 먼저 선택하세요)</option>
          </select>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title-row">
          <h2>카테고리 필터</h2>
          <button id="refreshButton" class="ghost-button" type="button">새로고침</button>
        </div>
        <div class="search-wrap" style="margin-bottom: 10px;">
          <span class="search-icon">🗂️</span>
          <select id="categoryFilter" class="search-input" style="cursor: pointer; appearance: none;">
            <option value="">전체 카테고리</option>
            <option value="🥬 채소">🥬 채소</option>
            <option value="🍎 과일">🍎 과일</option>
            <option value="🥩 육류·해산물">🥩 육류·해산물</option>
            <option value="🧀 유제품">🧀 유제품</option>
            <option value="🫙 양념·소스">🫙 양념·소스</option>
            <option value="🍚 기타">🍚 기타</option>
          </select>
        </div>
        <button id="urgentToggle" class="urgent-toggle" type="button">
          <span class="urgent-toggle-dot"></span>
          <span class="urgent-toggle-label">유통기한 임박만 보기</span>
        </button>
      </section>

      <div class="view-toggle-row">
        <button id="mapViewBtn"  class="view-tab active">🗺️ 지도 보기</button>
        <button id="listViewBtn" class="view-tab">📋 목록 보기</button>
      </div>

      <section class="panel">
        <div class="panel-title-row">
          <h2>재료 등록</h2>
          <span class="hint">지도 클릭으로 위치 선택</span>
        </div>
        <form id="shareForm" class="share-form">
          <label>카테고리 <select name="category" required id="categorySelect"></select></label>
          <label>물품 이름 <input name="itemName" type="text" placeholder="예: 대파 반 단" required /></label>
          <label>수량 <input name="quantity" type="text" placeholder="예: 1봉지, 3개" required /></label>
          <label>연락처 <input name="contact" type="text" placeholder="예: 010-0000-0000 / 카카오톡 ID" required /></label>
          <label>유통기한 <span class="hint">(선택)</span><input name="expirationDate" type="date" class="date-input" /></label>
          <label>상세 설명 <textarea name="description" rows="3" placeholder="전달 가능 시간이나 장소를 적어주세요."></textarea></label>
          <input name="latitude"  type="hidden" required />
          <input name="longitude" type="hidden" required />
          <p id="locationPreview" class="location-preview"></p>
          <button class="primary-button" type="submit">등록하기</button>
          <p id="formMessage" class="form-message"></p>
        </form>
      </section>
    </aside>

    <main class="map-panel" id="mapView">
      <div class="map-copy"><p>원하는 아이콘을 눌러 공유자 정보를 확인하세요.</p></div>
      <div id="map"></div>
    </main>

    <main class="list-panel hidden" id="listView">
      <div class="list-header">
        <h2>나눔 목록</h2>
        <p id="listCount" class="list-count"></p>
      </div>
      <div id="listContainer" class="list-container"></div>
    </main>
  </div>
`;

// ─── DOM 참조 ────────────────────────────────────────────────
const shareForm       = document.querySelector<HTMLFormElement>('#shareForm')!;
const categorySelect  = document.querySelector<HTMLSelectElement>('#categorySelect')!;
const categoryFilter  = document.querySelector<HTMLSelectElement>('#categoryFilter')!;
const urgentToggle    = document.querySelector<HTMLButtonElement>('#urgentToggle')!;
const formMessage     = document.querySelector<HTMLParagraphElement>('#formMessage')!;
const locationPreview = document.querySelector<HTMLParagraphElement>('#locationPreview')!;
const refreshButton   = document.querySelector<HTMLButtonElement>('#refreshButton')!;
const searchInput     = document.querySelector<HTMLInputElement>('#searchInput')!;
const searchClearBtn  = document.querySelector<HTMLButtonElement>('#searchClearBtn')!;
const guSelect        = document.querySelector<HTMLSelectElement>('#guSelect')!;
const dongSelect      = document.querySelector<HTMLSelectElement>('#dongSelect')!;
const mapViewBtn      = document.querySelector<HTMLButtonElement>('#mapViewBtn')!;
const listViewBtn     = document.querySelector<HTMLButtonElement>('#listViewBtn')!;
const mapView         = document.querySelector<HTMLElement>('#mapView')!;
const listView        = document.querySelector<HTMLElement>('#listView')!;
const listContainer   = document.querySelector<HTMLDivElement>('#listContainer')!;
const listCount       = document.querySelector<HTMLParagraphElement>('#listCount')!;

// ─── 구 셀렉트 초기화 ────────────────────────────────────────
Object.keys(SEOUL_DISTRICTS).forEach((gu) => {
  const opt = document.createElement('option');
  opt.value = gu;
  opt.textContent = gu;
  guSelect.append(opt);
});

// ─── 등록 폼 카테고리 셀렉트 초기화 ─────────────────────────
const optgroupMap: Record<string, HTMLOptGroupElement> = {};
groupOrder.forEach((g) => {
  const og = document.createElement('optgroup');
  og.label = g;
  optgroupMap[g] = og;
  categorySelect.append(og);
});

Object.entries(categoryMeta).forEach(([value, meta]) => {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = `${meta.icon} ${meta.label}`;
  optgroupMap[meta.group].append(option);
});

// ─── 카테고리 필터 드롭다운 초기화 ──────────────────────────
// (HTML에 이미 대분류 옵션이 하드코딩되어 있으므로 JS 초기화 불필요)

// ─── 지도 초기화 ─────────────────────────────────────────────
const latitudeInput  = shareForm.elements.namedItem('latitude')  as HTMLInputElement;
const longitudeInput = shareForm.elements.namedItem('longitude') as HTMLInputElement;
latitudeInput.value  = String(defaultPosition[0]);
longitudeInput.value = String(defaultPosition[1]);

const map = L.map('map', { zoomControl: false }).setView(defaultPosition, 14);
L.control.zoom({ position: 'bottomright' }).addTo(map);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
}).addTo(map);

let markersLayer           = L.layerGroup().addTo(map);
let selectedGroup          = '';
let showUrgentOnly         = false;
let searchKeyword          = '';
let selectedGu             = '';   // 구 필터 (목록 그루핑용)
let selectedLocationMarker: L.Marker | null = null;

const setSelectedLocation = (lat: number, lng: number) => {
  latitudeInput.value  = lat.toFixed(6);
  longitudeInput.value = lng.toFixed(6);
  locationPreview.textContent = `선택된 위치: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  if (selectedLocationMarker) { selectedLocationMarker.setLatLng([lat, lng]); return; }
  selectedLocationMarker = L.marker([lat, lng], {
    icon: L.divIcon({ className: 'selection-marker', html: '<div>+</div>', iconSize: [28, 28], iconAnchor: [14, 14] }),
  }).addTo(map);
};

map.on('click', (e) => setSelectedLocation(e.latlng.lat, e.latlng.lng));
setSelectedLocation(defaultPosition[0], defaultPosition[1]);

// ─── 렌더링 헬퍼 ─────────────────────────────────────────────
const createCategoryIcon = (category: FoodCategory, urgent: boolean) =>
  L.divIcon({
    className: 'food-marker',
    html: `<div style="background:${categoryMeta[category].accent}">
      ${categoryMeta[category].icon}
      ${urgent ? '<span class="expiry-badge">⏰임박</span>' : ''}
    </div>`,
    iconSize:    [44, urgent ? 58 : 44],
    iconAnchor:  [22, urgent ? 58 : 44],
    popupAnchor: [0, -44],
  });

const formatDate = (v: string) =>
  new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(v));

const buildPopupHtml = (share: FoodShare): string => {
  const meta   = categoryMeta[share.category];
  const days   = share.expirationDate ? getDaysUntilExpiry(share.expirationDate) : null;
  const urgent = days !== null && days <= 2;
  const expiryLine = share.expirationDate
    ? `<p class="${urgent ? 'expiry-urgent' : 'expiry-ok'}">${urgent ? '🚨' : '✅'} 유통기한: ${share.expirationDate} ${urgent ? `(${days! <= 0 ? '오늘까지!' : days + '일 남음'})` : ''}</p>`
    : '';
  return `
    <div class="popup-card">
      <div class="popup-label">${meta.icon} ${meta.label}</div>
      <h3>${share.itemName}</h3>
      <p>${formatDate(share.createdAt)}</p>
      <p>수량: ${share.quantity}</p>
      <p>연락처: ${share.contact}</p>
      ${expiryLine}
      <p>${share.description ?? '상세 설명 없음'}</p>
      <button class="done-button" onclick="window.__markDone(${share.id})">🤝 거래 완료 처리하기</button>
    </div>`;
};

const renderMarkers = (shares: FoodShare[]) => {
  markersLayer.clearLayers();
  shares.forEach((share) => {
    const days   = share.expirationDate ? getDaysUntilExpiry(share.expirationDate) : null;
    const marker = L.marker([Number(share.latitude), Number(share.longitude)], {
      icon: createCategoryIcon(share.category, days !== null && days <= 2),
    });
    marker.bindPopup(buildPopupHtml(share), { maxWidth: 260 });
    markersLayer.addLayer(marker);
  });
};

const renderList = (shares: FoodShare[]) => {
  listCount.textContent = `총 ${shares.length}건`;
  if (!shares.length) {
    listContainer.innerHTML = `<p class="list-empty">조건에 맞는 나눔이 없습니다.</p>`;
    return;
  }

  // 동 선택됐으면 동명, 구만 선택됐으면 구명, 둘 다 없으면 '서울 전체'로 단일 그룹
  const areaLabel = selectedDong
    ? `${selectedGu} ${selectedDong}`
    : selectedGu
      ? selectedGu
      : null;

  // 단일 지역 선택 시 그루핑 없이 바로 렌더
  if (areaLabel) {
    listContainer.innerHTML = `
      <div class="list-group">
        <h3 class="list-area">📍 ${areaLabel}</h3>
        ${shares.map((s) => renderListCard(s)).join('')}
      </div>`;
    return;
  }

  // 전체 보기: 구 단위로 그루핑 (좌표 → 구 이름 역매핑)
  const grouped: Record<string, FoodShare[]> = {};
  shares.forEach((s) => {
    // 좌표로 가장 가까운 구 찾기 (단순 bounding box 기반)
    const guName = getGuFromCoords(Number(s.latitude), Number(s.longitude));
    if (!grouped[guName]) grouped[guName] = [];
    grouped[guName].push(s);
  });

  listContainer.innerHTML = Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([gu, items]) => `
      <div class="list-group">
        <h3 class="list-area">📍 ${gu}</h3>
        ${items.map((s) => renderListCard(s)).join('')}
      </div>`).join('');
};

// 카드 HTML 생성 헬퍼
const renderListCard = (s: FoodShare): string => {
  const meta   = categoryMeta[s.category];
  const days   = s.expirationDate ? getDaysUntilExpiry(s.expirationDate) : null;
  const urgent = days !== null && days <= 2;
  return `
    <div class="list-card ${urgent ? 'urgent' : ''}">
      <div class="list-card-icon" style="background:${meta.accent}">${meta.icon}</div>
      <div class="list-card-body">
        <strong>${s.itemName}</strong>
        <span class="list-meta">${meta.label} · ${s.quantity}</span>
        ${urgent ? `<span class="badge-urgent">⏰ 임박</span>` : ''}
        <span class="list-contact">📞 ${s.contact}</span>
      </div>
      <button class="done-button-sm" onclick="window.__markDone(${s.id})">완료</button>
    </div>`;
};

// 좌표 → 구 이름 매핑 (시드 데이터 좌표 기반 간이 역지오코딩)
const GU_BOUNDS: { name: string; minLat: number; maxLat: number; minLng: number; maxLng: number }[] = [
  { name: '강남구',   minLat: 37.494, maxLat: 37.535, minLng: 127.020, maxLng: 127.100 },
  { name: '강동구',   minLat: 37.520, maxLat: 37.570, minLng: 127.105, maxLng: 127.185 },
  { name: '강북구',   minLat: 37.615, maxLat: 37.660, minLng: 127.000, maxLng: 127.055 },
  { name: '강서구',   minLat: 37.530, maxLat: 37.585, minLng: 126.815, maxLng: 126.880 },
  { name: '관악구',   minLat: 37.444, maxLat: 37.490, minLng: 126.920, maxLng: 126.975 },
  { name: '광진구',   minLat: 37.530, maxLat: 37.560, minLng: 127.060, maxLng: 127.115 },
  { name: '구로구',   minLat: 37.476, maxLat: 37.510, minLng: 126.855, maxLng: 126.920 },
  { name: '금천구',   minLat: 37.435, maxLat: 37.472, minLng: 126.880, maxLng: 126.920 },
  { name: '노원구',   minLat: 37.635, maxLat: 37.685, minLng: 127.045, maxLng: 127.100 },
  { name: '도봉구',   minLat: 37.655, maxLat: 37.700, minLng: 127.020, maxLng: 127.065 },
  { name: '동대문구', minLat: 37.565, maxLat: 37.600, minLng: 127.025, maxLng: 127.070 },
  { name: '동작구',   minLat: 37.490, maxLat: 37.530, minLng: 126.925, maxLng: 126.980 },
  { name: '마포구',   minLat: 37.540, maxLat: 37.580, minLng: 126.890, maxLng: 126.955 },
  { name: '서대문구', minLat: 37.555, maxLat: 37.600, minLng: 126.910, maxLng: 126.960 },
  { name: '서초구',   minLat: 37.465, maxLat: 37.510, minLng: 127.000, maxLng: 127.065 },
  { name: '성동구',   minLat: 37.535, maxLat: 37.575, minLng: 127.020, maxLng: 127.065 },
  { name: '성북구',   minLat: 37.580, maxLat: 37.625, minLng: 127.000, maxLng: 127.050 },
  { name: '송파구',   minLat: 37.490, maxLat: 37.535, minLng: 127.080, maxLng: 127.145 },
  { name: '양천구',   minLat: 37.505, maxLat: 37.545, minLng: 126.840, maxLng: 126.895 },
  { name: '영등포구', minLat: 37.505, maxLat: 37.545, minLng: 126.880, maxLng: 126.935 },
  { name: '용산구',   minLat: 37.510, maxLat: 37.550, minLng: 126.975, maxLng: 127.025 },
  { name: '은평구',   minLat: 37.585, maxLat: 37.635, minLng: 126.905, maxLng: 126.955 },
  { name: '종로구',   minLat: 37.560, maxLat: 37.600, minLng: 126.960, maxLng: 127.010 },
  { name: '중구',     minLat: 37.545, maxLat: 37.575, minLng: 126.975, maxLng: 127.020 },
  { name: '중랑구',   minLat: 37.580, maxLat: 37.625, minLng: 127.075, maxLng: 127.115 },
];

const getGuFromCoords = (lat: number, lng: number): string => {
  const match = GU_BOUNDS.find(
    (g) => lat >= g.minLat && lat <= g.maxLat && lng >= g.minLng && lng <= g.maxLng
  );
  return match?.name ?? '기타 지역';
};

// ─── 필터 적용 및 렌더링 ─────────────────────────────────────
const applyFiltersAndRender = () => {
  if (currentPolygon) {
    map.removeLayer(currentPolygon);
    currentPolygon = null;
  }

  // 1) 키워드 필터
  let filtered = allLoadedShares.filter((s) => {
    if (!searchKeyword) return true;
    return s.itemName.includes(searchKeyword) || categoryMeta[s.category].label.includes(searchKeyword);
  });

  // 2) 대분류 그룹 필터
  if (selectedGroup) {
    const validCategories = groupToCategories[selectedGroup] ?? [];
    filtered = filtered.filter((s) => validCategories.includes(s.category));
  }

  // 3) 유통기한 임박 토글
  if (showUrgentOnly) {
    filtered = filtered.filter((s) => {
      if (!s.expirationDate) return false;
      return getDaysUntilExpiry(s.expirationDate) <= 3;
    });
  }

  // 4) 지역 필터 — 구 단위로 bounding box 필터, 동은 폴리곤 시각화만
  if (selectedGu) {
    const guBound = GU_BOUNDS.find((g) => g.name === selectedGu);
    if (guBound) {
      filtered = filtered.filter((share) => {
        const lat = Number(share.latitude);
        const lng = Number(share.longitude);
        return (
          lat >= guBound.minLat && lat <= guBound.maxLat &&
          lng >= guBound.minLng && lng <= guBound.maxLng
        );
      });
    }
  }

  // 동 선택 시: 폴리곤 시각화 + 지도 이동만 (마커 필터는 구 단위로 충분)
  if (selectedDong && geoJsonData) {
    const targetDong = geoJsonData.features.find((f: any) => {
      const name = f.properties.adm_dr_nm || f.properties.name || f.properties.EMD_NM || f.properties.adm_nm || '';
      return name.replace(/\s/g, '') === selectedDong.replace(/\s/g, '');
    });
    if (targetDong) {
      currentPolygon = L.geoJSON(targetDong, {
        style: { color: '#cb4f2d', weight: 3, fillColor: '#cb4f2d', fillOpacity: 0.15 },
      }).addTo(map);
      map.fitBounds(currentPolygon.getBounds(), { animate: true, duration: 1.0 });
    }
  } else if (!selectedGu) {
    map.setView(defaultPosition, 12);
  }

  renderMarkers(filtered);
  renderList(filtered);
};

// ─── API 및 데이터 로드 ──────────────────────────────────────
const loadShares = async () => {
  try {
    const params = new URLSearchParams();
    if (searchKeyword) params.set('keyword', searchKeyword);
    const res = await fetch(`/api/food-shares${params.toString() ? '?' + params : ''}`);
    if (!res.ok) throw new Error('Failed to load.');
    // API 성공 시에만 데이터 교체 → 실패해도 기존 데이터 유지
    allLoadedShares = (await res.json()) as FoodShare[];
  } catch {
    // API 실패 시 allLoadedShares 그대로 유지 (MOCK으로 덮어쓰지 않음)
    console.warn('API 호출 실패 — 기존 데이터 유지');
  }
  applyFiltersAndRender();
};

// ─── 이벤트 리스너 ───────────────────────────────────────────

// 구 선택 → 동 목록 갱신
guSelect.addEventListener('change', () => {
  const gu = guSelect.value;
  selectedGu   = gu;
  selectedDong = '';
  dongSelect.innerHTML = '';

  if (gu) {
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '동 선택';
    dongSelect.append(placeholder);

    SEOUL_DISTRICTS[gu].forEach((dong) => {
      const opt = document.createElement('option');
      opt.value = dong;
      opt.textContent = dong;
      dongSelect.append(opt);
    });
    dongSelect.disabled = false;

    // 구 중심으로 지도 이동
    const guBound = GU_BOUNDS.find((g) => g.name === gu);
    if (guBound) {
      const centerLat = (guBound.minLat + guBound.maxLat) / 2;
      const centerLng = (guBound.minLng + guBound.maxLng) / 2;
      map.setView([centerLat, centerLng], 14, { animate: true });
    }
  } else {
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '동 선택 (구를 먼저 선택하세요)';
    dongSelect.append(placeholder);
    dongSelect.disabled = true;
  }

  applyFiltersAndRender();
});

// 동 선택
dongSelect.addEventListener('change', () => {
  selectedDong = dongSelect.value;
  applyFiltersAndRender();
});

// 유통기한 임박 토글
urgentToggle.addEventListener('click', () => {
  showUrgentOnly = !showUrgentOnly;
  urgentToggle.classList.toggle('active', showUrgentOnly);
  urgentToggle.querySelector<HTMLSpanElement>('.urgent-toggle-label')!.textContent =
    showUrgentOnly ? '임박 상품만 표시 중' : '유통기한 임박만 보기';
  applyFiltersAndRender();
});

// 카테고리 대분류 필터
categoryFilter.addEventListener('change', () => {
  selectedGroup = categoryFilter.value;
  applyFiltersAndRender();
});

refreshButton.addEventListener('click', () => loadShares());

let searchTimer: ReturnType<typeof setTimeout>;
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchKeyword = searchInput.value.trim();
    searchClearBtn.style.display = searchKeyword ? 'flex' : 'none';
    applyFiltersAndRender();
  }, 350);
});

searchClearBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchKeyword     = '';
  searchClearBtn.style.display = 'none';
  applyFiltersAndRender();
});

mapViewBtn.addEventListener('click', () => {
  mapView.classList.remove('hidden');
  listView.classList.add('hidden');
  mapViewBtn.classList.add('active');
  listViewBtn.classList.remove('active');
  map.invalidateSize();
});

listViewBtn.addEventListener('click', () => {
  listView.classList.remove('hidden');
  mapView.classList.add('hidden');
  listViewBtn.classList.add('active');
  mapViewBtn.classList.remove('active');
});

shareForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(shareForm);
  const payload = {
    category:       String(fd.get('category')),
    itemName:       String(fd.get('itemName')),
    quantity:       String(fd.get('quantity')),
    latitude:       Number(fd.get('latitude')),
    longitude:      Number(fd.get('longitude')),
    contact:        String(fd.get('contact')),
    description:    String(fd.get('description') ?? '').trim(),
    expirationDate: String(fd.get('expirationDate') ?? '').trim() || null,
  };
  formMessage.textContent = '등록 중입니다...';
  const res = await fetch('/api/food-shares', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) { formMessage.textContent = '등록에 실패했습니다.'; return; }
  formMessage.textContent = '등록이 완료되었습니다.';
  shareForm.reset();
  setSelectedLocation(defaultPosition[0], defaultPosition[1]);
  await loadShares();
});

(window as any).__markDone = async (id: number) => {
  if (!confirm('정말 거래 완료 처리할까요?')) return;
  const res = await fetch(`/api/food-shares/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'done' }),
  });
  if (res.ok) { alert('거래 완료 처리되었습니다!'); await loadShares(); }
  else alert('처리에 실패했습니다.');
};

loadShares().catch(() => {
  console.warn('백엔드 서버에 연결하지 못해 샘플 데이터를 표시합니다.');
});