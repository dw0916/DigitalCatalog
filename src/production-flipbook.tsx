import { Hono } from 'hono'

const productionFlipbookApp = new Hono()

productionFlipbookApp.get('/', (c) => {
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
    
    <!-- Turn.js -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/turn.js/3/turn.min.js"></script>
    
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;600;700&display=swap');
        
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
            background-image: linear-gradient(to right, rgba(0,0,0,0.02) 0%, transparent 5%);
        }
        
        #flipbook .odd {
            background-image: linear-gradient(to left, rgba(0,0,0,0.02) 0%, transparent 5%);
        }
        
        .controls {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            padding: 15px 30px;
            border-radius: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            display: flex;
            gap: 20px;
            align-items: center;
            z-index: 1000;
        }
        
        .control-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s;
            font-weight: 600;
            font-size: 16px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .control-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 20px rgba(102, 126, 234, 0.5);
        }
        
        .control-btn:active {
            transform: translateY(-1px);
        }
        
        .page-info {
            font-weight: bold;
            color: #2d3748;
            font-size: 20px;
            min-width: 100px;
            text-align: center;
        }
        
        .zoom-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            padding: 12px;
            border-radius: 20px;
            box-shadow: 0 8px 30px rgba(0,0,0,0.2);
            display: flex;
            gap: 8px;
            z-index: 1000;
        }
        
        .zoom-btn {
            background: white;
            color: #667eea;
            border: 2px solid #667eea;
            width: 48px;
            height: 48px;
            border-radius: 12px;
            cursor: pointer;
            font-size: 20px;
            transition: all 0.3s;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .zoom-btn:hover {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-color: transparent;
            transform: scale(1.1);
        }
        
        #flipbook-container {
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            transform-origin: center center;
            padding: 60px 20px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .loading {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            color: white;
        }
        
        .loading-content {
            text-align: center;
        }
        
        .loading-logo {
            width: 100px;
            height: 100px;
            background: white;
            border-radius: 25px;
            margin: 0 auto 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 50px;
            color: #667eea;
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        @media (max-width: 768px) {
            .controls {
                bottom: 20px;
                padding: 12px 20px;
                gap: 15px;
            }
            
            .control-btn {
                padding: 10px 18px;
                font-size: 14px;
            }
            
            .zoom-controls {
                top: 10px;
                right: 10px;
                padding: 8px;
            }
            
            .zoom-btn {
                width: 40px;
                height: 40px;
                font-size: 16px;
            }
        }
    </style>
</head>
<body>
    <!-- Loading -->
    <div id="loading" class="loading">
        <div class="loading-content">
            <div class="loading-logo">
                <i class="fas fa-book-open"></i>
            </div>
            <h1 class="text-4xl font-bold mb-4">액티부키</h1>
            <p class="text-xl mb-4">농촌과 도시를 잇는 디지털 상생 커머스</p>
            <div class="mt-8">
                <i class="fas fa-spinner fa-spin text-5xl"></i>
            </div>
            <p class="text-lg mt-4">카탈로그를 준비하고 있습니다...</p>
        </div>
    </div>
    
    <!-- Zoom Controls -->
    <div class="zoom-controls">
        <button class="zoom-btn" onclick="zoomIn()" title="확대">
            <i class="fas fa-search-plus"></i>
        </button>
        <button class="zoom-btn" onclick="zoomOut()" title="축소">
            <i class="fas fa-search-minus"></i>
        </button>
        <button class="zoom-btn" onclick="zoomReset()" title="원래 크기">
            <i class="fas fa-compress"></i>
        </button>
        <button class="zoom-btn" onclick="toggleFullscreen()" title="전체화면">
            <i class="fas fa-expand"></i>
        </button>
    </div>
    
    <!-- Flipbook -->
    <div id="flipbook-container">
        <div id="flipbook">
            <!-- Pages will be added by JavaScript -->
        </div>
    </div>
    
    <!-- Controls -->
    <div class="controls">
        <button class="control-btn" id="prev-btn">
            <i class="fas fa-chevron-left"></i>
            <span>이전</span>
        </button>
        <span class="page-info">
            <span id="current-page">1</span> / 18
        </span>
        <button class="control-btn" id="next-btn">
            <span>다음</span>
            <i class="fas fa-chevron-right"></i>
        </button>
    </div>
    
    <script>
        let currentZoom = 1;
        const totalPages = 18;
        let isLoading = true;
        
        // Initialize when document is ready
        $(document).ready(function() {
            // Create pages with actual catalog images
            for (let i = 1; i <= totalPages; i++) {
                const pageNum = String(i).padStart(2, '0');
                // Use relative path for images - will work after Cloudflare deployment
                const imagePath = '/static/catalog-images/page-' + pageNum + '.jpg';
                const pageClass = (i === 1 || i === totalPages) ? 'hard' : '';
                
                $('#flipbook').append(
                    '<div class="page ' + pageClass + '" ' +
                    'style="background-image: url(\\'' + imagePath + '\\')"></div>'
                );
            }
            
            // Preload images
            let loadedCount = 0;
            for (let i = 1; i <= totalPages; i++) {
                const pageNum = String(i).padStart(2, '0');
                const img = new Image();
                img.onload = function() {
                    loadedCount++;
                    if (loadedCount === totalPages && isLoading) {
                        isLoading = false;
                        initFlipbook();
                    }
                };
                img.onerror = function() {
                    loadedCount++;
                    if (loadedCount === totalPages && isLoading) {
                        isLoading = false;
                        initFlipbook();
                    }
                };
                img.src = '/static/catalog-images/page-' + pageNum + '.jpg';
            }
            
            // Fallback timeout
            setTimeout(function() {
                if (isLoading) {
                    isLoading = false;
                    initFlipbook();
                }
            }, 3000);
        });
        
        function initFlipbook() {
            // Initialize Turn.js
            $('#flipbook').turn({
                width: 1000,
                height: 650,
                autoCenter: true,
                display: window.innerWidth > 768 ? 'double' : 'single',
                acceleration: true,
                gradients: true,
                elevation: 50,
                when: {
                    turned: function(event, page) {
                        $('#current-page').text(page);
                    }
                }
            });
            
            // Hide loading
            $('#loading').fadeOut(500);
            
            // Button controls
            $('#prev-btn').click(function() {
                $('#flipbook').turn('previous');
            });
            
            $('#next-btn').click(function() {
                $('#flipbook').turn('next');
            });
            
            // Keyboard navigation
            $(document).keydown(function(e) {
                if (e.keyCode === 37) { // Left arrow
                    $('#flipbook').turn('previous');
                } else if (e.keyCode === 39) { // Right arrow
                    $('#flipbook').turn('next');
                } else if (e.keyCode === 27 && document.fullscreenElement) { // ESC
                    document.exitFullscreen();
                }
            });
            
            // Touch support
            let touchStartX = 0;
            $('#flipbook').on('touchstart', function(e) {
                touchStartX = e.touches[0].clientX;
            });
            
            $('#flipbook').on('touchend', function(e) {
                const touchEndX = e.changedTouches[0].clientX;
                const diff = touchStartX - touchEndX;
                
                if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                        $('#flipbook').turn('next');
                    } else {
                        $('#flipbook').turn('previous');
                    }
                }
            });
            
            // Window resize
            $(window).resize(function() {
                const width = $(window).width() > 768 ? 1000 : $(window).width() * 0.9;
                const height = $(window).width() > 768 ? 650 : $(window).width() * 0.6;
                $('#flipbook').turn('size', width, height);
                $('#flipbook').turn('display', $(window).width() > 768 ? 'double' : 'single');
            });
        }
        
        // Zoom functions
        function zoomIn() {
            currentZoom = Math.min(2, currentZoom + 0.25);
            $('#flipbook-container').css('transform', 'scale(' + currentZoom + ')');
        }
        
        function zoomOut() {
            currentZoom = Math.max(0.5, currentZoom - 0.25);
            $('#flipbook-container').css('transform', 'scale(' + currentZoom + ')');
        }
        
        function zoomReset() {
            currentZoom = 1;
            $('#flipbook-container').css('transform', 'scale(1)');
        }
        
        function toggleFullscreen() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        }
    </script>
</body>
</html>`)
})

export default productionFlipbookApp