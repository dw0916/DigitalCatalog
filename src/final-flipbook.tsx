import { Hono } from 'hono'
import imageData from './image-data.json'

const finalFlipbookApp = new Hono()

// Main flipbook page - fully functional
finalFlipbookApp.get('/', (c) => {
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
        
        <!-- Turn.js -->
        <script src="https://cdnjs.cloudflare.com/ajax/libs/turn.js/3/turn.min.js"></script>
        
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;600;700&display=swap');
          
          body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            font-family: 'Noto Sans KR', sans-serif;
            min-height: 100vh;
          }
          
          #flipbook {
            margin: 0 auto;
            box-shadow: 0 30px 60px rgba(0,0,0,0.4);
          }
          
          #flipbook .page {
            background: white;
            position: relative;
            overflow: hidden;
          }
          
          #flipbook .page-content {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f8f9fa;
          }
          
          #flipbook .page-content img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }
          
          #flipbook .hard {
            background: linear-gradient(135deg, #1e3a8a 0%, #059669 100%) !important;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
          }
          
          .controls {
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            padding: 20px 40px;
            border-radius: 30px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            display: flex;
            gap: 30px;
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
          
          .page-info {
            font-weight: bold;
            color: #2d3748;
            font-size: 20px;
            min-width: 120px;
            text-align: center;
          }
          
          .zoom-controls {
            position: fixed;
            top: 30px;
            right: 30px;
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            padding: 15px;
            border-radius: 20px;
            box-shadow: 0 8px 30px rgba(0,0,0,0.2);
            display: flex;
            gap: 10px;
            z-index: 1000;
          }
          
          .zoom-btn {
            background: white;
            color: #667eea;
            border: 2px solid #667eea;
            width: 50px;
            height: 50px;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s;
            font-size: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .zoom-btn:hover {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            transform: scale(1.1);
          }
          
          #flipbook-container {
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            transform-origin: center center;
            padding: 40px;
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
          
          .loading-logo {
            width: 120px;
            height: 120px;
            background: white;
            border-radius: 30px;
            margin: 0 auto 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 48px;
            color: #667eea;
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .fade-in {
            animation: fadeIn 0.5s ease-out;
          }
          
          /* Placeholder page styles */
          .placeholder-page {
            background: linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 40px;
            text-align: center;
          }
          
          .placeholder-icon {
            font-size: 80px;
            color: #cbd5e0;
            margin-bottom: 20px;
          }
          
          .placeholder-title {
            font-size: 28px;
            font-weight: bold;
            color: #4a5568;
            margin-bottom: 10px;
          }
          
          .placeholder-subtitle {
            font-size: 18px;
            color: #718096;
          }
        </style>
    </head>
    <body>
        <!-- Loading Screen -->
        <div id="loading" class="loading">
            <div class="loading-content fade-in">
                <div class="loading-logo">
                    <i class="fas fa-book-open"></i>
                </div>
                <h1 class="text-4xl font-bold mb-4">액티부키</h1>
                <p class="text-xl">디지털 카탈로그를 준비하고 있습니다...</p>
                <div class="mt-8">
                    <i class="fas fa-spinner fa-spin text-4xl"></i>
                </div>
            </div>
        </div>
        
        <!-- Zoom Controls -->
        <div class="zoom-controls fade-in">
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
        <div class="min-h-screen flex items-center justify-center">
            <div id="flipbook-container">
                <div id="flipbook">
                    <!-- Pages will be dynamically added -->
                </div>
            </div>
        </div>
        
        <!-- Controls -->
        <div class="controls fade-in">
            <button class="control-btn" onclick="$('#flipbook').turn('previous')">
                <i class="fas fa-chevron-left"></i>
                <span>이전</span>
            </button>
            <span class="page-info">
                <span id="current-page">1</span> / 18
            </span>
            <button class="control-btn" onclick="$('#flipbook').turn('next')">
                <span>다음</span>
                <i class="fas fa-chevron-right"></i>
            </button>
        </div>
        
        <script>
            let currentZoom = 1;
            const totalPages = 18;
            
            // Page content templates
            function createPageContent(pageNum) {
                const pageData = {
                    1: { icon: 'fa-home', title: '액티부키', subtitle: '농촌과 도시를 잇는 디지털 상생 커머스' },
                    2: { icon: 'fa-list', title: '목차', subtitle: 'Contents' },
                    3: { icon: 'fa-user-tie', title: 'CEO 메시지', subtitle: '새로운 상생 생태계를 만듭니다' },
                    4: { icon: 'fa-building', title: '회사 개요', subtitle: '디지털 플랫폼 선도기업' },
                    5: { icon: 'fa-bullseye', title: '미션·비전', subtitle: '핵심 가치와 철학' },
                    6: { icon: 'fa-chart-line', title: '시장 기회', subtitle: '3대 성장시장의 교차점' },
                    7: { icon: 'fa-coins', title: '비즈니스 모델', subtitle: '3대 핵심 사업 수익 모델' },
                    8: { icon: 'fa-sync', title: '플라이휠 구조', subtitle: '비즈니스 선순환 구조' },
                    9: { icon: 'fa-tractor', title: '놀고팜', subtitle: '농촌 관광 통합 플랫폼' },
                    10: { icon: 'fa-heart', title: '고향사랑기부제', subtitle: '행안부 공식 민간플랫폼' },
                    11: { icon: 'fa-shopping-basket', title: '로컬푸드', subtitle: '프리미엄 D2C 유통' },
                    12: { icon: 'fa-chart-bar', title: '성과 지표', subtitle: '핵심 성과 데이터' },
                    13: { icon: 'fa-rocket', title: '성장 전망', subtitle: '2027년 234.6억 목표' },
                    14: { icon: 'fa-microchip', title: '기술 혁신', subtitle: 'AI 데이터 플랫폼' },
                    15: { icon: 'fa-handshake', title: '파트너십', subtitle: 'NH농협 600만 회원' },
                    16: { icon: 'fa-users', title: '전문가 조직', subtitle: '경영진 및 자문단' },
                    17: { icon: 'fa-star', title: '투자 포인트', subtitle: '왜 액티부키인가?' },
                    18: { icon: 'fa-envelope', title: '연락처', subtitle: 'Contact Information' }
                };
                
                const data = pageData[pageNum] || { icon: 'fa-file', title: 'Page ' + pageNum, subtitle: '' };
                
                return '<div class="placeholder-page">' +
                    '<i class="fas ' + data.icon + ' placeholder-icon"></i>' +
                    '<div class="placeholder-title">' + data.title + '</div>' +
                    '<div class="placeholder-subtitle">' + data.subtitle + '</div>' +
                '</div>';
            }
            
            // Initialize flipbook
            $(document).ready(function() {
                // Create pages
                for (let i = 1; i <= totalPages; i++) {
                    const pageClass = (i === 1 || i === totalPages) ? 'hard' : '';
                    const content = createPageContent(i);
                    
                    $('#flipbook').append(
                        '<div class="page ' + pageClass + '">' +
                            '<div class="page-content">' + content + '</div>' +
                        '</div>'
                    );
                }
                
                // Initialize Turn.js
                $('#flipbook').turn({
                    width: 1000,
                    height: 650,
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
                
                // Hide loading
                setTimeout(function() {
                    $('#loading').fadeOut(500);
                    $('.fade-in').css('opacity', '0').animate({opacity: 1}, 500);
                }, 2000);
                
                // Responsive
                function resize() {
                    const width = $(window).width() > 768 ? 1000 : $(window).width() * 0.9;
                    const height = $(window).width() > 768 ? 650 : ($(window).width() * 0.9) * 0.65;
                    $('#flipbook').turn('size', width, height);
                    $('#flipbook').turn('display', $(window).width() > 768 ? 'double' : 'single');
                }
                
                $(window).resize(resize);
                resize();
                
                // Keyboard navigation
                $(document).keydown(function(e) {
                    if (e.keyCode === 37) $('#flipbook').turn('previous');
                    else if (e.keyCode === 39) $('#flipbook').turn('next');
                    else if (e.keyCode === 27 && document.fullscreenElement) document.exitFullscreen();
                });
            });
            
            // Control functions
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

export default finalFlipbookApp