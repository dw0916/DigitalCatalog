import { Hono } from 'hono'

const enhancedFlipbookApp = new Hono()

// Enhanced flipbook page with all controls enabled
enhancedFlipbookApp.get('/', (c) => {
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
        
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap');
          
          body {
            font-family: 'Noto Sans KR', sans-serif;
            overflow-x: hidden;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          
          #flipbook-container {
            perspective: 2000px;
            transition: transform 0.3s ease;
            transform-origin: center center;
          }
          
          #flipbook {
            margin: 0 auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          }
          
          #flipbook .page {
            background: white;
            border: 1px solid #ddd;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            position: relative;
          }
          
          #flipbook .hard {
            background: #1e3a8a !important;
            box-shadow: inset 0 0 30px rgba(0,0,0,0.2);
          }
          
          #flipbook .even {
            background-image: linear-gradient(to right, rgba(0,0,0,0.05) 0%, transparent 10%);
          }
          
          #flipbook .odd {
            background-image: linear-gradient(to left, rgba(0,0,0,0.05) 0%, transparent 10%);
          }
          
          .page-content {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          
          .page-content img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }
          
          /* Zoom styles */
          .zoomed-in {
            transform: scale(1.5);
            cursor: zoom-out;
          }
          
          .zoomed-out {
            transform: scale(1);
            cursor: zoom-in;
          }
          
          /* Fullscreen styles */
          #flipbook-wrapper:fullscreen {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          #flipbook-wrapper:-webkit-full-screen {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          /* Control panel styles */
          .control-panel {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
          }
          
          .control-btn {
            transition: all 0.2s ease;
            position: relative;
            overflow: hidden;
          }
          
          .control-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
          }
          
          .control-btn:active {
            transform: translateY(0);
          }
          
          /* Language switcher */
          .lang-switcher {
            position: absolute;
            top: 20px;
            right: 20px;
            z-index: 100;
          }
          
          /* Loading overlay */
          .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
          }
          
          /* Touch indicator */
          .touch-indicator {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            animation: bounce 2s infinite;
            z-index: 10;
          }
          
          @keyframes bounce {
            0%, 100% { transform: translateX(-50%) translateY(0); }
            50% { transform: translateX(-50%) translateY(-10px); }
          }
          
          /* Hide upload button for non-admin */
          .admin-only {
            display: none !important;
          }
        </style>
    </head>
    <body class="bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 min-h-screen">
        <!-- Loading Overlay -->
        <div id="loading" class="loading-overlay">
            <div class="text-center">
                <i class="fas fa-spinner fa-spin text-white text-5xl mb-4"></i>
                <p class="text-white text-xl">카탈로그 로딩 중...</p>
            </div>
        </div>
        
        <!-- Language Switcher -->
        <div class="lang-switcher">
            <select id="language-select" class="px-4 py-2 rounded-lg bg-white shadow-lg">
                <option value="ko">🇰🇷 한국어</option>
                <option value="en">🇺🇸 English</option>
            </select>
        </div>
        
        <!-- Main Container -->
        <div id="flipbook-wrapper" class="min-h-screen flex flex-col">
            <!-- Header Controls -->
            <div class="p-4 flex justify-center">
                <div class="control-panel px-6 py-3 flex items-center gap-4">
                    <!-- Page Navigation -->
                    <button id="prev-page" class="control-btn px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    
                    <div class="flex items-center gap-2">
                        <input type="number" id="page-num" value="1" min="1" max="18" 
                               class="w-16 px-2 py-1 border rounded text-center">
                        <span class="text-gray-600">/ <span id="total-pages">18</span></span>
                    </div>
                    
                    <button id="next-page" class="control-btn px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    
                    <div class="w-px h-8 bg-gray-300"></div>
                    
                    <!-- Zoom Controls -->
                    <button id="zoom-out" class="control-btn px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">
                        <i class="fas fa-search-minus"></i>
                    </button>
                    
                    <button id="zoom-reset" class="control-btn px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">
                        <i class="fas fa-compress"></i>
                    </button>
                    
                    <button id="zoom-in" class="control-btn px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg">
                        <i class="fas fa-search-plus"></i>
                    </button>
                    
                    <div class="w-px h-8 bg-gray-300"></div>
                    
                    <!-- View Controls -->
                    <button id="fullscreen" class="control-btn px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">
                        <i class="fas fa-expand"></i>
                    </button>
                    
                    <button id="autoplay" class="control-btn px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg">
                        <i class="fas fa-play"></i>
                    </button>
                    
                    <!-- Admin Upload Button (Hidden) -->
                    <a href="/admin/upload" class="admin-only control-btn px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">
                        <i class="fas fa-upload mr-2"></i>업로드
                    </a>
                </div>
            </div>
            
            <!-- Flipbook Container -->
            <div class="flex-1 flex items-center justify-center p-8">
                <div id="flipbook-container">
                    <div id="flipbook">
                        <!-- Pages will be dynamically loaded -->
                    </div>
                </div>
            </div>
            
            <!-- Touch Indicator (Mobile) -->
            <div class="touch-indicator md:hidden">
                <p class="text-white text-sm bg-black bg-opacity-50 px-4 py-2 rounded-full">
                    <i class="fas fa-hand-pointer mr-2"></i>좌우로 스와이프하세요
                </p>
            </div>
        </div>
        
        <script>
            let currentZoom = 1;
            let autoplayInterval = null;
            let currentLanguage = 'ko';
            let catalogImages = [];
            
            // Load catalog images based on language
            async function loadCatalog(lang) {
                try {
                    const response = await fetch('/api/catalog/' + lang);
                    const data = await response.json();
                    
                    if (data.images && data.images.length > 0) {
                        catalogImages = data.images;
                        document.getElementById('total-pages').textContent = data.pages;
                        initializeFlipbook();
                    } else {
                        // Fallback to default Korean catalog
                        loadDefaultCatalog();
                    }
                } catch (error) {
                    console.error('Error loading catalog:', error);
                    loadDefaultCatalog();
                }
            }
            
            // Load default Korean catalog
            function loadDefaultCatalog() {
                catalogImages = Array.from({ length: 18 }, (_, i) => ({
                    url: '/static/catalog-images/page-' + String(i + 1).padStart(2, '0') + '.jpg'
                }));
                initializeFlipbook();
            }
            
            // Initialize flipbook
            function initializeFlipbook() {
                const $flipbook = $('#flipbook');
                $flipbook.empty();
                
                // Add pages
                catalogImages.forEach((image, index) => {
                    const pageClass = index === 0 || index === catalogImages.length - 1 ? 'hard' : '';
                    const pageNum = index + 1;
                    
                    $flipbook.append(
                        '<div class="page ' + pageClass + '">' +
                            '<div class="page-content">' +
                                '<img src="' + image.url + '" alt="Page ' + pageNum + '">' +
                            '</div>' +
                        '</div>'
                    );
                });
                
                // Initialize Turn.js
                $flipbook.turn({
                    width: window.innerWidth > 768 ? 900 : window.innerWidth * 0.9,
                    height: window.innerWidth > 768 ? 600 : window.innerWidth * 0.6,
                    autoCenter: true,
                    display: window.innerWidth > 768 ? 'double' : 'single',
                    acceleration: true,
                    gradients: true,
                    elevation: 50,
                    when: {
                        turned: function(event, page) {
                            $('#page-num').val(page);
                        }
                    }
                });
                
                // Hide loading
                setTimeout(() => {
                    $('#loading').fadeOut();
                }, 500);
            }
            
            // Zoom functions
            function setZoom(zoom) {
                currentZoom = Math.max(0.5, Math.min(2, zoom));
                $('#flipbook-container').css('transform', 'scale(' + currentZoom + ')');
            }
            
            // Control handlers
            $(document).ready(function() {
                // Load initial catalog
                loadCatalog(currentLanguage);
                
                // Language switcher
                $('#language-select').on('change', function() {
                    currentLanguage = $(this).val();
                    $('#loading').fadeIn();
                    loadCatalog(currentLanguage);
                });
                
                // Page navigation
                $('#prev-page').click(function() {
                    $('#flipbook').turn('previous');
                });
                
                $('#next-page').click(function() {
                    $('#flipbook').turn('next');
                });
                
                $('#page-num').on('change', function() {
                    const page = parseInt($(this).val());
                    $('#flipbook').turn('page', page);
                });
                
                // Zoom controls
                $('#zoom-in').click(function() {
                    setZoom(currentZoom + 0.25);
                });
                
                $('#zoom-out').click(function() {
                    setZoom(currentZoom - 0.25);
                });
                
                $('#zoom-reset').click(function() {
                    setZoom(1);
                });
                
                // Fullscreen
                $('#fullscreen').click(function() {
                    const elem = document.getElementById('flipbook-wrapper');
                    if (elem.requestFullscreen) {
                        elem.requestFullscreen();
                    } else if (elem.webkitRequestFullscreen) {
                        elem.webkitRequestFullscreen();
                    }
                });
                
                // Autoplay
                $('#autoplay').click(function() {
                    if (autoplayInterval) {
                        clearInterval(autoplayInterval);
                        autoplayInterval = null;
                        $(this).html('<i class="fas fa-play"></i>');
                        $(this).removeClass('bg-red-600 hover:bg-red-700');
                        $(this).addClass('bg-purple-600 hover:bg-purple-700');
                    } else {
                        autoplayInterval = setInterval(function() {
                            if ($('#flipbook').turn('page') >= $('#flipbook').turn('pages')) {
                                $('#flipbook').turn('page', 1);
                            } else {
                                $('#flipbook').turn('next');
                            }
                        }, 3000);
                        $(this).html('<i class="fas fa-pause"></i>');
                        $(this).removeClass('bg-purple-600 hover:bg-purple-700');
                        $(this).addClass('bg-red-600 hover:bg-red-700');
                    }
                });
                
                // Keyboard navigation
                $(document).keydown(function(e) {
                    if (e.keyCode === 37) { // Left arrow
                        $('#flipbook').turn('previous');
                    } else if (e.keyCode === 39) { // Right arrow
                        $('#flipbook').turn('next');
                    } else if (e.keyCode === 27) { // ESC
                        if (document.fullscreenElement) {
                            document.exitFullscreen();
                        }
                    }
                });
                
                // Touch/swipe support
                let touchStartX = 0;
                let touchStartY = 0;
                
                $('#flipbook').on('touchstart', function(e) {
                    touchStartX = e.touches[0].clientX;
                    touchStartY = e.touches[0].clientY;
                });
                
                $('#flipbook').on('touchend', function(e) {
                    const touchEndX = e.changedTouches[0].clientX;
                    const touchEndY = e.changedTouches[0].clientY;
                    const diffX = touchStartX - touchEndX;
                    const diffY = touchStartY - touchEndY;
                    
                    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                        if (diffX > 0) {
                            $('#flipbook').turn('next');
                        } else {
                            $('#flipbook').turn('previous');
                        }
                    }
                });
                
                // Mouse wheel zoom
                $('#flipbook-container').on('wheel', function(e) {
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        const delta = e.originalEvent.deltaY;
                        if (delta < 0) {
                            setZoom(currentZoom + 0.1);
                        } else {
                            setZoom(currentZoom - 0.1);
                        }
                    }
                });
                
                // Window resize
                $(window).resize(function() {
                    const width = window.innerWidth > 768 ? 900 : window.innerWidth * 0.9;
                    const height = window.innerWidth > 768 ? 600 : window.innerWidth * 0.6;
                    
                    $('#flipbook').turn('size', width, height);
                    $('#flipbook').turn('display', window.innerWidth > 768 ? 'double' : 'single');
                });
            });
        </script>
    </body>
    </html>
  `)
})

export default enhancedFlipbookApp