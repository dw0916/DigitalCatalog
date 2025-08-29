// Flipbook Application JavaScript
(function() {
  'use strict';
  
  // Configuration
  const config = {
    totalPages: 18,
    currentZoom: 100,
    zoomLevels: [75, 100, 125, 150],
    isFullscreen: false,
    isMobile: window.innerWidth <= 768,
    touchStartX: null,
    touchStartY: null
  };
  
  // Use external page templates from flipbook-pages.js
  const pageTemplates = window.pageRenderers || {
    cover: (data) => `
      <div class="h-full flex flex-col justify-center items-center text-center bg-gradient-to-br from-blue-600 to-green-600 text-white">
        <div class="mb-8">
          <div class="w-32 h-32 bg-white/20 rounded-2xl flex items-center justify-center mb-6 mx-auto backdrop-blur-sm">
            <span class="text-6xl font-bold">A</span>
          </div>
          <h1 class="text-5xl font-bold mb-3">액티부키</h1>
          <p class="text-xl opacity-90">Activbook</p>
        </div>
        <div class="mt-8">
          <p class="text-lg mb-2">디지털 혁신을 선도하는 기업</p>
          <p class="text-sm opacity-75">2024 Company Catalog</p>
        </div>
      </div>
    `,
    
    intro: (data) => `
      <div class="h-full p-8">
        <h2 class="text-3xl font-bold text-gray-800 mb-6">${data.title}</h2>
        <div class="prose prose-lg max-w-none">
          <p class="text-gray-600 leading-relaxed mb-4">
            액티부키는 디지털 트랜스포메이션을 선도하는 혁신 기업입니다.
            우리는 최신 기술과 창의적인 솔루션으로 고객의 비즈니스 성장을 지원합니다.
          </p>
          <div class="grid grid-cols-2 gap-4 mt-8">
            <div class="bg-blue-50 p-4 rounded-lg">
              <i class="fas fa-rocket text-blue-600 text-2xl mb-2"></i>
              <h4 class="font-semibold">혁신</h4>
              <p class="text-sm text-gray-600">지속적인 기술 혁신</p>
            </div>
            <div class="bg-green-50 p-4 rounded-lg">
              <i class="fas fa-users text-green-600 text-2xl mb-2"></i>
              <h4 class="font-semibold">협력</h4>
              <p class="text-sm text-gray-600">고객과 함께 성장</p>
            </div>
          </div>
        </div>
      </div>
    `,
    
    service: (data) => `
      <div class="h-full p-8">
        <h2 class="text-3xl font-bold text-gray-800 mb-6">${data.title}</h2>
        <div class="space-y-4">
          <div class="flex items-start space-x-4">
            <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <i class="fas fa-cloud text-blue-600"></i>
            </div>
            <div>
              <h3 class="font-semibold text-lg mb-1">클라우드 솔루션</h3>
              <p class="text-gray-600 text-sm">확장 가능한 클라우드 인프라 구축 및 마이그레이션 서비스</p>
            </div>
          </div>
          <div class="flex items-start space-x-4">
            <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <i class="fas fa-mobile-alt text-green-600"></i>
            </div>
            <div>
              <h3 class="font-semibold text-lg mb-1">모바일 개발</h3>
              <p class="text-gray-600 text-sm">네이티브 및 크로스 플랫폼 모바일 애플리케이션 개발</p>
            </div>
          </div>
          <div class="flex items-start space-x-4">
            <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <i class="fas fa-brain text-purple-600"></i>
            </div>
            <div>
              <h3 class="font-semibold text-lg mb-1">AI/ML 솔루션</h3>
              <p class="text-gray-600 text-sm">인공지능 및 머신러닝 기반 비즈니스 솔루션</p>
            </div>
          </div>
        </div>
      </div>
    `,
    
    product: (data) => `
      <div class="h-full p-8">
        <h2 class="text-3xl font-bold text-gray-800 mb-6">${data.title}</h2>
        <div class="grid grid-cols-2 gap-6">
          <div class="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl">
            <i class="fas fa-chart-line text-3xl mb-3"></i>
            <h3 class="font-bold text-xl mb-2">Analytics Pro</h3>
            <p class="text-sm opacity-90">실시간 비즈니스 인텔리전스 플랫폼</p>
          </div>
          <div class="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl">
            <i class="fas fa-shield-alt text-3xl mb-3"></i>
            <h3 class="font-bold text-xl mb-2">SecureGuard</h3>
            <p class="text-sm opacity-90">엔터프라이즈 보안 솔루션</p>
          </div>
          <div class="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl">
            <i class="fas fa-cogs text-3xl mb-3"></i>
            <h3 class="font-bold text-xl mb-2">AutoFlow</h3>
            <p class="text-sm opacity-90">업무 자동화 워크플로우 시스템</p>
          </div>
          <div class="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl">
            <i class="fas fa-comments text-3xl mb-3"></i>
            <h3 class="font-bold text-xl mb-2">TeamSync</h3>
            <p class="text-sm opacity-90">협업 커뮤니케이션 플랫폼</p>
          </div>
        </div>
      </div>
    `,
    
    contact: (data) => `
      <div class="h-full flex flex-col justify-center items-center text-center p-8 bg-gradient-to-br from-slate-50 to-slate-100">
        <div class="max-w-md">
          <h2 class="text-3xl font-bold text-gray-800 mb-6">함께 성장하는 파트너</h2>
          <div class="space-y-4 text-left bg-white p-6 rounded-xl shadow-lg">
            <div class="flex items-center space-x-3">
              <i class="fas fa-envelope text-blue-600"></i>
              <span class="text-gray-700">contact@activbook.com</span>
            </div>
            <div class="flex items-center space-x-3">
              <i class="fas fa-phone text-blue-600"></i>
              <span class="text-gray-700">02-1234-5678</span>
            </div>
            <div class="flex items-center space-x-3">
              <i class="fas fa-map-marker-alt text-blue-600"></i>
              <span class="text-gray-700">서울시 강남구 테헤란로 123</span>
            </div>
            <div class="flex items-center space-x-3">
              <i class="fas fa-globe text-blue-600"></i>
              <span class="text-gray-700">www.activbook.com</span>
            </div>
          </div>
          <div class="mt-8">
            <button class="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              <i class="fas fa-paper-plane mr-2"></i>문의하기
            </button>
          </div>
        </div>
      </div>
    `
  };
  
  // Generate page content from catalog data
  function generatePageContent(pageNum) {
    // Use external catalog content
    const catalogData = window.catalogContent || { pages: [] };
    const pageData = catalogData.pages[pageNum - 1];
    
    if (!pageData) {
      return `
        <div class="page ${pageNum % 2 === 0 ? 'even' : 'odd'}">
          <div class="page-gradient"></div>
          <div class="h-full flex items-center justify-center">
            <p class="text-gray-400">페이지 ${pageNum}</p>
          </div>
          <span class="page-number">${pageNum}</span>
        </div>
      `;
    }
    
    const template = pageTemplates[pageData.type] || pageTemplates.cover;
    
    return `
      <div class="page ${pageNum % 2 === 0 ? 'even' : 'odd'}">
        <div class="page-gradient"></div>
        ${template(pageData)}
        <span class="page-number">${pageNum}</span>
      </div>
    `;
  }
  
  // Initialize flipbook
  function initFlipbook() {
    console.log('Initializing flipbook with', config.totalPages, 'pages');
    const $flipbook = $('#flipbook');
    
    if (!$flipbook.length) {
      console.error('Flipbook element not found');
      return;
    }
    
    // Clear any existing content
    $flipbook.empty();
    
    // Generate all pages
    for (let i = 1; i <= config.totalPages; i++) {
      const pageContent = generatePageContent(i);
      $flipbook.append(pageContent);
    }
    
    console.log('Pages generated, initializing Turn.js');
    
    // Check if Turn.js is available
    if (!$.fn.turn) {
      console.error('Turn.js plugin not available');
      throw new Error('Turn.js plugin not loaded');
    }
    
    // Initialize Turn.js
    try {
      $flipbook.turn({
        width: config.isMobile ? window.innerWidth - 32 : 900,
        height: config.isMobile ? (window.innerWidth - 32) * 1.4 : 600,
        autoCenter: true,
        pages: config.totalPages,
        elevation: 50,
        gradients: true,
        duration: 1000,
        acceleration: true,
        display: config.isMobile ? 'single' : 'double',
        when: {
          turning: function(event, page, pageObject) {
            updatePageIndicator(page);
          },
          turned: function(event, page, pageObject) {
            updatePageIndicator(page);
            saveCatalogPosition(page);
          }
        }
      });
      
      console.log('Turn.js initialized successfully');
      
      // Make first and last pages hard
      $flipbook.turn('page', 1).turn('stop');
      
      // Load saved position
      const savedPage = localStorage.getItem('activbook_catalog_page');
      if (savedPage && savedPage > 1) {
        setTimeout(() => {
          $flipbook.turn('page', parseInt(savedPage));
        }, 500);
      }
    } catch (error) {
      console.error('Error initializing Turn.js:', error);
      throw error;
    }
  }
  
  // Update page indicator
  function updatePageIndicator(page) {
    $('#currentPageInput').val(page);
  }
  
  // Save catalog position
  function saveCatalogPosition(page) {
    localStorage.setItem('activbook_catalog_page', page);
  }
  
  // Setup event handlers
  function setupEventHandlers() {
    // Navigation buttons
    $('#prevPage').on('click', function() {
      $('#flipbook').turn('previous');
    });
    
    $('#nextPage').on('click', function() {
      $('#flipbook').turn('next');
    });
    
    // Page input
    $('#currentPageInput').on('change', function() {
      const page = parseInt($(this).val());
      if (page >= 1 && page <= config.totalPages) {
        $('#flipbook').turn('page', page);
      }
    });
    
    // Keyboard navigation
    $(document).on('keydown', function(e) {
      if (e.keyCode === 37) { // Left arrow
        $('#flipbook').turn('previous');
      } else if (e.keyCode === 39) { // Right arrow
        $('#flipbook').turn('next');
      }
    });
    
    // Zoom controls
    $('#zoomIn').on('click', function() {
      const currentIndex = config.zoomLevels.indexOf(config.currentZoom);
      if (currentIndex < config.zoomLevels.length - 1) {
        config.currentZoom = config.zoomLevels[currentIndex + 1];
        applyZoom();
      }
    });
    
    $('#zoomOut').on('click', function() {
      const currentIndex = config.zoomLevels.indexOf(config.currentZoom);
      if (currentIndex > 0) {
        config.currentZoom = config.zoomLevels[currentIndex - 1];
        applyZoom();
      }
    });
    
    $('#zoomReset').on('click', function() {
      config.currentZoom = 100;
      applyZoom();
    });
    
    // Fullscreen
    $('#fullscreenBtn').on('click', function() {
      toggleFullscreen();
    });
    
    // Mobile menu
    $('#mobileMenuBtn').on('click', function() {
      $('#mobileMenu').removeClass('hidden');
    });
    
    $('#closeMobileMenu').on('click', function() {
      $('#mobileMenu').addClass('hidden');
    });
    
    // Help modal
    $('#helpBtn').on('click', function() {
      $('#helpModal').removeClass('hidden').addClass('flex');
    });
    
    $('#closeHelp').on('click', function() {
      $('#helpModal').addClass('hidden').removeClass('flex');
    });
    
    // Touch events for mobile
    if (config.isMobile) {
      setupTouchEvents();
    }
    
    // Window resize
    $(window).on('resize', function() {
      const newIsMobile = window.innerWidth <= 768;
      if (newIsMobile !== config.isMobile) {
        config.isMobile = newIsMobile;
        resizeFlipbook();
      }
    });
  }
  
  // Apply zoom
  function applyZoom() {
    $('#flipbook').removeClass('flipbook-zoom-75 flipbook-zoom-100 flipbook-zoom-125 flipbook-zoom-150');
    $('#flipbook').addClass(`flipbook-zoom-${config.currentZoom}`);
  }
  
  // Toggle fullscreen
  function toggleFullscreen() {
    if (!config.isFullscreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
      $('body').addClass('fullscreen-mode');
      config.isFullscreen = true;
      $('#fullscreenBtn i').removeClass('fa-expand').addClass('fa-compress');
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      $('body').removeClass('fullscreen-mode');
      config.isFullscreen = false;
      $('#fullscreenBtn i').removeClass('fa-compress').addClass('fa-expand');
    }
  }
  
  // Setup touch events
  function setupTouchEvents() {
    const flipbook = document.getElementById('flipbook');
    
    flipbook.addEventListener('touchstart', function(e) {
      config.touchStartX = e.touches[0].clientX;
      config.touchStartY = e.touches[0].clientY;
    });
    
    flipbook.addEventListener('touchend', function(e) {
      if (!config.touchStartX) return;
      
      const touchEndX = e.changedTouches[0].clientX;
      const diffX = config.touchStartX - touchEndX;
      
      if (Math.abs(diffX) > 50) {
        if (diffX > 0) {
          $('#flipbook').turn('next');
        } else {
          $('#flipbook').turn('previous');
        }
      }
      
      config.touchStartX = null;
    });
  }
  
  // Resize flipbook
  function resizeFlipbook() {
    const width = config.isMobile ? window.innerWidth - 32 : 900;
    const height = config.isMobile ? (window.innerWidth - 32) * 1.4 : 600;
    
    $('#flipbook').turn('size', width, height);
    $('#flipbook').turn('display', config.isMobile ? 'single' : 'double');
  }
  
  // Initialize application
  $(document).ready(function() {
    console.log('Document ready, initializing flipbook...');
    
    // Check if Turn.js is loaded
    if (!$.fn.turn) {
      console.error('Turn.js not loaded, waiting...');
      // Try to load turn.js again after jQuery is ready
      setTimeout(() => {
        if (!$.fn.turn) {
          console.error('Turn.js still not available');
          $('#loadingScreen').html('<div class="text-center text-white"><h2>Error loading flipbook</h2><p>Please refresh the page</p></div>');
          return;
        }
        startApplication();
      }, 1000);
    } else {
      startApplication();
    }
  });
  
  function startApplication() {
    console.log('Starting flipbook application...');
    // Show loading
    setTimeout(() => {
      try {
        // Initialize flipbook
        initFlipbook();
        
        // Setup event handlers
        setupEventHandlers();
        
        // Hide loading and show content
        $('#loadingScreen').css('opacity', '0');
        setTimeout(() => {
          $('#loadingScreen').hide();
          $('#header').css('transform', 'translateY(0)');
          $('#flipbookContainer').css('opacity', '1');
          
          // Show touch hints on mobile
          if (config.isMobile) {
            $('#touchHints').css('opacity', '0.7');
            setTimeout(() => {
              $('#touchHints').css('opacity', '0');
            }, 3000);
          }
        }, 500);
      } catch (error) {
        console.error('Error initializing flipbook:', error);
        $('#loadingScreen').html('<div class="text-center text-white"><h2>Error initializing</h2><p>' + error.message + '</p></div>');
      }
    }, 1000);
  }
  
})();