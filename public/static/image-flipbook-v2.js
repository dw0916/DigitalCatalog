// Simplified Image-based Flipbook System V2
(function() {
  'use strict';
  
  // Configuration
  const config = {
    totalPages: 18,
    currentZoom: 100,
    zoomLevels: [75, 100, 125, 150],
    isFullscreen: false,
    isMobile: window.innerWidth <= 768,
    imagePages: []
  };
  
  // Generate page HTML
  function generateImagePage(pageData) {
    console.log(`Generating page ${pageData.pageNumber}`);
    return `
      <div class="page ${pageData.pageNumber % 2 === 0 ? 'even' : 'odd'}">
        <div class="page-image-container" style="width: 100%; height: 100%; position: relative; overflow: hidden;">
          <img src="${pageData.url || pageData.imageUrl}" 
               alt="Page ${pageData.pageNumber}" 
               style="width: 100%; height: 100%; object-fit: contain; display: block;"
               loading="lazy">
        </div>
        <span class="page-number">${pageData.pageNumber}</span>
      </div>
    `;
  }
  
  // Initialize flipbook
  function initFlipbook(imagePages) {
    console.log(`Initializing flipbook with ${imagePages.length} pages`);
    
    const $flipbook = $('#flipbook');
    if (!$flipbook.length) {
      console.error('Flipbook element not found');
      return false;
    }
    
    // Clear and add pages
    $flipbook.empty();
    imagePages.forEach(page => {
      $flipbook.append(generateImagePage(page));
    });
    
    // Initialize Turn.js with delay
    setTimeout(() => {
      try {
        $flipbook.turn({
          width: config.isMobile ? window.innerWidth - 32 : 922,
          height: config.isMobile ? (window.innerWidth - 32) * 1.4 : 600,
          autoCenter: true,
          display: config.isMobile ? 'single' : 'double',
          duration: 1000,
          elevation: 50,
          gradients: true
        });
        
        console.log('Turn.js initialized successfully');
        return true;
        
      } catch (error) {
        console.error('Turn.js initialization error:', error);
        return false;
      }
    }, 100);
  }
  
  // Setup event handlers
  function setupEventHandlers() {
    // Navigation
    $('#prevPage').off('click').on('click', () => $('#flipbook').turn('previous'));
    $('#nextPage').off('click').on('click', () => $('#flipbook').turn('next'));
    
    // Page input
    $('#currentPageInput').off('change').on('change', function() {
      const page = parseInt($(this).val());
      const totalPages = $('#flipbook').turn('pages');
      if (page >= 1 && page <= totalPages) {
        $('#flipbook').turn('page', page);
      }
    });
    
    // Keyboard
    $(document).off('keydown.flipbook').on('keydown.flipbook', function(e) {
      if (e.keyCode === 37) $('#flipbook').turn('previous');
      else if (e.keyCode === 39) $('#flipbook').turn('next');
    });
    
    // Turn.js events
    $('#flipbook').bind('turning', function(event, page) {
      $('#currentPageInput').val(page);
    });
  }
  
  // Hide loading screen
  function hideLoading() {
    $('#loadingScreen').fadeOut(300, function() {
      $('#header').css('transform', 'translateY(0)');
      $('#flipbookContainer').css('opacity', '1');
    });
  }
  
  // Main initialization
  window.initializeImageFlipbookV2 = async function() {
    console.log('=== Starting Flipbook V2 Initialization ===');
    
    let imagePages = [];
    
    // 1. Check for uploaded PDF in session
    const pdfId = sessionStorage.getItem('current_pdf_id');
    const pdfImagesStr = sessionStorage.getItem('current_pdf_images');
    
    if (pdfId && pdfImagesStr) {
      try {
        console.log('Found uploaded PDF in session:', pdfId);
        const savedImages = JSON.parse(pdfImagesStr);
        
        if (Array.isArray(savedImages) && savedImages.length > 0) {
          imagePages = savedImages;
          console.log(`Loaded ${imagePages.length} pages from uploaded PDF`);
        }
      } catch (e) {
        console.error('Error loading uploaded PDF:', e);
      }
    }
    
    // 2. If no uploaded PDF, load default catalog
    if (imagePages.length === 0) {
      console.log('Loading default catalog images...');
      
      try {
        const response = await fetch('/api/pdf-images');
        const data = await response.json();
        
        if (data.images && data.images.length > 0) {
          imagePages = data.images;
          console.log(`Loaded ${imagePages.length} pages from API`);
        }
      } catch (e) {
        console.error('Error loading from API:', e);
      }
    }
    
    // 3. Fallback to static images
    if (imagePages.length === 0) {
      console.log('Using fallback static images...');
      for (let i = 1; i <= 18; i++) {
        imagePages.push({
          pageNumber: i,
          url: `/static/catalog-images/page-${String(i).padStart(2, '0')}.jpg`
        });
      }
    }
    
    // 4. Initialize flipbook
    if (imagePages.length > 0) {
      config.imagePages = imagePages;
      config.totalPages = imagePages.length;
      
      // Update UI
      $('.text-gray-500').text(` / ${config.totalPages}`);
      $('#currentPageInput').attr('max', config.totalPages);
      
      // Initialize
      const success = initFlipbook(imagePages);
      
      if (success !== false) {
        setupEventHandlers();
        
        // Hide loading with delay
        setTimeout(hideLoading, 500);
        
        console.log('✅ Flipbook V2 initialized successfully');
      }
    } else {
      console.error('No images available');
      $('#loadingScreen .loading-content').html(
        '<h2 class="text-2xl font-bold mb-2">오류</h2>' +
        '<p>이미지를 불러올 수 없습니다</p>'
      );
    }
  };
  
  // Auto-initialize
  $(document).ready(function() {
    console.log('Document ready - Flipbook V2');
    
    // Check dependencies
    if (typeof jQuery === 'undefined') {
      console.error('jQuery not loaded');
      return;
    }
    
    if (typeof $.fn.turn === 'undefined') {
      console.error('Turn.js not loaded');
      return;
    }
    
    // Initialize with delay
    setTimeout(() => {
      window.initializeImageFlipbookV2();
    }, 500);
  });
  
  console.log('✅ Image Flipbook V2 script loaded');
})();