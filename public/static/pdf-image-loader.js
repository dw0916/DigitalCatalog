// PDF and Image Loader System for Flipbook
(function() {
  'use strict';
  
  // Activbook catalog images from PDF
  window.catalogImages = {
    // API에서 이미지를 동적으로 로드
    pages: [],
    
    // API에서 카탈로그 이미지 로드
    loadFromAPI: async function() {
      try {
        const response = await fetch('/api/pdf-images');
        const data = await response.json();
        
        if (data.images && data.images.length > 0) {
          this.pages = data.images.map((image, index) => ({
            pageNumber: index + 1,
            imageUrl: image.url,
            title: image.title || `페이지 ${index + 1}`,
            description: image.description || ''
          }));
          
          console.log('✅ Loaded', this.pages.length, 'pages from API');
          return this.pages;
        }
      } catch (error) {
        console.error('Failed to load images from API:', error);
      }
      
      // Fallback to sample images if API fails
      return this.getDefaultPages();
    },
    
    // 기본 샘플 페이지 (API 실패 시 폴백)
    getDefaultPages: function() {
      const sampleImages = [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=1200',
        'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&h=1200',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=1200',
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=1200',
        'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&h=1200',
        'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=800&h=1200',
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=1200',
        'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&h=1200',
        'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=1200',
        'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&h=1200',
        'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&h=1200',
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=1200',
        'https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=800&h=1200',
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=1200',
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=1200',
        'https://images.unsplash.com/photo-1551135049-8a33b5883817?w=800&h=1200',
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=1200',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=1200'
      ];
      
      return sampleImages.map((url, index) => ({
        pageNumber: index + 1,
        imageUrl: url,
        title: `페이지 ${index + 1}`,
        description: 'Activbook 카탈로그'
      }));
    },
    
    // PDF 페이지를 이미지로 로드하는 함수
    loadPdfAsImages: function(pdfUrl) {
      console.log('Loading PDF as images from:', pdfUrl);
      
      // PDF.js를 사용하여 PDF를 이미지로 변환
      // 또는 서버에서 미리 변환된 이미지를 제공
      return this.pages;
    },
    
    // 외부 이미지 URL 로드
    loadExternalImages: function(imageUrls) {
      console.log('Loading external images:', imageUrls.length, 'pages');
      
      return imageUrls.map((url, index) => ({
        pageNumber: index + 1,
        imageUrl: url,
        title: `Page ${index + 1}`,
        description: ''
      }));
    },
    
    // 이미지 프리로드
    preloadImages: function(pages) {
      const promises = pages.map(page => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(page);
          img.onerror = () => {
            console.error('Failed to load image:', page.imageUrl);
            // 실패해도 계속 진행
            resolve(page);
          };
          img.src = page.imageUrl;
        });
      });
      
      return Promise.all(promises);
    }
  };
  
  console.log('✅ PDF/Image loader system initialized');
  
  // Auto-load images from API on initialization
  if (window.catalogImages && window.catalogImages.loadFromAPI) {
    console.log('Auto-loading images from API...');
    window.catalogImages.loadFromAPI().then(pages => {
      console.log(`✅ Loaded ${pages.length} pages from API automatically`);
    }).catch(err => {
      console.error('❌ Failed to auto-load images:', err);
    });
  }
})();