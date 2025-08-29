import { Hono } from 'hono'

const simpleFlipbookApp = new Hono()

// Simple flipbook with direct image URLs
simpleFlipbookApp.get('/simple', (c) => {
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
        
        <!-- jQuery and Turn.js -->
        <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/turn.js/3/turn.min.js"></script>
        
        <style>
          body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            font-family: 'Noto Sans KR', sans-serif;
          }
          
          #flipbook {
            margin: 20px auto;
            box-shadow: 0 10px 40px rgba(0,0,0,0.4);
          }
          
          #flipbook .page {
            background: white;
            border: 1px solid #ccc;
          }
          
          #flipbook .page img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }
          
          .controls {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: white;
            padding: 15px 30px;
            border-radius: 30px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            display: flex;
            gap: 20px;
            align-items: center;
            z-index: 1000;
          }
          
          .control-btn {
            background: #4a5568;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
          }
          
          .control-btn:hover {
            background: #2d3748;
            transform: translateY(-2px);
          }
          
          .page-info {
            font-weight: bold;
            color: #4a5568;
            min-width: 80px;
            text-align: center;
          }
          
          .loading {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
          }
          
          .loading-content {
            text-align: center;
            color: white;
          }
          
          .zoom-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 10px;
            border-radius: 10px;
            box-shadow: 0 3px 10px rgba(0,0,0,0.2);
            z-index: 1000;
          }
          
          .zoom-btn {
            background: #667eea;
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 5px;
            cursor: pointer;
            margin: 2px;
          }
          
          .zoom-btn:hover {
            background: #5a67d8;
          }
          
          #flipbook-container {
            transition: transform 0.3s ease;
            transform-origin: center center;
          }
        </style>
    </head>
    <body>
        <!-- Loading Screen -->
        <div id="loading" class="loading">
            <div class="loading-content">
                <i class="fas fa-spinner fa-spin text-5xl mb-4"></i>
                <p class="text-xl">카탈로그 로딩 중...</p>
            </div>
        </div>
        
        <!-- Zoom Controls -->
        <div class="zoom-controls">
            <button class="zoom-btn" onclick="zoomIn()">
                <i class="fas fa-search-plus"></i>
            </button>
            <button class="zoom-btn" onclick="zoomOut()">
                <i class="fas fa-search-minus"></i>
            </button>
            <button class="zoom-btn" onclick="zoomReset()">
                <i class="fas fa-compress"></i>
            </button>
            <button class="zoom-btn" onclick="toggleFullscreen()">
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
            <button class="control-btn" onclick="prevPage()">
                <i class="fas fa-chevron-left"></i>
            </button>
            <span class="page-info">
                <span id="current-page">1</span> / <span id="total-pages">18</span>
            </span>
            <button class="control-btn" onclick="nextPage()">
                <i class="fas fa-chevron-right"></i>
            </button>
        </div>
        
        <script>
            let currentZoom = 1;
            const totalPages = 18;
            
            // Initialize flipbook
            $(document).ready(function() {
                // Add pages
                for (let i = 1; i <= totalPages; i++) {
                    const pageNum = String(i).padStart(2, '0');
                    const imgUrl = '/catalog-images/page-' + pageNum + '.jpg';
                    
                    $('#flipbook').append(
                        '<div class="page">' +
                            '<img src="' + imgUrl + '" alt="Page ' + i + '" />' +
                        '</div>'
                    );
                }
                
                // Initialize Turn.js
                $('#flipbook').turn({
                    width: 900,
                    height: 600,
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
                
                // Hide loading screen
                setTimeout(function() {
                    $('#loading').fadeOut();
                }, 1000);
                
                // Responsive
                $(window).resize(function() {
                    const width = window.innerWidth > 768 ? 900 : window.innerWidth * 0.9;
                    const height = window.innerWidth > 768 ? 600 : window.innerWidth * 0.6;
                    $('#flipbook').turn('size', width, height);
                });
                
                // Keyboard navigation
                $(document).keydown(function(e) {
                    if (e.keyCode === 37) {
                        $('#flipbook').turn('previous');
                    } else if (e.keyCode === 39) {
                        $('#flipbook').turn('next');
                    }
                });
            });
            
            // Control functions
            function prevPage() {
                $('#flipbook').turn('previous');
            }
            
            function nextPage() {
                $('#flipbook').turn('next');
            }
            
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

export default simpleFlipbookApp