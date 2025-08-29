import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import uploadApi from './upload-api'
import uploadUI from './upload-ui'
import pdfProcessor from './pdf-processor'
import auth, { authMiddleware } from './auth'

const app = new Hono()

// Enable CORS
app.use('/api/*', cors())

// Mount components
app.route('/', uploadApi)
app.route('/', pdfProcessor)
app.route('/', auth)

// Protected admin route
app.use('/admin', authMiddleware)
app.route('/', uploadUI)

// Serve static files - CRITICAL for Cloudflare Pages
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

// Admin upload page
app.get('/admin/upload', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>액티부키 | 관리자 업로드</title>
    
    <!-- TailwindCSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Font Awesome -->
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    
    <style>
        .drop-zone {
            border: 3px dashed #cbd5e1;
            transition: all 0.3s ease;
        }
        
        .drop-zone.dragover {
            border-color: #3b82f6;
            background: #eff6ff;
        }
    </style>
</head>
<body class="bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 min-h-screen">
    <div class="container mx-auto px-4 py-8 max-w-4xl">
        <!-- Header -->
        <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div class="flex items-center justify-between">
                <div>
                    <h1 class="text-2xl font-bold text-gray-800">
                        <i class="fas fa-cloud-upload-alt mr-2"></i>
                        카탈로그 업로드
                    </h1>
                    <p class="text-sm text-gray-500">PDF 파일을 업로드하여 플립북을 업데이트하세요</p>
                </div>
                <a href="/" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <i class="fas fa-book mr-2"></i>플립북 보기
                </a>
            </div>
        </div>

        <!-- Upload Area -->
        <div class="bg-white rounded-xl shadow-lg p-8">
            <div class="drop-zone rounded-xl p-12 text-center">
                <i class="fas fa-file-pdf text-6xl text-gray-400 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-700 mb-2">PDF 파일 업로드</h3>
                <p class="text-gray-500 mb-4">파일을 드래그하거나 클릭하여 선택하세요</p>
                <input type="file" id="file-input" class="hidden" accept="application/pdf">
                <button onclick="document.getElementById('file-input').click()" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <i class="fas fa-upload mr-2"></i>파일 선택
                </button>
            </div>
            
            <div class="mt-6 p-4 bg-yellow-50 rounded-lg">
                <p class="text-sm text-yellow-800">
                    <i class="fas fa-info-circle mr-2"></i>
                    <strong>참고:</strong> 현재는 데모 버전으로 실제 업로드 기능은 비활성화되어 있습니다.
                    Cloudflare Workers는 파일 시스템 접근이 제한되어 있어 R2 또는 외부 스토리지 연동이 필요합니다.
                </p>
            </div>
        </div>
    </div>
</body>
</html>`)
})

// Main flipbook page with language support
app.get('/', async (c) => {
  const { CATALOG_DB } = c.env
  const lang = c.req.query('lang') || 'ko'
  
  // Try to get catalog from database
  let catalogPages = []
  let totalPages = 18
  
  if (CATALOG_DB) {
    try {
      // Get the latest active catalog for the selected language
      const catalog = await CATALOG_DB.prepare(`
        SELECT * FROM catalogs 
        WHERE language = ? AND status = 'active' 
        ORDER BY upload_date DESC 
        LIMIT 1
      `).bind(lang).first()
      
      if (catalog) {
        // Get pages for this catalog
        const pages = await CATALOG_DB.prepare(`
          SELECT * FROM catalog_pages 
          WHERE catalog_id = ? 
          ORDER BY page_number
        `).bind(catalog.id).all()
        
        if (pages.results && pages.results.length > 0) {
          catalogPages = pages.results
          totalPages = pages.results.length
        }
      }
    } catch (error) {
      console.error('Database error:', error)
    }
  }
  
  // Default to static images if no database content
  if (catalogPages.length === 0) {
    for (let i = 1; i <= 18; i++) {
      catalogPages.push({
        page_number: i,
        image_url: `/static/catalog-images/page-${String(i).padStart(2, '0')}.jpg`
      })
    }
  }
  
  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>액티부키 | 디지털 카탈로그</title>
    
    <!-- TailwindCSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Font Awesome -->
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    
    <!-- jQuery -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    
    <!-- Turn.js CDN -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/turn.js/3/turn.min.js"></script>
    
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;600;700&display=swap');
        
        /* Language switcher styles */
        .lang-switcher {
            position: fixed;
            top: 30px;
            right: 100px;
            z-index: 1000;
            display: flex;
            background: white;
            border-radius: 25px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        
        .lang-btn {
            padding: 10px 20px;
            border: none;
            background: white;
            color: #667eea;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .lang-btn.active {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        
        .lang-btn:hover:not(.active) {
            background: #f0f0f0;
        }
        
        body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            font-family: 'Noto Sans KR', sans-serif;
            overflow-x: hidden;
            min-height: 100vh;
        }
        
        #flipbook {
            margin: 0 auto;
            box-shadow: 0 30px 60px rgba(0,0,0,0.5);
        }
        
        #flipbook .page {
            background: white;
            background-size: contain;
            background-position: center;
            background-repeat: no-repeat;
            border: 1px solid #ddd;
        }
        
        #flipbook .hard {
            background-color: #1e3a8a !important;
            background-size: cover !important;
        }
        
        #flipbook .even {
            border-left: 1px solid #ccc;
        }
        
        .flipbook-container {
            position: relative;
            width: 100%;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .controls {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            padding: 15px 25px;
            border-radius: 50px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 20px;
            z-index: 1000;
        }
        
        .controls button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
        }
        
        .controls button:hover {
            transform: scale(1.1);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }
        
        .page-info {
            font-weight: 600;
            color: #333;
            min-width: 100px;
            text-align: center;
        }
        
        .zoom-controls {
            position: fixed;
            top: 30px;
            right: 30px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            padding: 10px;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
            gap: 10px;
            z-index: 1000;
        }
        
        .zoom-controls button,
        .fullscreen-btn {
            background: white;
            color: #667eea;
            border: 2px solid #667eea;
            width: 40px;
            height: 40px;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
        }
        
        .zoom-controls button:hover,
        .fullscreen-btn:hover {
            background: #667eea;
            color: white;
        }
        
        .fullscreen-btn {
            position: fixed;
            top: 30px;
            left: 30px;
            z-index: 1000;
        }
        
        /* Hide admin button */
        .admin-only {
            display: none !important;
        }
        
        /* Loading spinner */
        .loading {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            color: white;
            z-index: 2000;
        }
        
        .spinner {
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top: 4px solid white;
            width: 60px;
            height: 60px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
            .controls {
                bottom: 15px;
                padding: 8px 15px;
                gap: 10px;
            }
            
            .controls button {
                width: 35px;
                height: 35px;
                font-size: 14px;
            }
            
            .page-info {
                font-size: 12px;
                min-width: 70px;
            }
            
            .zoom-controls {
                top: auto;
                bottom: 80px;
                right: 15px;
                padding: 5px;
            }
            
            .zoom-controls button {
                width: 35px;
                height: 35px;
                font-size: 16px;
            }
            
            .fullscreen-btn {
                top: 20px;
                left: 20px;
            }
            
            .lang-switcher {
                top: 20px;
                right: 15px;
                transform: scale(0.85);
            }
            
            #flipbook {
                touch-action: none;
            }
            
            .flipbook-container {
                padding: 10px;
            }
        }
    </style>
</head>
<body>
    <!-- Loading Screen -->
    <div id="loading" class="loading">
        <div class="spinner"></div>
        <h2 class="text-2xl font-bold">카탈로그를 불러오는 중...</h2>
    </div>

    <!-- Language Switcher -->
    <div class="lang-switcher">
        <button class="lang-btn ${lang === 'ko' ? 'active' : ''}" onclick="switchLanguage('ko')">
            <i class="fas fa-flag mr-2"></i>한국어
        </button>
        <button class="lang-btn ${lang === 'en' ? 'active' : ''}" onclick="switchLanguage('en')">
            <i class="fas fa-flag-usa mr-2"></i>English
        </button>
    </div>
    
    <!-- Fullscreen Button -->
    <button class="fullscreen-btn" onclick="toggleFullscreen()">
        <i class="fas fa-expand" id="fullscreen-icon"></i>
    </button>

    <!-- Zoom Controls -->
    <div class="zoom-controls">
        <button onclick="zoomIn()" title="확대">
            <i class="fas fa-search-plus"></i>
        </button>
        <button onclick="zoomOut()" title="축소">
            <i class="fas fa-search-minus"></i>
        </button>
        <button onclick="resetZoom()" title="원본 크기">
            <i class="fas fa-compress"></i>
        </button>
        <button onclick="togglePageMode()" title="페이지 모드 전환" style="margin-top: 10px;">
            <i class="fas fa-columns" id="pageModeIcon"></i>
        </button>
    </div>

    <!-- Admin Upload Button (Hidden) -->
    <a href="/admin/upload" class="admin-only" style="position: fixed; top: 30px; left: 100px; background: #ef4444; color: white; padding: 10px 20px; border-radius: 10px; text-decoration: none; z-index: 1000;">
        <i class="fas fa-upload mr-2"></i>IR 자료 업로드
    </a>

    <!-- Flipbook Container -->
    <div class="flipbook-container">
        <div id="flipbook">
            <!-- Pages will be loaded dynamically -->
        </div>
    </div>

    <!-- Navigation Controls -->
    <div class="controls">
        <button onclick="previousPage()" title="이전 페이지">
            <i class="fas fa-chevron-left"></i>
        </button>
        
        <div class="page-info">
            <span id="current-page">1</span> / <span id="total-pages">18</span>
        </div>
        
        <button onclick="nextPage()" title="다음 페이지">
            <i class="fas fa-chevron-right"></i>
        </button>
        
        <button onclick="firstPage()" title="첫 페이지">
            <i class="fas fa-step-backward"></i>
        </button>
        
        <button onclick="lastPage()" title="마지막 페이지">
            <i class="fas fa-step-forward"></i>
        </button>
    </div>

    <script>
        let currentZoom = 1;
        const totalPages = ${totalPages};
        const currentLang = '${lang}';
        let flipbook;
        let imagesLoaded = 0;
        let isMobile = false;
        let displayMode = 'double';
        
        // Catalog pages data from server
        const catalogPages = ${JSON.stringify(catalogPages)};
        
        // Preload images with progress tracking
        function preloadImages(callback) {
            const imagePromises = [];
            
            catalogPages.forEach((page, index) => {
                const imagePath = page.image_url;
                
                const promise = new Promise((resolve, reject) => {
                    const img = new Image();
                    img.onload = () => {
                        imagesLoaded++;
                        updateLoadingProgress();
                        resolve();
                    };
                    img.onerror = () => {
                        console.error('Failed to load:', imagePath);
                        // Fallback to default image if available
                        const pageNum = String(index + 1).padStart(2, '0');
                        img.src = '/static/catalog-images/page-' + pageNum + '.jpg';
                        img.onload = () => {
                            imagesLoaded++;
                            updateLoadingProgress();
                            resolve();
                        };
                        img.onerror = () => resolve();
                    };
                    img.src = imagePath;
                });
                
                imagePromises.push(promise);
            });
            
            Promise.all(imagePromises).then(callback);
        }
        
        function updateLoadingProgress() {
            const percent = Math.round((imagesLoaded / totalPages) * 100);
            $('#loading h2').text('카탈로그를 불러오는 중... ' + percent + '%');
        }
        
        // Detect mobile device
        function detectMobile() {
            return window.innerWidth <= 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        }
        
        // Initialize flipbook
        function initFlipbook() {
            // Check if mobile
            isMobile = detectMobile();
            if (isMobile) {
                displayMode = 'single';
            }
            // Add pages to flipbook using catalog data
            catalogPages.forEach((page, index) => {
                const pageNum = index + 1;
                const imagePath = page.image_url;
                const pageClass = (pageNum === 1 || pageNum === totalPages) ? 'hard' : '';
                
                $('#flipbook').append(
                    '<div class="page ' + pageClass + '" ' +
                    'style="background-image: url(\\'' + imagePath + '\\')"></div>'
                );
            });
            
            // Initialize Turn.js
            flipbook = $('#flipbook').turn({
                width: isMobile ? window.innerWidth - 20 : 900,
                height: isMobile ? window.innerHeight - 150 : 600,
                autoCenter: true,
                display: displayMode,
                acceleration: true,
                elevation: 50,
                gradients: true,
                duration: 1000,
                pages: totalPages,
                when: {
                    turning: function(e, page, pageObject) {
                        updatePageInfo(page);
                    },
                    turned: function(e, page) {
                        updatePageInfo(page);
                    }
                }
            });
            
            // Hide loading screen
            $('#loading').fadeOut(500);
            
            // Responsive sizing
            resizeFlipbook();
            $(window).resize(resizeFlipbook);
        }
        
        // Resize flipbook based on window size
        function resizeFlipbook() {
            const width = $(window).width();
            const height = $(window).height();
            
            // Check if device changed
            const wasMobile = isMobile;
            isMobile = detectMobile();
            
            // Update display mode if device type changed
            if (wasMobile !== isMobile) {
                displayMode = isMobile ? 'single' : 'double';
                $('#flipbook').turn('display', displayMode);
            }
            
            let bookWidth, bookHeight;
            if (isMobile) {
                bookWidth = Math.min(width - 20, 500);
                bookHeight = Math.min(height - 150, bookWidth * 1.4);
            } else {
                bookWidth = Math.min(900, width - 40);
                bookHeight = Math.min(600, height - 200);
            }
            
            $('#flipbook').turn('size', bookWidth, bookHeight);
        }
        
        // Navigation functions
        function nextPage() {
            $('#flipbook').turn('next');
        }
        
        function previousPage() {
            $('#flipbook').turn('previous');
        }
        
        function firstPage() {
            $('#flipbook').turn('page', 1);
        }
        
        function lastPage() {
            $('#flipbook').turn('page', totalPages);
        }
        
        function updatePageInfo(page) {
            $('#current-page').text(page || 1);
        }
        
        // Zoom functions
        function zoomIn() {
            currentZoom = Math.min(currentZoom + 0.2, 3);
            $('#flipbook').css('transform', 'scale(' + currentZoom + ')');
        }
        
        function zoomOut() {
            currentZoom = Math.max(currentZoom - 0.2, 0.5);
            $('#flipbook').css('transform', 'scale(' + currentZoom + ')');
        }
        
        function resetZoom() {
            currentZoom = 1;
            $('#flipbook').css('transform', 'scale(1)');
        }
        
        // Toggle between single and double page mode
        function togglePageMode() {
            displayMode = displayMode === 'double' ? 'single' : 'double';
            $('#flipbook').turn('display', displayMode);
            
            // Update icon
            if (displayMode === 'single') {
                $('#pageModeIcon').removeClass('fa-columns').addClass('fa-file');
            } else {
                $('#pageModeIcon').removeClass('fa-file').addClass('fa-columns');
            }
            
            // Resize to fit new mode
            resizeFlipbook();
        }
        
        // Fullscreen function
        function toggleFullscreen() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().then(() => {
                    $('#fullscreen-icon').removeClass('fa-expand').addClass('fa-compress');
                });
            } else {
                document.exitFullscreen().then(() => {
                    $('#fullscreen-icon').removeClass('fa-compress').addClass('fa-expand');
                });
            }
        }
        
        // Keyboard navigation
        $(document).keydown(function(e) {
            switch(e.keyCode) {
                case 37: // Left arrow
                    previousPage();
                    break;
                case 39: // Right arrow
                    nextPage();
                    break;
                case 36: // Home
                    firstPage();
                    break;
                case 35: // End
                    lastPage();
                    break;
                case 107: // Plus
                case 187: // Plus
                    zoomIn();
                    break;
                case 109: // Minus
                case 189: // Minus
                    zoomOut();
                    break;
                case 48: // 0
                case 96: // Numpad 0
                    resetZoom();
                    break;
                case 70: // F key
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        toggleFullscreen();
                    }
                    break;
            }
        });
        
        // Language switcher
        function switchLanguage(lang) {
            window.location.href = '/?lang=' + lang;
        }
        
        // Touch/swipe support for mobile
        let touchStartX = 0;
        let touchEndX = 0;
        let touchStartY = 0;
        let touchEndY = 0;
        
        // Add touch support to flipbook container
        $('#flipbook').on('touchstart', function(e) {
            touchStartX = e.originalEvent.changedTouches[0].screenX;
            touchStartY = e.originalEvent.changedTouches[0].screenY;
        });
        
        $('#flipbook').on('touchend', function(e) {
            touchEndX = e.originalEvent.changedTouches[0].screenX;
            touchEndY = e.originalEvent.changedTouches[0].screenY;
            handleSwipe();
        });
        
        function handleSwipe() {
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            // Only handle horizontal swipes
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (diffX < -50) {
                    $('#flipbook').turn('next'); // Swipe left - next page
                }
                if (diffX > 50) {
                    $('#flipbook').turn('previous'); // Swipe right - previous page
                }
            }
        }
        
        // Mouse drag support
        let isDragging = false;
        let dragStartX = 0;
        
        $('#flipbook').on('mousedown', function(e) {
            isDragging = true;
            dragStartX = e.pageX;
        });
        
        $(document).on('mouseup', function(e) {
            if (isDragging) {
                const dragEndX = e.pageX;
                const diffX = dragEndX - dragStartX;
                
                if (Math.abs(diffX) > 100) {
                    if (diffX < 0) {
                        $('#flipbook').turn('next');
                    } else {
                        $('#flipbook').turn('previous');
                    }
                }
                isDragging = false;
            }
        });
        
        $(document).on('mousemove', function(e) {
            if (isDragging) {
                e.preventDefault();
            }
        });
        
        // Pinch to zoom support for mobile
        let pinchStartDistance = 0;
        let lastTouchTime = 0;
        
        function initMobileGestures() {
            const flipbookEl = document.getElementById('flipbook');
            if (!flipbookEl) return;
            
            let touches = [];
            
            // Pinch to zoom
            flipbookEl.addEventListener('touchstart', function(e) {
                touches = e.touches;
                if (touches.length === 2) {
                    e.preventDefault();
                    const dx = touches[0].clientX - touches[1].clientX;
                    const dy = touches[0].clientY - touches[1].clientY;
                    pinchStartDistance = Math.sqrt(dx * dx + dy * dy);
                }
            }, { passive: false });
            
            flipbookEl.addEventListener('touchmove', function(e) {
                if (e.touches.length === 2) {
                    e.preventDefault();
                    const dx = e.touches[0].clientX - e.touches[1].clientX;
                    const dy = e.touches[0].clientY - e.touches[1].clientY;
                    const currentDistance = Math.sqrt(dx * dx + dy * dy);
                    const scale = currentDistance / pinchStartDistance;
                    const newZoom = Math.max(0.5, Math.min(3, currentZoom * scale));
                    $('#flipbook').css('transform', 'scale(' + newZoom + ')');
                }
            }, { passive: false });
            
            flipbookEl.addEventListener('touchend', function(e) {
                if (touches.length === 2) {
                    // Update current zoom level
                    const transform = $('#flipbook').css('transform');
                    if (transform && transform !== 'none') {
                        const matrix = transform.match(/matrix.*\((.+)\)/);
                        if (matrix) {
                            const values = matrix[1].split(', ');
                            currentZoom = parseFloat(values[0]);
                        }
                    }
                }
                touches = [];
                
                // Double tap to zoom
                const currentTime = new Date().getTime();
                const tapLength = currentTime - lastTouchTime;
                if (tapLength < 300 && tapLength > 0) {
                    e.preventDefault();
                    if (currentZoom === 1) {
                        currentZoom = 2;
                    } else {
                        currentZoom = 1;
                    }
                    $('#flipbook').css('transform', 'scale(' + currentZoom + ')');
                }
                lastTouchTime = currentTime;
            });
        }
        
        // Mouse wheel zoom
        $('#flipbook').on('wheel', function(e) {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const delta = e.originalEvent.deltaY;
                if (delta < 0) {
                    currentZoom = Math.min(currentZoom + 0.1, 3);
                } else {
                    currentZoom = Math.max(currentZoom - 0.1, 0.5);
                }
                $('#flipbook').css('transform', 'scale(' + currentZoom + ')');
            }
        });
        
        // Initialize when document is ready
        $(document).ready(function() {
            $('#total-pages').text(totalPages);
            
            // Preload images then initialize flipbook
            preloadImages(function() {
                setTimeout(function() {
                    initFlipbook();
                    // Initialize mobile gestures after flipbook is ready
                    if (detectMobile()) {
                        initMobileGestures();
                    }
                }, 500);
            });
        });
    </script>
</body>
</html>`)
})

export default app