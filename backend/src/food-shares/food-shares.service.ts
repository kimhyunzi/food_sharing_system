import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { CreateFoodShareDto } from './dto/create-food-share.dto';
import { QueryFoodShareDto } from './dto/query-food-share.dto';
import { FoodShare } from './food-share.entity';

@Injectable()
export class FoodSharesService implements OnModuleInit {
  constructor(
    @InjectRepository(FoodShare)
    private readonly foodShareRepository: Repository<FoodShare>,
  ) {}

  async onModuleInit() {
    const count = await this.foodShareRepository.count();
    // 시드 데이터(60건)가 없을 때만 삽입
    // 기존에 3건만 들어있던 경우도 재시딩되도록 60 미만으로 체크
    if (count >= 60) return;

    await this.foodShareRepository.save([
      // ── 강남구 ──
      { category: 'apple',      itemName: '사과',          quantity: '3개',    latitude: 37.5172, longitude: 127.0473, contact: 'kakao: apple99',  description: '새벽배송 남은 거요.',         expirationDate: '2025-04-18', status: 'active' },
      { category: 'egg',        itemName: '계란',          quantity: '10개',   latitude: 37.5101, longitude: 127.0607, contact: '010-1111-2222',   description: '유정란입니다.',               expirationDate: '2025-04-13', status: 'active' },
      // ── 강동구 ──
      { category: 'potato',     itemName: '감자',          quantity: '5개',    latitude: 37.5301, longitude: 127.1238, contact: '010-2222-3333',   description: '보관 편한 채소예요.',         expirationDate: '2025-04-25', status: 'active' },
      { category: 'pork',       itemName: '목살',          quantity: '200g',   latitude: 37.5491, longitude: 127.1468, contact: 'kakao: pork_go',  description: '냉동 진공팩.',                expirationDate: '2025-05-10', status: 'active' },
      // ── 강북구 ──
      { category: 'onion',      itemName: '양파',          quantity: '4개',    latitude: 37.6396, longitude: 127.0253, contact: '010-3333-4444',   description: '그물망째 드려요.',            expirationDate: null,         status: 'active' },
      { category: 'rice',       itemName: '현미',          quantity: '500g',   latitude: 37.6276, longitude: 127.0114, contact: 'kakao: rice_ok',  description: '건강식이에요.',               expirationDate: null,         status: 'active' },
      // ── 강서구 ──
      { category: 'banana',     itemName: '바나나',        quantity: '4개',    latitude: 37.5509, longitude: 126.8495, contact: 'kakao: bana_hi',  description: '빨리 익어서요.',              expirationDate: '2025-04-11', status: 'active' },
      { category: 'milk',       itemName: '우유 1L',       quantity: '1팩',    latitude: 37.5600, longitude: 126.8350, contact: '010-4444-5555',   description: '내일이 유통기한.',            expirationDate: '2025-04-10', status: 'active' },
      // ── 관악구 ──
      { category: 'tofu',       itemName: '두부',          quantity: '1모',    latitude: 37.4784, longitude: 126.9516, contact: 'kakao: tofu_hi',  description: '오늘 개봉 안 한 것.',         expirationDate: '2025-04-11', status: 'active' },
      { category: 'spinach',    itemName: '시금치',        quantity: '한 봉',  latitude: 37.4651, longitude: 126.9474, contact: '010-5555-6666',   description: '나물 해 드세요.',             expirationDate: '2025-04-12', status: 'active' },
      // ── 광진구 ──
      { category: 'tomato',     itemName: '방울토마토',    quantity: '한 줌',  latitude: 37.5385, longitude: 127.0823, contact: 'kakao: toma_hi',  description: '베란다 재배.',                expirationDate: '2025-04-12', status: 'active' },
      { category: 'cheese',     itemName: '슬라이스 치즈', quantity: '5장',    latitude: 37.5473, longitude: 127.0944, contact: '010-6666-7777',   description: '샌드위치용이요.',             expirationDate: '2025-04-22', status: 'active' },
      // ── 구로구 ──
      { category: 'garlic',     itemName: '깐마늘',        quantity: '한 줌',  latitude: 37.4954, longitude: 126.8877, contact: '010-7777-8888',   description: '깐마늘이요.',                 expirationDate: '2025-04-16', status: 'active' },
      { category: 'noodle',     itemName: '소면',          quantity: '100g',   latitude: 37.4855, longitude: 126.9014, contact: 'kakao: noodle1',  description: '한 끼 분량.',                 expirationDate: null,         status: 'active' },
      // ── 금천구 ──
      { category: 'cucumber',   itemName: '오이',          quantity: '2개',    latitude: 37.4570, longitude: 126.8956, contact: '010-8888-9999',   description: '주말에만 수령 가능.',         expirationDate: '2025-04-14', status: 'active' },
      { category: 'gochujang',  itemName: '고추장',        quantity: '소포장', latitude: 37.4490, longitude: 126.9016, contact: 'kakao: sauce1',   description: '마트 증정품.',                expirationDate: null,         status: 'active' },
      // ── 노원구 ──
      { category: 'carrot',     itemName: '당근',          quantity: '2개',    latitude: 37.6542, longitude: 127.0568, contact: '010-9999-0000',   description: '주스용으로도 좋아요.',        expirationDate: '2025-04-22', status: 'active' },
      { category: 'broccoli',   itemName: '브로콜리',      quantity: '1개',    latitude: 37.6651, longitude: 127.0640, contact: 'kakao: broc1',    description: '큰 거 하나요.',               expirationDate: '2025-04-13', status: 'active' },
      // ── 도봉구 ──
      { category: 'mushroom',   itemName: '느타리버섯',    quantity: '한 팩',  latitude: 37.6688, longitude: 127.0471, contact: '010-1234-5678',   description: '국거리용으로 좋아요.',        expirationDate: '2025-04-12', status: 'active' },
      { category: 'pepper',     itemName: '청양고추',      quantity: '6개',    latitude: 37.6745, longitude: 127.0321, contact: 'kakao: pepper2',  description: '매워요 주의.',                expirationDate: '2025-04-15', status: 'active' },
      // ── 동대문구 ──
      { category: 'greenonion', itemName: '대파 반 단',    quantity: '1단',    latitude: 37.5744, longitude: 127.0396, contact: 'kakao: hong123',  description: '당일 수령 부탁.',             expirationDate: '2025-04-14', status: 'active' },
      { category: 'cabbage',    itemName: '양배추',        quantity: '1/2통',  latitude: 37.5838, longitude: 127.0508, contact: '010-2345-6789',   description: '반통 남았어요.',              expirationDate: '2025-04-17', status: 'active' },
      // ── 동작구 ──
      { category: 'grape',      itemName: '포도',          quantity: '한 송이',latitude: 37.5121, longitude: 126.9393, contact: '010-3456-7890',   description: '샤인머스캣이에요.',           expirationDate: '2025-04-14', status: 'active' },
      { category: 'butter',     itemName: '무염버터',      quantity: '50g',    latitude: 37.5040, longitude: 126.9561, contact: 'kakao: bake_me',  description: '베이킹하다 남은 것.',         expirationDate: '2025-05-10', status: 'active' },
      // ── 마포구 ──
      { category: 'strawberry', itemName: '딸기',          quantity: '10개',   latitude: 37.5541, longitude: 126.9365, contact: 'kakao: berry22',  description: '합정 근처 직거래.',           expirationDate: '2025-04-11', status: 'active' },
      { category: 'soysauce',   itemName: '양조간장',      quantity: '소분',   latitude: 37.5670, longitude: 126.9010, contact: '010-4567-8901',   description: '유리병에 소분해드림.',        expirationDate: null,         status: 'active' },
      // ── 서대문구 ──
      { category: 'radish',     itemName: '무',            quantity: '1/3토막',latitude: 37.5794, longitude: 126.9368, contact: 'kakao: radish1',  description: '국용으로 좋아요.',            expirationDate: '2025-04-20', status: 'active' },
      { category: 'zucchini',   itemName: '애호박',        quantity: '1개',    latitude: 37.5728, longitude: 126.9272, contact: '010-5678-9012',   description: '찌개용.',                     expirationDate: '2025-04-16', status: 'active' },
      // ── 서초구 ──
      { category: 'chicken',    itemName: '닭가슴살',      quantity: '150g',   latitude: 37.4836, longitude: 127.0323, contact: 'kakao: fit_kim',  description: '냉동팩 하나.',                expirationDate: '2025-04-30', status: 'active' },
      { category: 'orange',     itemName: '네이블 오렌지', quantity: '2개',    latitude: 37.4969, longitude: 127.0279, contact: '010-6789-0123',   description: '즙 내 드세요.',               expirationDate: '2025-04-16', status: 'active' },
      // ── 성동구 ──
      { category: 'bread',      itemName: '식빵',          quantity: '반 봉',  latitude: 37.5633, longitude: 127.0371, contact: 'kakao: bread11',  description: '오늘 개봉한 것.',             expirationDate: '2025-04-11', status: 'active' },
      { category: 'fish',       itemName: '고등어',        quantity: '1마리',  latitude: 37.5511, longitude: 127.0422, contact: '010-7890-1234',   description: '오늘 드세요.',                expirationDate: '2025-04-10', status: 'active' },
      // ── 성북구 ──
      { category: 'doenjang',   itemName: '된장',          quantity: '2큰술',  latitude: 37.5894, longitude: 127.0167, contact: 'kakao: soup_ok',  description: '집된장이에요.',               expirationDate: null,         status: 'active' },
      { category: 'shrimp',     itemName: '냉동새우',      quantity: '100g',   latitude: 37.6066, longitude: 127.0248, contact: '010-8901-2345',   description: '볶음용 소포장.',              expirationDate: '2025-06-01', status: 'active' },
      // ── 송파구 ──
      { category: 'sesameol',   itemName: '참기름',        quantity: '20ml',   latitude: 37.5145, longitude: 127.1059, contact: '010-9012-3456',   description: '소분 가능해요.',              expirationDate: null,         status: 'active' },
      { category: 'potato',     itemName: '미니감자',      quantity: '7개',    latitude: 37.5033, longitude: 127.1194, contact: 'kakao: potato2',  description: '찜용 작은 감자.',             expirationDate: '2025-04-28', status: 'active' },
      // ── 양천구 ──
      { category: 'milk',       itemName: '두유',          quantity: '1팩',    latitude: 37.5270, longitude: 126.8555, contact: '010-0123-4567',   description: '무가당이에요.',               expirationDate: '2025-04-18', status: 'active' },
      { category: 'egg',        itemName: '메추리알',      quantity: '20개',   latitude: 37.5175, longitude: 126.8667, contact: 'kakao: quail22',  description: '조림하면 맛있어요.',          expirationDate: '2025-04-25', status: 'active' },
      // ── 영등포구 ──
      { category: 'cabbage',    itemName: '양배추',        quantity: '1/4통',  latitude: 37.5264, longitude: 126.8963, contact: '010-1111-3333',   description: '샐러드용.',                   expirationDate: '2025-04-17', status: 'active' },
      { category: 'tomato',     itemName: '완숙 토마토',   quantity: '2개',    latitude: 37.5194, longitude: 126.9128, contact: 'kakao: toma2',    description: '샐러드용.',                   expirationDate: '2025-04-12', status: 'active' },
      // ── 용산구 ──
      { category: 'onion',      itemName: '양파',          quantity: '3개',    latitude: 37.5340, longitude: 126.9965, contact: '010-2222-4444',   description: '이태원 근처.',                expirationDate: null,         status: 'active' },
      { category: 'cheese',     itemName: '파마산 치즈',   quantity: '약간',   latitude: 37.5219, longitude: 127.0054, contact: 'kakao: parm_hi',  description: '파스타에 뿌려드세요.',        expirationDate: '2025-05-15', status: 'active' },
      // ── 은평구 ──
      { category: 'apple',      itemName: '홍옥 사과',     quantity: '2개',    latitude: 37.6026, longitude: 126.9291, contact: 'kakao: red_apl',  description: '새콤한 품종.',                expirationDate: '2025-04-19', status: 'active' },
      { category: 'greenonion', itemName: '쪽파',          quantity: '한 줌',  latitude: 37.6174, longitude: 126.9225, contact: '010-3333-5555',   description: '겉절이 담아드세요.',          expirationDate: '2025-04-13', status: 'active' },
      // ── 종로구 ──
      { category: 'carrot',     itemName: '당근 3개',      quantity: '3개',    latitude: 37.5730, longitude: 126.9794, contact: '010-1234-5678',   description: '오늘 저녁 전까지.',           expirationDate: null,         status: 'active' },
      { category: 'pepper',     itemName: '청양고추',      quantity: '8개',    latitude: 37.5818, longitude: 126.9836, contact: '010-7788-9922',   description: '조금 매우니 참고.',           expirationDate: null,         status: 'active' },
      // ── 중구 ──
      { category: 'rice',       itemName: '쌀',            quantity: '1kg',    latitude: 37.5636, longitude: 126.9976, contact: '010-5555-7777',   description: '소포장.',                     expirationDate: null,         status: 'active' },
      { category: 'mushroom',   itemName: '표고버섯',      quantity: '5개',    latitude: 37.5579, longitude: 126.9946, contact: 'kakao: mush2',    description: '볶음용.',                     expirationDate: '2025-04-15', status: 'active' },
      // ── 중랑구 ──
      { category: 'banana',     itemName: '바나나',        quantity: '3개',    latitude: 37.6063, longitude: 127.0927, contact: '010-6666-8888',   description: '빨리 드세요.',                expirationDate: '2025-04-11', status: 'active' },
      { category: 'pork',       itemName: '삼겹살',        quantity: '150g',   latitude: 37.5965, longitude: 127.0947, contact: 'kakao: pork2',    description: '냉동상태.',                   expirationDate: '2025-05-05', status: 'active' },
      // ── 추가 (주요 자취 밀집지역) ──
      { category: 'garlic',     itemName: '마늘',          quantity: '한 줌',  latitude: 37.5494, longitude: 126.9218, contact: '010-7777-9999',   description: '합정역 근처.',                expirationDate: '2025-04-15', status: 'active' },
      { category: 'broccoli',   itemName: '냉동 브로콜리', quantity: '한 줌',  latitude: 37.4882, longitude: 126.9241, contact: 'kakao: broc2',    description: '데쳐서 드세요.',              expirationDate: '2025-06-10', status: 'active' },
      { category: 'cucumber',   itemName: '오이',          quantity: '3개',    latitude: 37.5596, longitude: 127.0439, contact: '010-0000-1111',   description: '성수동 직거래.',              expirationDate: '2025-04-14', status: 'active' },
      { category: 'strawberry', itemName: '딸기',          quantity: '8개',    latitude: 37.5172, longitude: 127.0354, contact: 'kakao: bery3',    description: '서초 근처.',                  expirationDate: '2025-04-11', status: 'active' },
      { category: 'chicken',    itemName: '닭볶음탕용 닭', quantity: '300g',   latitude: 37.5448, longitude: 126.9707, contact: '010-1122-3344',   description: '손질된 거예요.',              expirationDate: '2025-04-12', status: 'active' },
      { category: 'fish',       itemName: '연어 조각',     quantity: '100g',   latitude: 37.5326, longitude: 126.9006, contact: 'kakao: salmon1',  description: '냉동.',                       expirationDate: '2025-04-30', status: 'active' },
      { category: 'soysauce',   itemName: '국간장',        quantity: '소분',   latitude: 37.6320, longitude: 127.0555, contact: '010-2233-4455',   description: '소분해드려요.',               expirationDate: null,         status: 'active' },
      { category: 'noodle',     itemName: '당면',          quantity: '50g',    latitude: 37.5059, longitude: 127.0538, contact: 'kakao: jap_ok',   description: '잡채 만들고 남은 것.',        expirationDate: null,         status: 'active' },
    ]);
  }

  async create(createFoodShareDto: CreateFoodShareDto) {
    const created = this.foodShareRepository.create({
      ...createFoodShareDto,
      description:    createFoodShareDto.description?.trim()    || null,
      expirationDate: createFoodShareDto.expirationDate?.trim() || null,
      status: 'active',
    });
    return this.foodShareRepository.save(created);
  }

  async findAll(query: QueryFoodShareDto) {
    const qb = this.foodShareRepository
      .createQueryBuilder('fs')
      .where('fs.status = :status', { status: 'active' });

    if (query.category) {
      qb.andWhere('fs.category = :category', { category: query.category });
    }

    if (query.keyword) {
      qb.andWhere('fs.itemName ILIKE :kw', { kw: `%${query.keyword}%` });
    }

    return qb.orderBy('fs.createdAt', 'DESC').getMany();
  }

  async findOne(id: number) {
    return this.foodShareRepository.findOneBy({ id });
  }

  async updateStatus(id: number, status: 'active' | 'done') {
    const share = await this.foodShareRepository.findOneBy({ id });
    if (!share) throw new NotFoundException(`FoodShare #${id} not found`);
    share.status = status;
    return this.foodShareRepository.save(share);
  }
}