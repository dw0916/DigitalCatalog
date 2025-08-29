// Image-based Flipbook System
(function() {
  'use strict';
  
  // Configuration
  const config = {
    totalPages: 18,
    currentZoom: 100,
    zoomLevels: [75, 100, 125, 150],
    isFullscreen: false,
    isMobile: window.innerWidth <= 768,
    imagePages: [],
    pdfUrl: null
  };
  
  // Generate page content from images
  function generateImagePage(pageData) {
    console.log(`📄 Generating page ${pageData.pageNumber}: ${pageData.title} - URL: ${pageData.imageUrl}`);
    return `
      <div class="page ${pageData.pageNumber % 2 === 0 ? 'even' : 'odd'}">
        <div class="page-image-container" style="width: 100%; height: 100%; position: relative; overflow: hidden;">
          <img src="${pageData.imageUrl}" 
               alt="${pageData.title || 'Page ' + pageData.pageNumber}" 
               style="width: 100%; height: 100%; object-fit: contain; display: block;"
               loading="lazy"
               onload="console.log('✅ Image loaded: Page ${pageData.pageNumber}')"
               onerror="console.error('❌ Failed to load image: ${pageData.imageUrl}'); this.src='https://via.placeholder.com/800x1200/cccccc/666666?text=Page+${pageData.pageNumber}'; this.onerror=null;">
          <div class="page-info" style="position: absolute; bottom: 10px; left: 10px; right: 10px; background: rgba(0,0,0,0.7); color: white; padding: 5px 10px; border-radius: 5px; font-size: 12px; display: none;">
            <strong>${pageData.title || 'Page ' + pageData.pageNumber}</strong>
            ${pageData.description ? '<br><span style="font-size: 10px; opacity: 0.8;">' + pageData.description + '</span>' : ''}
          </div>
        </div>
        <span class="page-number">${pageData.pageNumber}</span>
      </div>
    `;
  }
  
  // Initialize flipbook with images
  function initImageFlipbook(imagePages) {
    console.log('Initializing image flipbook with', imagePages.length, 'pages');
    const $flipbook = $('#flipbook');
    
    if (!$flipbook.length) {
      console.error('Flipbook element not found');
      return;
    }
    
    // Clear existing content
    $flipbook.empty();
    
    // Generate all pages from images
    imagePages.forEach(pageData => {
      const pageContent = generateImagePage(pageData);
      $flipbook.append(pageContent);
    });
    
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
        pages: imagePages.length,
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
      
      console.log('Turn.js initialized successfully with images');
      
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
  
  // Load PDF as images
  async function loadPdfAsImages(pdfUrl) {
    console.log('Loading PDF from:', pdfUrl);
    
    // For now, use placeholder images
    // In production, this would extract images from PDF using PDF.js
    const pages = [];
    for (let i = 1; i <= 18; i++) {
      pages.push({
        pageNumber: i,
        imageUrl: `/static/catalog-images/page-${String(i).padStart(2, '0')}.jpg`,
        title: `페이지 ${i}`,
        description: '액티부키 카탈로그'
      });
    }
    
    return pages;
  }
  
  // Setup event handlers
  function setupImageEventHandlers() {
    // Navigation buttons
    $('#prevPage').off('click').on('click', function() {
      $('#flipbook').turn('previous');
    });
    
    $('#nextPage').off('click').on('click', function() {
      $('#flipbook').turn('next');
    });
    
    // Page input
    $('#currentPageInput').off('change').on('change', function() {
      const page = parseInt($(this).val());
      const totalPages = $('#flipbook').turn('pages');
      if (page >= 1 && page <= totalPages) {
        $('#flipbook').turn('page', page);
      }
    });
    
    // Keyboard navigation
    $(document).off('keydown').on('keydown', function(e) {
      if (e.keyCode === 37) { // Left arrow
        $('#flipbook').turn('previous');
      } else if (e.keyCode === 39) { // Right arrow
        $('#flipbook').turn('next');
      }
    });
    
    // Zoom controls
    $('#zoomIn').off('click').on('click', function() {
      const currentIndex = config.zoomLevels.indexOf(config.currentZoom);
      if (currentIndex < config.zoomLevels.length - 1) {
        config.currentZoom = config.zoomLevels[currentIndex + 1];
        applyZoom();
      }
    });
    
    $('#zoomOut').off('click').on('click', function() {
      const currentIndex = config.zoomLevels.indexOf(config.currentZoom);
      if (currentIndex > 0) {
        config.currentZoom = config.zoomLevels[currentIndex - 1];
        applyZoom();
      }
    });
    
    $('#zoomReset').off('click').on('click', function() {
      config.currentZoom = 100;
      applyZoom();
    });
  }
  
  // Apply zoom
  function applyZoom() {
    $('#flipbook').removeClass('flipbook-zoom-75 flipbook-zoom-100 flipbook-zoom-125 flipbook-zoom-150');
    $('#flipbook').addClass(`flipbook-zoom-${config.currentZoom}`);
  }
  
  // Main initialization
  window.initializeImageFlipbook = async function(options) {
    options = options || {};
    
    console.log('Starting image-based flipbook initialization...');
    
    try {
      let imagePages;
      
      // Check if there's a PDF in session storage first
      const currentPdfId = sessionStorage.getItem('current_pdf_id');
      const currentPdfImages = sessionStorage.getItem('current_pdf_images');
      
      if (currentPdfId && currentPdfImages) {
        try {
          console.log('Loading uploaded PDF from session storage...');
          const savedImages = JSON.parse(currentPdfImages);
          
          if (savedImages && savedImages.length > 0) {
            imagePages = savedImages.map((image, index) => ({
              pageNumber: image.pageNumber || (index + 1),
              imageUrl: image.url,
              title: `페이지 ${image.pageNumber || (index + 1)}`,
              description: 'Uploaded PDF'
            }));
            console.log(`✅ Loaded ${imagePages.length} pages from uploaded PDF`);
          } else {
            console.log('No images in saved PDF data');
          }
        } catch (e) {
          console.error('Failed to load from session storage:', e);
        }
      }
      
      // If no uploaded PDF, try to load from API
      if (!imagePages) {
        try {
          console.log('Loading images from API...');
          const response = await fetch('/api/pdf-images');
          const data = await response.json();
          
          if (data.images && data.images.length > 0) {
            imagePages = data.images.map((image, index) => ({
              pageNumber: index + 1,
              imageUrl: image.url,
              title: image.title || `페이지 ${index + 1}`,
              description: image.description || ''
            }));
            console.log(`✅ Successfully loaded ${imagePages.length} images from API`);
          } else {
            throw new Error('No images in API response');
          }
      } catch (apiError) {
        console.error('API loading failed:', apiError);
        
        // Fallback options
        if (options.pdfUrl) {
          // Load PDF as images
          imagePages = await loadPdfAsImages(options.pdfUrl);
        } else if (options.imageUrls) {
          // Use provided image URLs
          imagePages = options.imageUrls.map((url, index) => ({
            pageNumber: index + 1,
            imageUrl: url,
            title: options.titles ? options.titles[index] : `Page ${index + 1}`,
            description: options.descriptions ? options.descriptions[index] : ''
          }));
        } else if (window.catalogImages && window.catalogImages.loadFromAPI) {
          // Load from catalogImages API method
          imagePages = await window.catalogImages.loadFromAPI();
        } else {
          // Final fallback
          console.error('No images available, using placeholder');
          imagePages = await loadPdfAsImages(null);
        }
      }
      
      if (!imagePages || imagePages.length === 0) {
        console.error('No images available to display');
        $('#loadingScreen').html('<div class="text-center text-white"><h2>No images available</h2><p>Please upload a PDF or check the sample catalog</p></div>');
        return;
      }
      
      config.imagePages = imagePages;
      config.totalPages = imagePages.length;
      
      console.log(`Initializing flipbook with ${config.totalPages} pages`);
      
      // Update total pages display
      $('.text-gray-500').text(` / ${config.totalPages}`);
      $('#currentPageInput').attr('max', config.totalPages);
      
      // Skip preloading for uploaded PDFs to speed up initialization
      if (!currentPdfId && window.catalogImages && window.catalogImages.preloadImages) {
        console.log('Preloading images...');
        await window.catalogImages.preloadImages(imagePages);
      }
      
      // Initialize flipbook with images
      initImageFlipbook(imagePages);
      
      // Setup event handlers
      setupImageEventHandlers();
      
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
      
      console.log('✅ Image flipbook initialized successfully');
      
    } catch (error) {
      console.error('Failed to initialize image flipbook:', error);
      $('#loadingScreen').html('<div class="text-center text-white"><h2>Error loading flipbook</h2><p>' + error.message + '</p></div>');
    }
  };
  
  // Auto-initialize on document ready
  $(document).ready(function() {
    console.log('Document ready, initializing image flipbook...');
    console.log('jQuery version:', $.fn.jquery);
    console.log('Turn.js loaded:', typeof $.fn.turn !== 'undefined');
    console.log('catalogImages loaded:', typeof window.catalogImages !== 'undefined');
    
    // Check session storage
    const hasPDF = sessionStorage.getItem('current_pdf_id');
    console.log('Has uploaded PDF:', !!hasPDF);
    
    // Check for required elements
    if ($('#flipbook').length === 0) {
      console.error('❌ #flipbook element not found!');
      return;
    }
    
    console.log('✅ #flipbook element found');
    
    // Wait a bit for all scripts to load
    setTimeout(() => {
      console.log('Starting flipbook initialization...');
      window.initializeImageFlipbook();
    }, 1500); // Increased wait time
  });
  
  console.log('✅ Image flipbook system loaded');
})();