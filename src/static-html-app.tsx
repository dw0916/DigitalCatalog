import { Hono } from 'hono'

const staticHtmlApp = new Hono()

// Serve the static HTML flipbook
staticHtmlApp.get('/catalog', (c) => {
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
        body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            overflow-x: hidden;
        }
        
        #flipbook {
            margin: 0 auto;
            box-shadow: 0 30px 60px rgba(0,0,0,0.5);
        }
        
        #flipbook .page {
            background: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            color: #333;
        }
        
        #flipbook .hard {
            background: linear-gradient(135deg, #1e3a8a 0%, #059669 100%) !important;
            color: white;
        }
        
        .page-content {
            text-align: center;
            padding: 20px;
        }
        
        .page-icon {
            font-size: 80px;
            margin-bottom: 20px;
            opacity: 0.3;
        }
        
        .page-title {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        
        .page-subtitle {
            font-size: 18px;
            opacity: 0.7;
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
            background: white;
            color: #667eea;
            border: 2px solid #667eea;
            width: 45px;
            height: 45px;
            border-radius: 10px;
            cursor: pointer;
            font-size: 18px;
            transition: all 0.3s;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .zoom-btn:hover {
            background: #667eea;
            color: white;
        }
        
        #flipbook-container {
            transition: transform 0.3s ease;
            transform-origin: center center;
            padding: 50px;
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
            font-size: 24px;
        }
    </style>
</head>
<body>
    <!-- Loading -->
    <div id="loading" class="loading">
        <div class="text-center">
            <i class="fas fa-spinner fa-spin text-6xl mb-4"></i>
            <div class="text-3xl font-bold">액티부키</div>
            <div class="text-xl mt-2">디지털 카탈로그 로딩 중...</div>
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
        <button class="zoom-btn" onclick="zoomReset()" title="리셋">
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
            <i class="fas fa-chevron-left mr-2"></i>이전
        </button>
        <span class="px-4 font-bold text-lg">
            <span id="current-page">1</span> / 18
        </span>
        <button class="control-btn" id="next-btn">
            다음<i class="fas fa-chevron-right ml-2"></i>
        </button>
    </div>
    
    <script>
        let currentZoom = 1;
        
        // Page data
        const pageData = [
            { icon: 'fa-home', title: '액티부키', subtitle: '농촌과 도시를 잇는 디지털 상생 커머스', color: 'primary' },
            { icon: 'fa-list', title: '목차', subtitle: 'Contents' },
            { icon: 'fa-user-tie', title: 'CEO 메시지', subtitle: '새로운 상생 생태계를 만듭니다' },
            { icon: 'fa-building', title: '회사 개요', subtitle: '디지털 플랫폼 선도기업' },
            { icon: 'fa-bullseye', title: '미션·비전', subtitle: '핵심 가치와 철학' },
            { icon: 'fa-chart-line', title: '시장 기회', subtitle: '3대 성장시장의 교차점' },
            { icon: 'fa-coins', title: '비즈니스 모델', subtitle: '3대 핵심 사업 수익 모델' },
            { icon: 'fa-sync', title: '플라이휠 구조', subtitle: '비즈니스 선순환 구조' },
            { icon: 'fa-tractor', title: '놀고팜', subtitle: '농촌 관광 통합 플랫폼' },
            { icon: 'fa-heart', title: '고향사랑기부제', subtitle: '행안부 공식 민간플랫폼' },
            { icon: 'fa-shopping-basket', title: '로컬푸드', subtitle: '프리미엄 D2C 유통' },
            { icon: 'fa-chart-bar', title: '성과 지표', subtitle: '핵심 성과 데이터' },
            { icon: 'fa-rocket', title: '성장 전망', subtitle: '2027년 234.6억 목표' },
            { icon: 'fa-microchip', title: '기술 혁신', subtitle: 'AI 데이터 플랫폼' },
            { icon: 'fa-handshake', title: '파트너십', subtitle: 'NH농협 600만 회원' },
            { icon: 'fa-users', title: '전문가 조직', subtitle: '경영진 및 자문단' },
            { icon: 'fa-star', title: '투자 포인트', subtitle: '왜 액티부키인가?' },
            { icon: 'fa-envelope', title: '연락처', subtitle: 'Contact Information', color: 'primary' }
        ];
        
        // Initialize when document is ready
        $(document).ready(function() {
            // Add pages with content
            pageData.forEach((data, index) => {
                const pageNum = index + 1;
                const isHard = (pageNum === 1 || pageNum === pageData.length);
                const pageClass = isHard ? 'hard' : '';
                
                const pageHtml = '<div class="page ' + pageClass + '">' +
                    '<div class="page-content">' +
                        '<i class="fas ' + data.icon + ' page-icon"></i>' +
                        '<div class="page-title">' + data.title + '</div>' +
                        '<div class="page-subtitle">' + data.subtitle + '</div>' +
                    '</div>' +
                '</div>';
                
                $('#flipbook').append(pageHtml);
            });
            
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
                $('#loading').fadeOut();
            }, 1500);
            
            // Button controls
            $('#prev-btn').click(function() {
                $('#flipbook').turn('previous');
            });
            
            $('#next-btn').click(function() {
                $('#flipbook').turn('next');
            });
            
            // Keyboard navigation
            $(document).keydown(function(e) {
                if (e.keyCode === 37) {
                    $('#flipbook').turn('previous');
                } else if (e.keyCode === 39) {
                    $('#flipbook').turn('next');
                } else if (e.keyCode === 27 && document.fullscreenElement) {
                    document.exitFullscreen();
                }
            });
            
            // Window resize
            $(window).resize(function() {
                const width = $(window).width() > 768 ? 1000 : $(window).width() * 0.9;
                const height = $(window).width() > 768 ? 650 : $(window).width() * 0.6;
                $('#flipbook').turn('size', width, height);
                $('#flipbook').turn('display', $(window).width() > 768 ? 'double' : 'single');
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
</html>`)
})

export default staticHtmlApp