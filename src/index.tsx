import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

const app = new Hono()

// Enable CORS
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))
app.use('/assets/*', serveStatic({ root: './public' }))

// API endpoint for catalog data
app.get('/api/catalog', (c) => {
  return c.json({
    company: 'Activbook',
    totalPages: 20,
    pages: generateCatalogPages()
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
        
        <!-- Turn.js and jQuery -->
        <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/turn.js/4.1.0/turn.min.js"></script>
        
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
                        <!-- Page Navigation -->
                        <div class="flex items-center bg-gray-100 rounded-lg px-3 py-2">
                            <button id="prevPage" class="p-1 hover:text-blue-600 transition-colors" title="이전 페이지">
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <span class="mx-3 text-sm font-medium">
                                <input id="currentPageInput" type="number" min="1" max="20" value="1" class="w-12 text-center bg-transparent outline-none focus:bg-white focus:rounded px-1" />
                                <span class="text-gray-500"> / 20</span>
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
        
        <!-- Main Application Script -->
        <script src="/static/flipbook.js"></script>
    </body>
    </html>
  `)
})

// Generate catalog pages data
function generateCatalogPages() {
  const pages = []
  const sections = [
    { title: '표지', content: 'Activbook Digital Solutions', pageCount: 1 },
    { title: '회사 소개', content: '혁신적인 디지털 솔루션 기업', pageCount: 3 },
    { title: '핵심 가치', content: '고객 중심, 혁신, 협력', pageCount: 2 },
    { title: '서비스', content: '디지털 트랜스포메이션 서비스', pageCount: 4 },
    { title: '제품 포트폴리오', content: 'SaaS 솔루션 및 플랫폼', pageCount: 4 },
    { title: '성공 사례', content: '고객 성공 스토리', pageCount: 3 },
    { title: '파트너십', content: '글로벌 파트너 네트워크', pageCount: 2 },
    { title: '연락처', content: '함께 성장하는 파트너', pageCount: 1 }
  ]
  
  let pageNumber = 1
  sections.forEach(section => {
    for (let i = 0; i < section.pageCount; i++) {
      pages.push({
        pageNumber,
        section: section.title,
        title: section.title + (section.pageCount > 1 ? ` ${i + 1}` : ''),
        content: section.content,
        imageUrl: `/assets/pages/page-${pageNumber}.jpg`
      })
      pageNumber++
    }
  })
  
  return pages
}

export default app