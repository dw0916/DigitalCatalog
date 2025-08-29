// Fixed Catalog Data for Activbook
(function() {
  'use strict';
  
  // Hard-coded catalog content
  window.catalogContent = {
    pages: [
      {
        pageNumber: 1,
        type: 'cover',
        title: '액티부키 주식회사',
        subtitle: '농촌과 도시를 잇는 디지털 상생 커머스 플랫폼',
        content: {
          tagline: '고향사랑기부제 · 농촌관광 · 로컬푸드 유통',
          description: '3대 성장시장의 교차점에서 새로운 가치를 창출합니다',
          year: '2025'
        }
      },
      {
        pageNumber: 2,
        type: 'toc',
        title: '목차',
        sections: [
          { category: '기업 소개', items: ['CEO 메시지', '회사 개요', '미션·비전·핵심가치'] },
          { category: '사업 역량', items: ['시장 기회', '비즈니스 모델', '플라이휠 구조'] },
          { category: '핵심 서비스', items: ['놀고팜', '고향사랑기부제', '로컬푸드 유통'] },
          { category: '성과 및 투자', items: ['성과 지표', '매출 성장과 전망', '기술 혁신 전략', '파트너십 네트워크', '전문가 조직', '투자 포인트', '미래 로드맵', '연락처'] }
        ]
      },
      {
        pageNumber: 3,
        type: 'ceo',
        title: 'CEO 메시지',
        subtitle: '농촌과 도시의 새로운 상생 생태계를 만듭니다',
        content: {
          intro: '액티부키는 농촌과 도시의 경계를 허물고 새로운 상생의 경제를 만들어가는 디지털 혁신 기업입니다.',
          message: '디지털 기술로 농촌의 가치를 재발견하고, 도시와 농촌이 함께 성장하는 미래를 열어갑니다',
          details: '고향사랑기부제, 농촌관광, 로컬푸드 유통 등 3대 성장시장의 교차점에서 혁신 모델을 구현하며, 농촌 자원의 디지털화와 데이터 기반 경제를 통해 새로운 가능성을 현실로 만들고 있습니다.',
          ceo: '이동원',
          position: '액티부키 주식회사 대표이사'
        }
      },
      {
        pageNumber: 4,
        type: 'overview',
        title: '회사 개요',
        subtitle: '디지털 상생 커머스 플랫폼의 선도기업',
        stats: [
          { value: '3대', label: '핵심 사업 영역' },
          { value: '400+', label: '농가 네트워크' },
          { value: '3.8만', label: '누적 유저' }
        ],
        content: {
          intro: '액티부키는 파편화된 농촌 자원을 통합하고 도시와 농촌의 연결을 통해 경제적·사회적 가치를 창출하는 디지털 상생 커머스 플랫폼입니다.',
          business: '놀고팜(농촌관광 통합 플랫폼), 고향사랑기부제(행안부 공식 민간플랫폼), 로컬푸드 유통(프리미엄 농축산물 D2C) 등 3대 성장 시장의 교차점에서 혁신적인 비즈니스 모델을 구축하고 있습니다.',
          partnerships: 'NH농협, 농촌진흥청, 한국농어촌공사, 행정안전부 등 주요 공공기관 및 기업들과의 전략적 파트너십'
        }
      },
      {
        pageNumber: 5,
        type: 'values',
        title: '미션·비전·핵심가치',
        subtitle: '액티부키의 존재 이유와 지향점',
        content: {
          mission: {
            title: '미션 Mission',
            text: '대한민국 농산어촌의 기회와 도전을 해결하고, 파편화된 자원을 디지털 기술로 통합하여 새로운 경제적·사회적 가치를 창출합니다.'
          },
          vision: {
            title: '비전 Vision',
            text: '농촌과 도시를 연결하는 디지털 상생 커머스 플랫폼으로서 지속가능한 성장을 이끌어내고, 지역 소멸이라는 위기를 새로운 기회로 전환합니다.'
          },
          coreValues: [
            { title: '상생', description: '도시와 농촌이 함께 번영하는 경제 생태계 구축' },
            { title: '혁신', description: '디지털 기술로 전통적인 농촌 경제를 변화시키고 지속적인 개선' },
            { title: '지속가능', description: '환경, 사회, 경제적 측면에서 장기적인 성장과 균형' }
          ]
        }
      },
      {
        pageNumber: 6,
        type: 'market',
        title: '시장 기회',
        subtitle: '3대 성장시장의 교차점',
        markets: [
          { name: '고향사랑기부제', size: '879억원', growth: '↑ 35% 성장', potential: '일본 시장규모 9조원 대비 138배 성장 잠재력' },
          { name: '농촌관광', size: '5.2조원', growth: '↑ 연평균 12%', potential: '코로나 이후 로컬여행 수요 급증' },
          { name: '로컬푸드', size: '3.5조원', growth: '↑ 연평균 16%', potential: '프리미엄 농축산물 직거래 시장 성장' }
        ],
        highlight: '일본의 고향납세 민간 플랫폼 수수료 시장은 연간 9,000억원 규모로, 국내 시장이 성숙기에 도달할 경우 현재 대비 138배 성장 가능성'
      },
      {
        pageNumber: 7,
        type: 'business-model',
        title: '비즈니스 모델',
        subtitle: '통합 상생 수익 구조',
        models: [
          { 
            name: '고향사랑기부제',
            revenue: '기부 중개 수수료',
            description: '행안부 공식 민간 플랫폼으로서 기부금액의 일정 비율을 수수료로 수취'
          },
          {
            name: '놀고팜',
            revenue: '예약·결제 중개수수료',
            description: '전국 농촌 체험·숙박·액티비티 원스톱 예약 수수료 및 공공기관 협력 B2G 사업'
          },
          {
            name: '로컬푸드 유통',
            revenue: 'D2C 판매 마진',
            description: '프리미엄 농축산물 직거래 네트워크를 통한 마진 및 답례품 기반 커머스 확장'
          }
        ],
        synergy: '고향사랑기부 → 답례품 경험 → 놀고팜 이용 → 로컬푸드 구매 → 재기부의 선순환 구조'
      },
      {
        pageNumber: 8,
        type: 'flywheel',
        title: '플라이휠 구조',
        subtitle: '고객 LTV 극대화를 위한 비즈니스 선순환 구조',
        cycle: [
          '고향사랑기부제',
          '답례품 경험',
          '놀고팜 유입',
          '로컬푸드 구매',
          '충성고객화',
          '재기부/재구매'
        ],
        metrics: [
          { label: '고객 재방문율', value: '65%' },
          { label: '크로스셀링 전환율', value: '42%' },
          { label: '고객 LTV 증가', value: '3.4배' }
        ]
      },
      {
        pageNumber: 9,
        type: 'service',
        title: '놀고팜',
        subtitle: '농촌 관광 통합 플랫폼',
        description: '전국 농촌 체험·숙박·액티비티 원스톱 예약',
        stats: [
          { value: '38,437명', label: '누적 유저수' },
          { value: '400개', label: '입점 농가수' },
          { value: '12,000명', label: '7월 MAU' },
          { value: '600여개', label: '등록 콘텐츠' }
        ],
        features: [
          '올원뱅크 연동 - NH농협 올원뱅크 600만 회원 접근성 확보',
          '원스톱 예약·결제 - 체험, 숙박, 액티비티 통합 예약 시스템',
          '공공기관 협력 - 농촌진흥청, 한국농어촌공사 등과 전략적 파트너십',
          '수수료 기반 수익모델 - 안정적이고 지속 가능한 비즈니스 구조'
        ]
      },
      {
        pageNumber: 10,
        type: 'service',
        title: '고향사랑기부제',
        subtitle: '행안부 공식 민간플랫폼 독점적 시장 기회',
        description: '138배 성장 가능성의 초기 시장',
        marketSize: {
          korea2023: '650억원',
          korea2024: '879억원',
          growth: '+35%',
          japan: '9조원',
          potential: '138배 성장 가능성'
        },
        advantages: [
          '행정안전부 공식 민간플랫폼 파트너십',
          '일본 고향납세 모델 대비 9,000억원 수수료 시장 잠재력',
          '장기적 수수료 구조를 통한 안정적 수익 창출',
          '전국 지자체 네트워크 확보로 시장 선점 효과',
          'NH농협 600만 회원 접근 채널 확보'
        ]
      },
      {
        pageNumber: 11,
        type: 'service',
        title: '로컬푸드 유통',
        subtitle: '프리미엄 농축산물 Direct-to-Consumer',
        description: '농가와 소비자를 직접 연결하는 신뢰 네트워크',
        marketSize: '3.5조원',
        features: [
          {
            title: '농가 직거래 네트워크',
            description: '전국 400여개 농가와의 직거래 네트워크를 통해 중간 유통 마진 최소화'
          },
          {
            title: '답례품 기반 커머스',
            description: '고향사랑기부제 답례품 경험을 통한 재구매, 정기구독 전환률 증대'
          },
          {
            title: '차별화된 상품기획',
            description: '지역별 특색 있는 프리미엄 농축산물 및 테마형 기획상품 개발'
          }
        ]
      },
      {
        pageNumber: 12,
        type: 'performance',
        title: '성과 지표',
        subtitle: '성장하는 액티부키의 생태계',
        kpis: [
          { metric: '누적 유저', value: '38,437명', description: '디지털 플랫폼 참여자' },
          { metric: '입점 농가', value: '400개', description: '전국 농촌 파트너십' },
          { metric: '등록 콘텐츠', value: '600개', description: '다양한 체험·숙박·액티비티' },
          { metric: '7월 MAU', value: '12,000명', description: '활성 사용자 기반' },
          { metric: 'NH농협 회원', value: '600만명', description: '파트너십 접근 가능 회원' }
        ]
      },
      {
        pageNumber: 13,
        type: 'revenue',
        title: '매출 성장과 전망',
        subtitle: '연도별 매출 성장 추이',
        revenue: [
          { year: '2020', amount: '1.3억' },
          { year: '2022', amount: '14.0억' },
          { year: '2023', amount: '37.8억' },
          { year: '2026', amount: '100.9억', status: '예정' },
          { year: '2027', amount: '234.6억', status: '예상' }
        ],
        forecast2027: {
          total: '234.6억',
          breakdown: [
            { category: '식품', amount: '137.4억', percentage: '58.6%' },
            { category: '관광콘텐츠', amount: '48.6억', percentage: '20.7%' },
            { category: '고향사랑기부', amount: '37.4억', percentage: '15.9%' },
            { category: 'SW 등 기타', amount: '11.2억', percentage: '4.8%' }
          ]
        },
        growthRate: '연평균 57.8% 성장'
      },
      {
        pageNumber: 14,
        type: 'tech',
        title: '기술 혁신 전략',
        subtitle: '데이터 기반 플랫폼으로 미래를 선도합니다',
        technologies: [
          {
            name: 'AI 기반 추천 엔진',
            description: '사용자 행동 데이터를 활용한 지능형 추천 시스템으로 농촌 관광지와 로컬푸드 매칭 정확도 향상'
          },
          {
            name: '빅데이터 분석',
            description: '소비 패턴, 지역별 선호도 분석을 통한 맞춤형 상품 기획과 마케팅 최적화'
          },
          {
            name: '핀테크 & 결제 시스템',
            description: '지역화폐 연계 및 농촌 관광 통합 결제 시스템 구축으로 사용자 편의성 증대'
          },
          {
            name: '블록체인 기술',
            description: '농산물 생산이력 추적 및 거래 투명성 확보를 위한 블록체인 기반 인증 시스템'
          }
        ],
        roadmap: [
          '디지털 트윈 기술을 활용한 농촌 관광 경험 가상화',
          '디지털주민증 연계를 통한 통합 인증 및 지자체 서비스 원스톱 솔루션',
          'AI 기반 농산물 품질 예측 및 가격 최적화 모델 도입',
          '모바일 커머스 플랫폼 고도화 및 옴니채널 전략 구현'
        ]
      },
      {
        pageNumber: 15,
        type: 'partnership',
        title: '파트너십 네트워크',
        subtitle: '전략적 협력 파트너',
        partners: [
          { name: 'NH농협', description: '올원뱅크 600만 회원 네트워크 제휴' },
          { name: '행정안전부', description: '고향사랑기부제 공식 민간 플랫폼' },
          { name: '농촌진흥청', description: '농촌관광 콘텐츠 협력 파트너십' },
          { name: '한국농어촌공사', description: '농촌체험마을 네트워크 구축' },
          { name: '전국 지자체', description: '지역 특산품 및 관광자원 연계' },
          { name: '금융/결제 파트너', description: '핀테크 솔루션 및 결제 시스템 연동' }
        ],
        advantage: '600만 이상의 잠재 고객 접점과 전국 단위의 농가 네트워크'
      },
      {
        pageNumber: 16,
        type: 'team',
        title: '전문가 조직',
        subtitle: '산업 전문가로 구성된 경영진',
        executives: [
          { name: '이동원', position: '대표이사', background: 'IT기업 10년, 창업/관광/푸드테크 다수 수상' },
          { name: '이민근', position: '본부장', background: '푸드테크/마케팅/스타트업 전문가' },
          { name: '함두호', position: '개발이사', background: '미라콤, 삼성페이 책임 개발자' },
          { name: '이정협', position: '해외사업부', background: '서울대 박사, 동남아 시장 전문가' },
          { name: '송윤호', position: '고문', background: 'NHN한국사이버결제 전 대표이사' }
        ],
        expertise: [
          { category: '기술 전문성', items: ['핀테크 시스템', '클라우드 아키텍처', '모바일 결제', '데이터/AI 분석'] },
          { category: '비즈니스 전문성', items: ['스타트업 스케일업', '사업전략 수립', '파트너십 구축', '투자유치'] },
          { category: '산업 네트워크', items: ['공공기관 협력', '금융기관 제휴', '농축산업 파트너', '글로벌 네트워크'] }
        ]
      },
      {
        pageNumber: 17,
        type: 'investment',
        title: '투자 포인트 & 미래 로드맵',
        subtitle: '성장하는 시장의 핵심 플레이어',
        investmentPoints: [
          {
            title: '3대 성장시장 교차점의 최적 타이밍',
            description: '고향사랑기부제·농촌관광·로컬푸드 시장이 급격한 성장기에 진입한 상황에서 유일한 통합 플랫폼'
          },
          {
            title: '공공·민간 파트너십 강점',
            description: '행정안전부 공식 민간플랫폼, NH농협(600만 회원), 농촌진흥청, 농어촌공사 등 핵심 파트너십 구축'
          },
          {
            title: '플라이휠 효과로 고객 LTV 극대화',
            description: '기부→관광→로컬푸드→재기부로 이어지는 선순환 구조로 고객 생애가치 극대화'
          },
          {
            title: '검증된 경영진과 전문가 조직',
            description: 'IT, 푸드테크, 핀테크, 마케팅 등 각 분야 전문가로 구성된 경영진'
          }
        ],
        roadmap: [
          { year: '2025', plan: 'AI 기반 추천 시스템 고도화 및 데이터 경제 확장' },
          { year: '2026', plan: '지역화폐·핀테크·블록체인 연계 통합 결제 생태계 구축' },
          { year: '2027', plan: 'M&A 및 전략적 파트너십을 통한 사업 영역 확장 및 IPO 준비' }
        ]
      },
      {
        pageNumber: 18,
        type: 'contact',
        title: '연락처',
        subtitle: 'Contact Us',
        info: {
          address: '전북 전주시 완산구 바우배기2길 18 성호빌딩 2층',
          phone: '063-228-8599',
          email: 'cs@actibooky.com',
          ceo: {
            name: '이동원 대표',
            mobile: '010-9460-8599',
            email: 'dw@actibooky.com'
          },
          website: 'nolgofarm.com'
        }
      }
    ]
  };
  
  console.log('✅ Catalog data fixed and loaded:', window.catalogContent.pages.length, 'pages');
})();