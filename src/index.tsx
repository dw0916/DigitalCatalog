import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import uploadApp from './upload'

const app = new Hono()

// Enable CORS
app.use('/api/*', cors())

// Mount upload app
app.route('/', uploadApp)

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))
app.use('/assets/*', serveStatic({ root: './public' }))

// API endpoint for catalog data
app.get('/api/catalog', (c) => {
  return c.json({
    company: '액티부키',
    companyEn: 'Activbook',
    totalPages: 18,
    description: '농촌과 도시를 잇는 디지털 상생 커머스 플랫폼',
    services: ['놀고팜', '고향사랑기부제', '로컬푸드 유통']
  })
})

// API endpoint for PDF images
app.get('/api/pdf-images', (c) => {
  // Local images for Activbook catalog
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
      description: '데이터 기반 플랫폼으로 미래를 선도합니다'
    },
    {
      url: '/static/catalog-images/page-15.jpg',
      title: '파트너십 네트워크',
      description: '전략적 협력 파트너'
    },
    {
      url: '/static/catalog-images/page-16.jpg',
      title: '전문가 조직',
      description: '산업 전문가로 구성된 경영진'
    },
    {
      url: '/static/catalog-images/page-17.jpg',
      title: '투자 포인트 & 미래 로드맵',
      description: '성장하는 시장의 핵심 플레이어'
    },
    {
      url: '/static/catalog-images/page-18.jpg',
      title: '연락처',
      description: 'Contact Us'
    }
  ]

  return c.json({
    success: true,
    totalPages: catalogImages.length,
    images: catalogImages
  })
})

