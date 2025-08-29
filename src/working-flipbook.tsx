import { Hono } from 'hono'

const workingFlipbookApp = new Hono()

// Serve individual image files
workingFlipbookApp.get('/img/:filename', async (c) => {
  const filename = c.req.param('filename')
  
  // For demo, return a placeholder or redirect to static
  return c.redirect(`/static/catalog-images/${filename}`)
})

// Working flipbook with external image URLs
workingFlipbookApp.get('/flipbook', (c) => {
  // Use placeholder images for testing
  const placeholderImages = [
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+1',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+2', 
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+3',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+4',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+5',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+6',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+7',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+8',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+9',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+10',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+11',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+12',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+13',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+14',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+15',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+16',
    'https://via.placeholder.com/800x1200/1e3a8a/ffffff?text=Page+17',
    'https://via.placeholder.com/800x1200/059669/ffffff?text=Page+18'
  ]
  
  return c.html(`
    <!DOCTYPE html>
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
        
        <!-- Turn.js from CDN -->
        <script src="https://cdnjs.cloudflare.com/ajax/libs/turn.js/3/turn.min.js"></script>
        
        <style>
          body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          
          #flipbook {
            margin: 20px auto;
            box-shadow: 0 20px 50px rgba(0,0,0,0.5);
          }
          
          #flipbook .page {
            background: white;
            background-size: contain;
            background-position: center;
            background-repeat: no-repeat;
            border: 1px solid #ddd;
          }
          
          #flipbook .hard {
            background: #1e3a8a !important;
          }
          
          .controls {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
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
            padding: 10px 20px;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
            font-weight: 600;
          }
          
          .control-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
          }
          
          .page-info {
            font-weight: bold;
            color: #4a5568;
            min-width: 100px;
            text-align: center;
            font-size: 18px;
          }
          
          .zoom-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            padding: 10px;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            display: flex;
            gap: 5px;
            z-index: 1000;
          }
          
          .zoom-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            width: 45px;
            height: 45px;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
            font-size: 18px;
          }
          
          .zoom-btn:hover {
            transform: scale(1.1);
          }
          
          #flipbook-container {
            transition: transform 0.3s ease;
            transform-origin: center center;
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
          }
          
          .loading-content {
            text-align: center;
            color: white;
          }
          
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          
          .spinner {
            animation: spin 1s linear infinite;
          }
        </style>
    </head>
    <body>
        <!-- Loading Screen -->
        <div id="loading" class="loading">
            <div class="loading-content">
                <i class="fas fa-spinner fa-spin text-6xl mb-4"></i>
                <h2 class="text-2xl font-bold">액티부키 카탈로그</h2>
                <p class="text-lg mt-2">로딩 중...</p>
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
        
        <!-- Flipbook Container -->
        <div class="min-h-screen flex items-center justify-center p-8">
            <div id="flipbook-container">
                <div id="flipbook">
                    <!-- Pages will be dynamically added -->
                </div>
            </div>
        </div>
        
        <!-- Controls -->
        <div class="controls">
            <button class="control-btn" onclick="$('#flipbook').turn('previous')">
                <i class="fas fa-chevron-left mr-2"></i>이전
            </button>
            <span class="page-info">
                <span id="current-page">1</span> / 18
            </span>
            <button class="control-btn" onclick="$('#flipbook').turn('next')">
                다음<i class="fas fa-chevron-right ml-2"></i>
            </button>
        </div>
        
        <script>
            let currentZoom = 1;
            const images = ${JSON.stringify(placeholderImages)};
            
            // Initialize flipbook
            $(document).ready(function() {
                // Create pages with images
                images.forEach((url, i) => {
                    const pageClass = (i === 0 || i === images.length - 1) ? 'hard' : '';
                    $('#flipbook').append(
                        '<div class="page ' + pageClass + '" style="background-image: url(' + url + ')"></div>'
                    );
                });
                
                // Initialize Turn.js
                $('#flipbook').turn({
                    width: 900,
                    height: 600,
                    autoCenter: true,
                    display: 'double',
                    acceleration: true,
                    gradients: true,
                    elevation: 50,
                    when: {
                        turned: function(event, page) {
                            $('#current-page').text(page);
                        }
                    }
                });
                
                // Hide loading after a short delay
                setTimeout(function() {
                    $('#loading').fadeOut(500);
                }, 1500);
                
                // Responsive handling
                function resize() {
                    const width = $(window).width() > 768 ? 900 : $(window).width() * 0.9;
                    const height = $(window).width() > 768 ? 600 : $(window).width() * 0.6;
                    $('#flipbook').turn('size', width, height);
                    $('#flipbook').turn('display', $(window).width() > 768 ? 'double' : 'single');
                }
                
                $(window).resize(resize);
                resize();
                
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
                
                // Touch support for mobile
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
            });
            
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
    </html>
  `)
})

export default workingFlipbookApp