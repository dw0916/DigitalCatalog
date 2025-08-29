import { Hono } from 'hono'
import { cors } from 'hono/cors'
import multilangApp from './multilang'
import enhancedFlipbookApp from './enhanced-flipbook'
import imageApiApp from './image-api'

const app = new Hono()

// Enable CORS
app.use('/api/*', cors())

// Mount enhanced flipbook as main page
app.route('/', enhancedFlipbookApp)

// Mount multilanguage management
app.route('/', multilangApp)

// Mount image API
app.route('/', imageApiApp)

// Development: Serve static files directly from file system
// Note: In production, these would be served by Cloudflare CDN
app.get('/static/*', async (c) => {
  const path = c.req.path
  
  // For development, we'll return a redirect to the file
  // In production, Cloudflare Pages will handle this automatically
  return c.body('Static file serving is handled by the development server', 404)
})

// Enhanced API endpoint for catalog data with language support
app.get('/api/catalog', (c) => {
  const lang = c.req.query('lang') || 'ko'
  
  const catalogs = {
    ko: {
      company: '액티부키',
      companyEn: 'Activbook',
      totalPages: 18,
      description: '농촌과 도시를 잇는 디지털 상생 커머스 플랫폼',
      services: ['놀고팜', '고향사랑기부제', '로컬푸드 유통']
    },
    en: {
      company: 'Activbook',
      companyEn: 'Activbook',
      totalPages: 0,
      description: 'Digital commerce platform connecting rural and urban areas',
      services: ['Nolgofarm', 'Hometown Love Donation', 'Local Food Distribution']
    }
  }
  
  return c.json(catalogs[lang as keyof typeof catalogs] || catalogs.ko)
})

// API endpoint for PDF images with language support
app.get('/api/pdf-images', (c) => {
  const lang = c.req.query('lang') || 'ko'
  
  if (lang === 'en') {
    // Return English catalog if available
    return c.json([])
  }
  
  // Korean catalog images
  const catalogImages = [
    {
      url: '/static/catalog-images/page-01.jpg',
      title: '표지',
      description: '액티부키 주식회사 - 농촌과 도시를 잇는 디지털 상생 커머스 플랫폼'
    },
    {
      url: '/static/catalog-images/page-02.jpg',
      title: '목차',
      description: 'Contents'
    },
    {
      url: '/static/catalog-images/page-03.jpg',
      title: 'CEO 메시지',
      description: '농촌과 도시의 새로운 상생 생태계를 만듭니다'
    },
    {
      url: '/static/catalog-images/page-04.jpg',
      title: '회사 개요',
      description: '디지털 상생 커머스 플랫폼의 선도기업'
    },
    {
      url: '/static/catalog-images/page-05.jpg',
      title: '미션·비전·핵심가치',
      description: '기업 철학과 핵심 가치'
    },
    {
      url: '/static/catalog-images/page-06.jpg',
      title: '시장 기회',
      description: '3대 성장시장의 교차점'
    },
    {
      url: '/static/catalog-images/page-07.jpg',
      title: '비즈니스 모델',
      description: '3대 핵심 사업 수익 모델'
    },
    {
      url: '/static/catalog-images/page-08.jpg',
      title: '플라이휠 구조',
      description: '고객 LTV 극대화를 위한 비즈니스 선순환 구조'
    },
    {
      url: '/static/catalog-images/page-09.jpg',
      title: '놀고팜',
      description: '농촌 관광 통합 플랫폼'
    },
    {
      url: '/static/catalog-images/page-10.jpg',
      title: '고향사랑기부제',
      description: '행안부 공식 민간플랫폼 독점적 시장 기회'
    },
    {
      url: '/static/catalog-images/page-11.jpg',
      title: '로컬푸드 유통',
      description: '프리미엄 농축산물 Direct-to-Consumer'
    },
    {
      url: '/static/catalog-images/page-12.jpg',
      title: '성과 지표',
      description: '핵심 성과 지표'
    },
    {
      url: '/static/catalog-images/page-13.jpg',
      title: '매출 성장과 전망',
      description: '연도별 매출 성장 추이'
    },
    {
      url: '/static/catalog-images/page-14.jpg',
      title: '기술 혁신 전략',
      description: 'AI 데이터 플랫폼 기반 혁신'
    },
    {
      url: '/static/catalog-images/page-15.jpg',
      title: '파트너십',
      description: 'NH농협 600만 회원 네트워크 접근성'
    },
    {
      url: '/static/catalog-images/page-16.jpg',
      title: '전문가 조직',
      description: '액티부키 경영진 및 자문단'
    },
    {
      url: '/static/catalog-images/page-17.jpg',
      title: '투자 포인트',
      description: '왜 액티부키에 투자해야 하는가?'
    },
    {
      url: '/static/catalog-images/page-18.jpg',
      title: '연락처',
      description: 'Contact Information'
    }
  ]
  
  return c.json(catalogImages)
})

export default app