// Main flipbook application
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>액티부키 | 디지털 카탈로그</title>
        
        <!-- Favicon -->
        <link rel="icon" type="image/svg+xml" href="/static/favicon.svg">
        
        <!-- TailwindCSS -->
        <script src="https://cdn.tailwindcss.com"></script>
        
        <!-- Font Awesome -->
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        
        <!-- jQuery and Turn.js -->
        <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
        <script src="/static/turn.min.js"></script>
        
        <!-- Custom Styles -->
        <link href="/static/flipbook.css" rel="stylesheet">
        
        <style>
          /* Tailwind Config */
          :root {
            --activbook-blue: #1E3A8A;
            --activbook-green: #059669;
            --activbook-dark: #1e293b;
            --activbook-light: #f8fafc;
          }
          
          /* Loading Screen */
          .loading-screen {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, var(--activbook-blue) 0%, var(--activbook-green) 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            transition: opacity 0.5s ease;
          }
          
          .loading-content {
            text-align: center;
            color: white;
          }
          
          .loader {
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top: 3px solid white;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          /* Custom scrollbar */
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: var(--activbook-light);
          }
          
          ::-webkit-scrollbar-thumb {
            background: var(--activbook-blue);
            border-radius: 4px;
          }
        </style>
    </head>
    <body class="bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
        <!-- Loading Screen -->
        <div id="loadingScreen" class="loading-screen">
            <div class="loading-content">
                <div class="loader"></div>
                <h2 class="text-2xl font-bold mb-2">액티부키</h2>
                <p class="text-sm opacity-90">디지털 카탈로그를 불러오는 중...</p>
            </div>
        </div>
        
        <!-- Header Navigation -->
        <header id="header" class="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-lg z-50 transform -translate-y-full transition-transform duration-500">
            <div class="container mx-auto px-4 py-3">
                <div class="flex items-center justify-between">
                    <!-- Logo -->
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                            <span class="text-white font-bold text-xl">A</span>
                        </div>
                        <div>
                            <h1 class="text-xl font-bold text-gray-800">액티부키</h1>
                            <p class="text-xs text-gray-500">Digital Catalog 2024</p>
                        </div>
                    </div>
                    
                    <!-- Controls -->
                    <div class="flex items-center space-x-2 md:space-x-4">
                        <!-- Upload Button -->
                        <a href="/upload" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                            <i class="fas fa-upload mr-2"></i>
                            <span class="hidden md:inline">IR 자료 업로드</span>
                        </a>
                        
                        <!-- Page Navigation -->
                        <div class="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                            <button id="prevPage" class="p-1 hover:text-blue-600 transition-colors" title="이전 페이지">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <span class="mx-3 text-sm font-medium">
                                <input id="currentPageInput" type="number" min="1" max="18" value="1" class="w-12 text-center bg-transparent outline-none focus:bg-white focus:rounded px-1" />
                                <span class="text-gray-500"> / 18</span>
                            </span>
                            <button id="nextPage" class="p-1 hover:text-blue-600 transition-colors" title="다음 페이지">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                        
                        <!-- View Controls -->
                        <div class="flex items-center space-x-1 bg-gray-100 rounded-lg px-2 py-1">
                            <button id="zoomOut" class="p-2 hover:text-blue-600 transition-colors" title="축소">
                                <i class="fas fa-search-minus"></i>
                            </button>
                            <button id="zoomReset" class="p-2 hover:text-blue-600 transition-colors" title="원본 크기">
                                <i class="fas fa-compress"></i>
                            </button>
                            <button id="zoomIn" class="p-2 hover:text-blue-600 transition-colors" title="확대">
                                <i class="fas fa-search-plus"></i>
                            </button>
                        </div>
                        
                        <!-- Fullscreen -->
                        <button id="fullscreenBtn" class="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" title="전체화면">
                            <i class="fas fa-expand"></i>
                        </button>
                        
                        <!-- Mobile Menu -->
                        <button id="mobileMenuBtn" class="md:hidden p-2 text-gray-600">
                            <i class="fas fa-bars"></i>
                        </button>
                    </div>
                </div>
            </div>
        </header>
        
        <!-- Main Flipbook Container -->
        <main class="h-screen flex items-center justify-center p-4 pt-20">
            <div id="flipbookContainer" class="relative opacity-0 transition-opacity duration-1000">
                <!-- Shadow Effect -->
                <div class="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-full h-12 bg-black/10 blur-2xl rounded-full"></div>
                
                <!-- Flipbook -->
                <div id="flipbook" class="flipbook">
                    <!-- Pages will be dynamically loaded here -->
                </div>
                
                <!-- Touch Hints -->
                <div id="touchHints" class="absolute top-1/2 left-0 right-0 flex justify-between px-4 pointer-events-none opacity-0 transition-opacity">
                    <div class="text-white bg-black/50 rounded-full p-3 animate-pulse">
                        <i class="fas fa-chevron-left"></i>
                    </div>
                    <div class="text-white bg-black/50 rounded-full p-3 animate-pulse">
                        <i class="fas fa-chevron-right"></i>
                    </div>
                </div>
            </div>
        </main>
        
        <!-- Page Thumbnails (Desktop) -->
        <aside id="thumbnailPanel" class="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-lg transform translate-y-full transition-transform duration-500 z-40">
            <div class="container mx-auto px-4 py-4">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="font-semibold text-gray-700">페이지 미리보기</h3>
                    <button id="closeThumbnails" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div id="thumbnailGrid" class="grid grid-cols-10 gap-2 max-h-32 overflow-x-auto">
                    <!-- Thumbnails will be generated here -->
                </div>
            </div>
        </aside>
        
        <!-- Mobile Menu -->
        <div id="mobileMenu" class="fixed inset-0 bg-black/50 z-50 hidden">
            <div class="absolute right-0 top-0 h-full w-64 bg-white shadow-xl">
                <div class="p-4 border-b">
                    <div class="flex items-center justify-between">
                        <h3 class="font-semibold">메뉴</h3>
                        <button id="closeMobileMenu" class="text-gray-500">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <nav class="p-4">
                    <button id="showThumbnailsMobile" class="w-full text-left py-3 px-4 hover:bg-gray-100 rounded-lg mb-2">
                        <i class="fas fa-th mr-3"></i>페이지 미리보기
                    </button>
                    <button id="shareBtn" class="w-full text-left py-3 px-4 hover:bg-gray-100 rounded-lg mb-2">
                        <i class="fas fa-share-alt mr-3"></i>공유하기
                    </button>
                    <button id="downloadBtn" class="w-full text-left py-3 px-4 hover:bg-gray-100 rounded-lg mb-2">
                        <i class="fas fa-download mr-3"></i>PDF 다운로드
                    </button>
                    <button id="helpBtn" class="w-full text-left py-3 px-4 hover:bg-gray-100 rounded-lg">
                        <i class="fas fa-question-circle mr-3"></i>도움말
                    </button>
                </nav>
            </div>
        </div>
        
        <!-- Help Modal -->
        <div id="helpModal" class="fixed inset-0 bg-black/50 z-50 hidden items-center justify-center">
            <div class="bg-white rounded-lg shadow-xl max-w-md mx-4 p-6">
                <h3 class="text-xl font-bold mb-4">사용 방법</h3>
                <div class="space-y-3 text-sm">
                    <div class="flex items-start">
                        <i class="fas fa-mouse-pointer mt-1 mr-3 text-blue-600"></i>
                        <div>
                            <strong>페이지 넘기기:</strong> 페이지 모서리를 클릭하거나 드래그하세요
                        </div>
                    </div>
                    <div class="flex items-start">
                        <i class="fas fa-hand-pointer mt-1 mr-3 text-blue-600"></i>
                        <div>
                            <strong>모바일:</strong> 좌우로 스와이프하여 페이지를 넘기세요
                        </div>
                    </div>
                    <div class="flex items-start">
                        <i class="fas fa-keyboard mt-1 mr-3 text-blue-600"></i>
                        <div>
                            <strong>키보드:</strong> 화살표 키로 페이지 이동이 가능합니다
                        </div>
                    </div>
                </div>
                <button id="closeHelp" class="mt-6 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    확인
                </button>
            </div>
        </div>
        
        <!-- Main Application Scripts -->
        <script src="/static/image-flipbook-v2.js"></script>
    </body>
    </html>
  `)
})



export default app